"use client";

/**
 * The image pipeline, in scene-linear light until the tone curve: ambient
 * occlusion for recesses, edge breaks on convex corners, tone mapping and a
 * light vignette.
 *
 * Kept in its own module because the post-processing libraries are about a
 * quarter of a megabyte: the viewer loads this after its first frame, and
 * never on the lite tier, which draws without it.
 *
 * `balanced` (phones and tablets) keeps every pass but makes each cheaper: two
 * samples of multisampling instead of four, and the occlusion at half
 * resolution on its performance preset (8 samples instead of 64).
 *
 * There is no bloom. A luminance threshold cannot single out the emitters
 * here: a red dot that still reads red after tone mapping is dimmer, in
 * luminance, than the studio's strips reflected in polished steel, so any
 * threshold that caught the dot also haloed the chrome. Emitters instead
 * stay saturated and simply read as lit.
 */
import {
  EffectComposer,
  N8AO,
  ToneMapping,
  Vignette,
  wrapEffect,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { EdgeBreakEffect } from "./edges";

const EdgeBreaks = wrapEffect(EdgeBreakEffect);

export default function Effects({ high }: { high: boolean }) {
  return (
    <EffectComposer multisampling={high ? 4 : 2} enableNormalPass={false}>
      <N8AO
        aoRadius={0.16}
        distanceFalloff={0.6}
        intensity={2.6}
        quality={high ? "high" : "performance"}
        halfRes={!high}
        depthAwareUpsampling
      />
      <EdgeBreaks strength={1.2} />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <Vignette offset={0.3} darkness={0.3} />
    </EffectComposer>
  );
}
