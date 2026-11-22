/**
 * Screen-space edge breaks.
 *
 * Machined and moulded parts never have mathematically sharp corners: a
 * chamfer or radius a fraction of a millimetre wide catches the light and
 * draws a fine bright line along every convex edge. The procedural models
 * have perfectly sharp edges, which is the biggest giveaway that they are CG.
 *
 * This effect finds convex creases in the depth buffer and lights them as a
 * small bevel would be lit, without touching any geometry:
 *
 *  - On each axis it rebuilds the surface slope on either side of the pixel
 *    from linear depth and measures the angle turned between them. That angle
 *    is independent of the view, so a 90 degree corner reads the same from any
 *    side, and the 10 to 20 degree steps between the facets of a cylinder stay
 *    below the threshold. Convex corners are positive; concave ones are left to
 *    the ambient occlusion.
 *  - Depth jumps (silhouettes against the backdrop or another part) are
 *    rejected, so there are no outlines.
 *  - The central-difference normal across the crease is the bevel's own
 *    normal; edges whose bevel faces the overhead softbox glint more than
 *    those facing down, and the glint takes some of the surface colour, so
 *    gold stays gold and black parts get a grey, not white, line.
 *
 * It runs before tone mapping, reads five depth taps per pixel and no colour
 * neighbours, so it is cheap enough for phones.
 */
import { BlendFunction, Effect, EffectAttribute } from "postprocessing";
import * as THREE from "three";

const fragment = /* glsl */ `
uniform float strength;
uniform float pxAngle;
uniform vec3 upView;

float slopeAngle(float a, float b, float w) {
  return atan((b - a) / w);
}

void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  outputColor = inputColor;
  if (depth >= 0.9999) return;
  float z0 = getViewZ(depth);
  // world size of one pixel at this depth
  float w = -z0 * pxAngle;
  vec2 dx = vec2(texelSize.x, 0.0);
  vec2 dy = vec2(0.0, texelSize.y);
  float zl = getViewZ(readDepth(uv - dx));
  float zr = getViewZ(readDepth(uv + dx));
  float zb = getViewZ(readDepth(uv - dy));
  float zt = getViewZ(readDepth(uv + dy));

  // a jump of more than ~8 pixel-widths is a silhouette, not a crease
  float jump = max(max(abs(zr - z0), abs(z0 - zl)), max(abs(zt - z0), abs(z0 - zb)));
  if (jump > w * 8.0) return;

  // turn of the surface across the pixel, positive where convex (towards the viewer)
  float turnX = slopeAngle(zl, z0, w) - slopeAngle(z0, zr, w);
  float turnY = slopeAngle(zb, z0, w) - slopeAngle(z0, zt, w);
  float turn = max(turnX, turnY);
  float edge = smoothstep(0.5, 1.15, turn);
  if (edge <= 0.0) return;

  // bevel normal from the central differences, in view space
  vec3 n = normalize(vec3((zl - zr) / (2.0 * w), (zb - zt) / (2.0 * w), 1.0));
  float facing = 0.35 + 0.65 * clamp(dot(n, upView) * 0.5 + 0.5, 0.0, 1.0);
  float lum = dot(inputColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  vec3 tint = mix(vec3(1.0), inputColor.rgb / max(lum, 1e-4), 0.45);
  // a floor so black parts still show their edges, plus a share of what the face already reflects
  vec3 glint = tint * (0.05 + 0.6 * lum) * facing;
  outputColor = vec4(inputColor.rgb + glint * edge * strength, inputColor.a);
}
`;

export interface EdgeOptions {
  /** 0 disables; 1 is the calibrated look. */
  strength?: number;
}

export class EdgeBreakEffect extends Effect {
  private camera: THREE.Camera | null = null;
  private readonly up = new THREE.Vector3();

  constructor({ strength = 1 }: EdgeOptions = {}) {
    super("EdgeBreakEffect", fragment, {
      attributes: EffectAttribute.DEPTH,
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, THREE.Uniform>([
        ["strength", new THREE.Uniform(strength)],
        ["pxAngle", new THREE.Uniform(0.001)],
        ["upView", new THREE.Uniform(new THREE.Vector3(0, 1, 0))],
      ]),
    });
  }

  get strength(): number {
    return this.uniforms.get("strength")?.value as number;
  }

  set strength(v: number) {
    const u = this.uniforms.get("strength");
    if (u) u.value = v;
  }

  override set mainCamera(c: THREE.Camera) {
    this.camera = c;
  }

  override update(
    _renderer: THREE.WebGLRenderer,
    input: THREE.WebGLRenderTarget
  ): void {
    const cam = this.camera as THREE.PerspectiveCamera | null;
    if (!cam?.isPerspectiveCamera) return;
    const px = this.uniforms.get("pxAngle");
    if (px)
      px.value =
        (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2)) /
        Math.max(1, input.height);
    // world up in view space, for the softbox term
    const e = cam.matrixWorldInverse.elements;
    this.up.set(e[4], e[5], e[6]).normalize();
    const up = this.uniforms.get("upView");
    if (up) (up.value as THREE.Vector3).copy(this.up);
  }
}
