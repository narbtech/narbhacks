// Gunsemble aim view in 3D (2026-12-17). Dominic's reference is the last chapter of his reel 2: the eye sits behind
// the optic, the real 3D housing frames the view, the reticle floats in the window and a steel silhouette stands down
// range on a grid floor, in the same dark studio as the model. Everything here is drawn by the 3D view itself: the
// camera moves to the eye, a range group (floor, target, reticle) joins the scene, and both go back on exit.
// Units: the model's millimetres above and along the bore; the scene is (mm - origin) * xf. Names start gsxAim.
var GSX_AIM = {
  eye: 140,       // eye to the back of a red dot or holo, mm (about 5.5 in: a carbine's cheek weld)
  eyePistol: 520, // a pistol at arm's length: the eye about 20.5 in behind the optic
  irons: false,   // start with iron sights folded (the usual way to run a dot or holo); "Irons up" shows them
  eyeScope: 90,   // eye to the back of a magnified optic: its eye relief, mm
  fill: 0.58,     // the optic's window takes this share of the view's width (a zoomed sight picture, as in the reel)
  fillTall: 0.95, // the same on a tall (phone) screen, where the housing fills the frame as in the reel
  fillPistol: [0.3, 0.45], // a pistol held at arm's length: its small window takes less of the view (wide, tall
                           // screen), so the slide, the sight and the target all show as the shooter sees them
  floor: -1450,   // the floor below the bore line, mm (a standing shooter holds the bore about 1.45 m up)
  yd: 15,         // starting target distance, yards
  ret: 300,       // the reticle is drawn this far out (scene units), so it sits at infinity like a real one
  aimY: 300,      // the plate's aim point, mm above its bottom edge: the middle of the chest box
  hit: 70,        // a hit on the painted steel: the splash is about this wide, mm
  envTop: 2.2,    // the range's overhead lights in the reflections (the studio's key panel is 4.8)
  envBack: 0.22   // the room behind the shooter
};
var gsxAimS = { on: false, yd: GSX_AIM.yd, irons: GSX_AIM.irons, hold: false, prev: null, ctl: null, pose: null, poseKey: "" };
var gsxAimRig = {};   // the camera rig's refs, refreshed by it on every render: r (controls), y (parts, origin)
var gsxAimG = null;   // the range group
var gsxAimRet = null; // the reticle: { mesh, key }

// ---------- where the eye is: the optic's window on the build, read from the part the 3D model places
function gsxAimBox(p, only) {
  var list = p && p.geo, B = null;
  if (!Array.isArray(list) || !p.at) return null;
  list.forEach(function (it) {
    var g = it && it.geo;
    if (!g || !g.attributes || !g.attributes.position) return;
    if (only && !only(it.mat)) return;
    if (!g.boundingBox) g.computeBoundingBox();
    var b = g.boundingBox.clone();
    b.min.x += p.at[0]; b.min.y += p.at[1]; b.min.z += p.at[2] || 0;
    b.max.x += p.at[0]; b.max.y += p.at[1]; b.max.z += p.at[2] || 0;
    B = B ? B.union(b) : b;
  });
  return B;
}
function gsxAimPose() {
  var st = ue.getState(), asm = st.assembly, parts = (asm && asm.parts) || [];
  var org = gsxAimRig.y && gsxAimRig.y.current && gsxAimRig.y.current.origin;
  if (!org || !parts.length) return null;
  // a part drawn from a model file (real_glb.js) counts once its file is on screen: its window is where the file has it
  var glb = function (p) { return typeof gsxGlbOn === "function" ? gsxGlbOn(p) : null; };
  var key = parts.length + ":" + parts.map(function (p) { return p.key + (p.product ? p.product.id : "") + (glb(p) ? "*" : ""); }).join(",") + "|" + gsxAimS.yd + "|" + gsxAimS.irons + "|" + org.x + "," + org.y + "," + org.z;
  if (gsxAimS.pose && gsxAimS.poseKey === key) return gsxAimS.pose;
  var op = parts.filter(function (p) { return p.slot === "optic" && p.at; })[0] || null;
  var glassy = function (m) { return /glass|lens/i.test(m || ""); };
  var gi = op ? glb(op) : null;
  var hb = op ? (gi ? gsxGlbBox(op, gi.box) : gsxAimBox(op)) : null, gb = op ? (gi ? gsxGlbBox(op, gsxGlbWin(gi)) : gsxAimBox(op, glassy)) : null;
  var all = null;
  parts.forEach(function (p) { var b = gsxAimBox(p); if (b) all = all ? all.union(b) : b; });
  if (!all) return null;
  var scope = !!(op && op.product && /scope|lpvo|acog|prism/i.test((op.product.category || "") + " " + (op.product.name || "") + " " + (op.product.tags || []).join(" ")));
  var cy, rearX, win;
  if (hb) {
    cy = gb ? (gb.min.y + gb.max.y) / 2 : (hb.min.y + hb.max.y) / 2;
    rearX = hb.min.x;
    win = gb ? Math.max(12, gb.max.z - gb.min.z) : Math.max(12, (hb.max.z - hb.min.z) * 0.7);
  } else {
    // no optic: look along the top of the gun, just over the highest part behind its middle
    cy = all.max.y + 8; rearX = (all.min.x + all.max.x) / 2 - 150; win = 40;
  }
  var pistol = !!(st.def && typeof GSX_PISTOL_PLAT !== "undefined" && GSX_PISTOL_PLAT[st.def.id]);
  var eyeX = rearX - (scope ? GSX_AIM.eyeScope : pistol ? GSX_AIM.eyePistol : GSX_AIM.eye);
  var muzzle = all.max.x, D = gsxAimS.yd * 914.4;
  var w = function (x, y, z) { return new pt.Vector3((x - org.x) * xf, (y - org.y) * xf, (z - org.z) * xf); };
  var pose = {
    eye: w(eyeX, cy, 0), cyMm: cy, eyeMm: eyeX, rearMm: rearX, win: win,
    // the window's angular width seen from the eye
    winRad: 2 * Math.atan(win / 2 / (rearX - eyeX + 1)),
    target: w(muzzle + D, cy, 0), targetMm: muzzle + D, muzzleMm: muzzle,
    floorY: (GSX_AIM.floor - org.y) * xf, org: org.clone(), optic: op ? op.key : null, scope: scope, pistol: pistol
  };
  gsxAimS.pose = pose; gsxAimS.poseKey = key;
  return pose;
}

// ---------- the lesson up close (reel 2, chapter 5, "mechanical offset"): the sight sits above the bore, so near the
// gun the bullet has not yet climbed to the line of sight and hits low; hold a little high. Worked out with the zero
// card's own figures for this build (sight height from the 3D model, the zero, load and speed the owner kept, else
// the card's defaults) and the same solver, so the aim view and the card always agree.
// Returns { y: in (+ above the line of sight), h: sight height in, zero: yd, pb, near, yd, load } or null.
var gsxAimOffC = null;
function gsxAimOffset() {
  try {
    var S = ue.getState(), def = S.def, build = S.build, yd = gsxAimS.yd;
    if (!def || !build) return null;
    var live = gsxStore().getState().zero || null;
    if (gsxAimOffC && gsxAimOffC.build === build && gsxAimOffC.yd === yd && gsxAimOffC.live === live) return gsxAimOffC.val;
    var val = null, init = gsxZeroInit(def, build);
    if (init) {
      var z = live && live.for === init.z.for ? live : init.z, su = gsxZeroSetup(def, build), bc = su.bc;
      var L = bc ? bc.loads.filter(function (l) { return l.id === z.load; })[0] || bc.loads[0] : null;
      var est = L ? gsxVelAt(su.ch.key, L, su.bbl) : null, v0 = z.v || (est ? Math.round(est.v) : null);
      if (L && L.bc && v0) {
        var cls = gsxZeroClass(su.ch.key, def, su.bbl, L), set = GSX_ZERO_SET[cls] || GSX_ZERO_SET.int;
        var h = z.h || su.sh.h, alt = z.alt || 0, temp = z.temp == null ? 59 : z.temp, zc = z.z || set.z, pbz = false;
        if (z.usePb) {
          // the card's point-blank zero, while its Use button is on
          var sizes = gsxPbSizes(cls), size = sizes.indexOf(z.pb) >= 0 ? z.pb : sizes[1];
          var pb = size ? gsxPointBlank({ v0: v0, bc: L.bc, model: L.m || "G1", wGr: L.w, h: h, altFt: alt, tempF: temp }, size) : null;
          if (pb && pb.z < set.max) { zc = pb.z; pbz = true; }
        }
        var sol = gsxBalSolve({ v0: v0, bc: L.bc, model: L.m || "G1", wGr: L.w, h: h, zero: zc, maxX: Math.max(zc, yd) + 10, step: 5, xs: [yd], altFt: alt, tempF: temp });
        var row = sol && sol.ok ? sol.rows.filter(function (r) { return Math.abs(r.x - yd) < 1e-6; })[0] : null;
        if (row) val = { y: row.y, h: h, zero: zc, pb: pbz, near: sol.near, yd: yd, load: L.l || L.id };
      }
    }
    gsxAimOffC = { build: build, yd: yd, live: live, val: val };
    return val;
  } catch (e) { return null; }
}
// what the bar says about it. Inches to one decimal; under 0.2 in counts as on the dot (a fifth of an inch is well
// inside any rifle's group at these distances)
function gsxAimLesson(off, hold) {
  if (!off) {
    var sh = null;
    try { var S = ue.getState(); sh = S.def && S.build ? gsxSightH(S.def, S.build) : null; } catch (e) { sh = null; }
    if (!sh || !(sh.h > 0)) return null;
    return {
      t1: "Your sight sits ", t2: (Math.round(sh.h * 10) / 10).toFixed(1) + " in", t3: " above the bore",
      sub: "Up close the bullet hits up to that much under the dot. Pick this gun's cartridge on the zero card to see where it lands at each distance."
    };
  }
  var n = function (v) { return (Math.round(Math.abs(v) * 10) / 10).toFixed(1); };
  var d = off.yd + " yd", hIn = n(off.h) + " in", zero = off.zero + " yd" + (off.pb ? " point-blank" : "");
  if (Math.abs(off.y) < 0.2) return {
    t1: "On the dot at " + d, t2: "",
    sub: off.yd === off.zero ? "That is your " + zero + " zero: the bullet crosses the line of sight right here." : "With your " + zero + " zero the bullet crosses the line of sight close to here, so aim straight at it."
  };
  var low = off.y < 0, by = n(off.y) + " in " + (low ? "high" : "low");
  if (hold) return {
    t1: "Hold ", t2: by, t3: " at " + d, hold: low ? "Hold high" : "Hold low",
    sub: "The first shot went " + n(off.y) + " in " + (low ? "low" : "high") + ". Put the dot that far " + (low ? "above" : "below") + " the spot you want to hit and the next one lands on it."
  };
  var why = low
    ? (off.near != null && off.yd < off.near ? "Your sight sits " + hIn + " above the bore. With a " + zero + " zero the bullet is still climbing up to the line of sight this close." : "Past your " + zero + " zero the bullet has dropped under the line of sight.")
    : "With a " + zero + " zero the bullet arcs above the line of sight out here before it drops back.";
  return { t1: "Hits ", t2: n(off.y) + " in " + (low ? "low" : "high"), t3: " at " + d, hold: low ? "Hold high" : "Hold low", sub: why };
}

// ---------- the range: a grid floor that fades into the studio, and a painted steel silhouette on a stand
var GSX_AIM_FLOOR_V = "varying vec3 vW;\nvoid main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }";
var GSX_AIM_FLOOR_F = [
  "uniform vec3 base; uniform vec3 ink; uniform vec3 far; uniform float cell; uniform vec3 eye; uniform vec2 fadeAt;",
  "uniform vec3 foot; uniform float footR;",
  "varying vec3 vW;",
  "float gridLine(vec2 p, float w) { vec2 d = fwidth(p); vec2 g = abs(fract(p - 0.5) - 0.5) / max(d, vec2(1e-5)); return (1.0 - min(min(g.x, g.y) / w, 1.0)) * (1.0 - smoothstep(0.25, 0.6, max(d.x, d.y))); }",
  "void main() {",
  "  vec2 p = vW.xz / cell;",
  "  float fine = gridLine(p, 1.0), major = gridLine(p / 5.0, 1.3);",
  "  vec3 c = base + ink * (fine * 0.45 + major * 0.9);",
  "  float d = length(vW.xz - eye.xz);",
  "  float sh = 1.0 - 0.55 * exp(-pow(length(vW.xz - foot.xz) / footR, 2.0));",
  "  c *= sh;",
  "  c = mix(c, far, smoothstep(fadeAt.x, fadeAt.y, d));",
  "  gl_FragColor = vec4(c, 1.0);",
  "}"
].join("\n");
function gsxAimTargetGeo() {
  // a full-size steel silhouette (IPSC-style outline), 450 mm wide and 750 mm tall, 10 mm plate; origin at the
  // bottom centre of its face, facing the shooter (-x)
  var s = new pt.Shape();
  var P = [[-225, 0], [225, 0], [225, 450], [115, 560], [45, 560], [45, 600], [75, 600], [75, 750], [-75, 750], [-75, 600], [-45, 600], [-45, 560], [-115, 560], [-225, 450]];
  s.moveTo(P[0][0], P[0][1]);
  for (var i = 1; i < P.length; i++) s.lineTo(P[i][0], P[i][1]);
  s.closePath();
  var g = new pt.ExtrudeGeometry(s, { depth: 10, bevelEnabled: true, bevelThickness: 1.2, bevelSize: 1.2, bevelSegments: 2, curveSegments: 1 });
  g.rotateY(-Math.PI / 2); // the shape's face (+z) turns to face the shooter (-x); its width runs along z
  g.computeVertexNormals();
  // texture coordinates from the face: u across the plate (seen from the shooter, left to right), v up it
  var P2 = g.attributes.position, uv = new Float32Array(P2.count * 2);
  for (var j = 0; j < P2.count; j++) { uv[j * 2] = P2.getZ(j) / 450 + 0.5; uv[j * 2 + 1] = P2.getY(j) / 750; }
  g.setAttribute("uv", new pt.BufferAttribute(uv, 2));
  return g;
}
// the plate's paint: an off-white with a faint roll texture, and the scoring boxes most steel and paper silhouettes
// carry (a chest box and a head box), as in the reel
function gsxAimZoneTex() {
  var W = 540, H = 900, k = W / 450, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  var g = cv.getContext("2d");
  g.fillStyle = "#d9d6ce"; g.fillRect(0, 0, W, H);
  var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (var i = 0; i < 1400; i++) {
    var r = 1.5 + rnd() * 6, a = 0.008 + rnd() * 0.016;
    g.fillStyle = rnd() < 0.5 ? "rgba(255,255,255," + a + ")" : "rgba(60,55,45," + a + ")";
    g.beginPath(); g.arc(rnd() * W, rnd() * H, r, 0, Math.PI * 2); g.fill();
  }
  var box = function (z0, z1, y0, y1) { g.strokeRect((z0 + 225) * k, H - y1 * k, (z1 - z0) * k, (y1 - y0) * k); };
  g.strokeStyle = "#a6a298"; g.lineWidth = 3.5 * k; g.lineJoin = "round";
  box(-75, 75, GSX_AIM.aimY - 140, GSX_AIM.aimY + 140); // chest box, 150 x 280 mm around the aim point
  box(-50, 50, 655, 715);                                // head box
  var t = new pt.CanvasTexture(cv);
  t.colorSpace = pt.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function gsxAimMarkTex() {
  var N = 96, C = N / 2, cv = document.createElement("canvas");
  cv.width = cv.height = N;
  var g = cv.getContext("2d");
  g.strokeStyle = "rgba(0,0,0,0.45)"; g.lineWidth = 7; g.beginPath(); g.arc(C, C, C - 8, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = "#ffd34d"; g.lineWidth = 3.5; g.beginPath(); g.arc(C, C, C - 8, 0, Math.PI * 2); g.stroke();
  var t = new pt.CanvasTexture(cv);
  t.colorSpace = pt.SRGBColorSpace;
  return t;
}
// a hit on painted steel: the paint blasted off in a rough grey disc, a dark dimple in the middle, lead spatter around
function gsxAimHitTex() {
  var N = 160, C = N / 2, cv = document.createElement("canvas");
  cv.width = cv.height = N;
  var g = cv.getContext("2d");
  var seed = 11, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (var i = 0; i < 22; i++) {
    var a = rnd() * Math.PI * 2, L = C * (0.42 + rnd() * 0.55), w = 0.05 + rnd() * 0.07;
    g.fillStyle = "rgba(150,149,145," + (0.35 + rnd() * 0.4) + ")";
    g.beginPath(); g.moveTo(C + Math.cos(a - w) * C * 0.28, C + Math.sin(a - w) * C * 0.28);
    g.lineTo(C + Math.cos(a) * L, C + Math.sin(a) * L); g.lineTo(C + Math.cos(a + w) * C * 0.28, C + Math.sin(a + w) * C * 0.28); g.closePath(); g.fill();
  }
  g.fillStyle = "rgba(176,175,170,0.97)"; g.beginPath();
  for (var j = 0; j <= 24; j++) { var b = (j / 24) * Math.PI * 2, rr = C * (0.27 + rnd() * 0.1); if (j) g.lineTo(C + Math.cos(b) * rr, C + Math.sin(b) * rr); else g.moveTo(C + Math.cos(b) * rr, C + Math.sin(b) * rr); }
  g.closePath(); g.fill();
  var gr = g.createRadialGradient(C, C, 0, C, C, C * 0.17);
  gr.addColorStop(0, "rgba(40,40,40,1)"); gr.addColorStop(0.6, "rgba(70,70,68,0.85)"); gr.addColorStop(1, "rgba(120,119,115,0)");
  g.fillStyle = gr; g.beginPath(); g.arc(C, C, C * 0.17, 0, Math.PI * 2); g.fill();
  var t = new pt.CanvasTexture(cv);
  t.colorSpace = pt.SRGBColorSpace;
  return t;
}
function gsxAimBuild() {
  var G = new pt.Group();
  G.name = "gsx-aim-range";
  var floor = new pt.Mesh(new pt.PlaneGeometry(1, 1), new pt.ShaderMaterial({
    vertexShader: GSX_AIM_FLOOR_V, fragmentShader: GSX_AIM_FLOOR_F, depthWrite: true,
    uniforms: {
      base: { value: new pt.Color(0.0105, 0.0105, 0.0108) }, ink: { value: new pt.Color(0.034, 0.034, 0.036) },
      far: { value: new pt.Color(0.0062, 0.0062, 0.0064) }, cell: { value: 10 }, eye: { value: new pt.Vector3() },
      fadeAt: { value: new pt.Vector2(120, 1400) }, foot: { value: new pt.Vector3(1e6, 0, 0) }, footR: { value: 4 }
    }
  }));
  floor.rotation.x = -Math.PI / 2;
  floor.scale.set(30000, 30000, 1);
  floor.renderOrder = -1;
  floor.name = "gsx-aim-floor";
  G.add(floor);
  // the target, built in millimetres and scaled into the scene
  var T = new pt.Group();
  T.name = "gsx-aim-target";
  T.scale.setScalar(xf);
  var paint = new pt.MeshStandardMaterial({ map: gsxAimZoneTex(), roughness: 0.66, metalness: 0 });
  var steel = new pt.MeshStandardMaterial({ color: new pt.Color("#2c2c2b"), roughness: 0.5, metalness: 0.75 });
  var plate = new pt.Mesh(gsxAimTargetGeo(), paint);
  plate.name = "plate";
  T.add(plate);
  var box = function (sx, sy, sz, x, y, z, rx) {
    var m = new pt.Mesh(new pt.BoxGeometry(sx, sy, sz), steel);
    m.position.set(x, y, z); if (rx) m.rotation.x = rx;
    T.add(m); return m;
  };
  // a hanger behind the plate, a square post down to the floor and two splayed legs (built per distance in gsxAimPlace)
  box(40, 120, 120, 30, 420, 0);
  T.userData.post = box(38, 1, 38, 60, 0, 0);
  T.userData.legL = box(30, 1, 30, 60, 0, 0);
  T.userData.legR = box(30, 1, 30, 60, 0, 0);
  // where the shot lands (placed per frame from the offset; hidden when it can't be worked out)
  var hg = new pt.PlaneGeometry(GSX_AIM.hit, GSX_AIM.hit);
  hg.rotateY(-Math.PI / 2);
  var hit = new pt.Mesh(hg, new pt.MeshStandardMaterial({ map: gsxAimHitTex(), transparent: true, depthWrite: false, roughness: 0.45, metalness: 0.35, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  hit.name = "gsx-aim-hit"; hit.visible = false; hit.renderOrder = 2;
  T.add(hit);
  T.userData.hit = hit;
  // while holding: the first shot, fired with the dot on the spot, stays on the plate under the held one
  var hit0 = hit.clone(); hit0.name = "gsx-aim-hit0";
  T.add(hit0);
  T.userData.hit0 = hit0;
  G.add(T);
  // a yellow ring of fixed size on screen around the latest hit, so it can be found on a plate 100 yd away
  var mk = new pt.Sprite(new pt.SpriteMaterial({ map: gsxAimMarkTex(), depthTest: false, depthWrite: false, sizeAttenuation: false, transparent: true, toneMapped: false }));
  mk.name = "gsx-aim-mark"; mk.renderOrder = 9999; mk.visible = false; mk.frustumCulled = false;
  G.add(mk);
  G.userData.mark = mk;
  G.userData.floor = floor; G.userData.target = T;
  return G;
}
// the stand reaches from the plate down to the floor (the plate's aim point sits on the line of sight). Holding high
// raises the muzzle and the dot by the offset: seen from the eye the plate sits that much lower, and the shot, which
// still lands the offset under the line of sight, lands on the aim point.
function gsxAimPlace(G, pose, off) {
  var T = G.userData.target, f = G.userData.floor, hit = T.userData.hit;
  var aimY = GSX_AIM.aimY, yMm = off ? off.y * 25.4 : 0, hold = off && gsxAimS.hold && Math.abs(off.y) >= 0.2 ? -yMm : 0;
  T.position.copy(pose.target);
  T.position.y -= (aimY + hold) * xf;
  var hy = aimY + yMm + hold, onPlate = function (y) { return y > 20 && y < 730; };
  hit.visible = !!off && onPlate(hy);
  hit.position.set(-11.8, hy, 0);
  var hit0 = T.userData.hit0;
  hit0.visible = !!off && !!hold && onPlate(aimY + yMm);
  hit0.position.set(-11.9, aimY + yMm, 0);
  G.userData.mark.visible = hit.visible;
  G.userData.mark.position.set(T.position.x - 12 * xf, T.position.y + hy * xf, T.position.z);
  var drop = (pose.cyMm - aimY - hold) - GSX_AIM.floor; // plate bottom above the floor, mm
  var post = T.userData.post, top = 420;
  post.scale.y = drop + top; post.position.y = (top - drop) / 2;
  var legH = Math.min(500, drop * 0.45), spread = 330;
  [[T.userData.legL, -1], [T.userData.legR, 1]].forEach(function (q) {
    var L = Math.hypot(legH, spread), m = q[0];
    m.scale.y = L; m.position.set(60, -drop + legH / 2, q[1] * spread / 2); m.rotation.x = q[1] * Math.atan2(spread, legH);
  });
  f.position.set(pose.eye.x + 200, pose.floorY, pose.eye.z);
  f.material.uniforms.eye.value.copy(pose.eye);
  f.material.uniforms.foot.value.set(pose.target.x + 60 * xf, pose.floorY, pose.target.z);
}

// ---------- the reticle: drawn at infinity on the line of sight, in the optic's own pattern and colour
function gsxAimRetTex(ret, hex, pxMoa) {
  var N = 512, cv = document.createElement("canvas");
  cv.width = cv.height = N;
  var g = cv.getContext("2d"), span = gsxAimRetSpan(ret), k = N / span, C = N / 2;
  // canvas pixels per screen pixel: the eye never sees an illuminated dot smaller than about 4 screen pixels across
  var cps = pxMoa > 0 ? k / pxMoa : 1, minR = 2.1 * cps, minW = 2.2 * cps;
  g.clearRect(0, 0, N, N);
  var draw = function (blur, alpha, widen) {
    g.save();
    g.globalAlpha = alpha; g.shadowColor = hex; g.shadowBlur = blur; g.strokeStyle = hex; g.fillStyle = hex;
    var dot = function (s) { g.beginPath(); g.arc(C, C, Math.max(minR, (s * 1.3 * k) / 2) + widen, 0, Math.PI * 2); g.fill(); };
    var ring = function (c, w) { g.lineWidth = Math.max(minW, w * 1.5 * k) + widen * 2; g.beginPath(); g.arc(C, C, (c * k) / 2, 0, Math.PI * 2); g.stroke(); };
    switch (ret.k) {
      case "circle": ring(ret.c || 32, 1); dot(0.6); break;
      case "cdot": case "ring":
        ring(ret.c || 32, ret.k === "ring" ? 0.9 : 1); dot(ret.s || 2);
        if (ret.k === "ring") [0, 90, 180, 270].forEach(function (a) {
          var r = (a * Math.PI) / 180, R0 = ((ret.c || 65) * k) / 2;
          g.lineWidth = Math.max(minW, 0.9 * 1.5 * k) + widen * 2; g.beginPath();
          g.moveTo(C + Math.cos(r) * R0, C + Math.sin(r) * R0); g.lineTo(C + Math.cos(r) * (R0 - 4 * k), C + Math.sin(r) * (R0 - 4 * k)); g.stroke();
        });
        break;
      case "tri": { var s = (ret.s || 7.5) * k; g.beginPath(); g.moveTo(C, C); g.lineTo(C + s / 2, C + s * 0.95); g.lineTo(C - s / 2, C + s * 0.95); g.closePath(); g.fill(); break; }
      case "cross": { var L = 14 * k; g.lineWidth = Math.max(minW, 0.8 * k) + widen * 2; g.beginPath(); g.moveTo(C - L, C); g.lineTo(C + L, C); g.moveTo(C, C - L); g.lineTo(C, C + L); g.stroke(); dot(1); break; }
      default: dot(ret.s || 2);
    }
    g.restore();
  };
  // a soft halo, then the crisp emitter on top (an illuminated reticle blooms a little in the eye)
  draw(k * 2.6, 0.45, k * 0.35);
  draw(k * 0.7, 1, k * 0.12);
  var t = new pt.CanvasTexture(cv);
  t.colorSpace = pt.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function gsxAimRetSpan(ret) { return Math.max(8, (ret.c || 0) * 1.25, (ret.s || 2) * 6, ret.k === "cross" ? 34 : 0, ret.k === "tri" ? 20 : 0); }
function gsxAimReticle(G, pxMoa) {
  var o = null, st = gsxStore().getState(), cw = st.cw || {};
  try {
    if (st.panel === "cw" && cw.optic) o = gsxOptic(cw.optic);
    if (!o) {
      var S = ue.getState(), sl = S.build && S.build.picks ? S.build.picks.optic : null;
      o = (GSX_OPTICS || []).filter(function (x) { return (x.catIds || []).indexOf(sl) >= 0 || x.id === sl || "gx-" + x.id === sl; })[0] || null;
    }
  } catch (e) {}
  var ret = o ? (o.ret || []).filter(function (r) { return r.id === cw.ret; })[0] || (o.ret || [])[0] : null;
  ret = ret || { k: "dot", s: 2 };
  var hex = (GSX_COLOR[cw.col] || GSX_COLOR.red).hex;
  pxMoa = Math.round((pxMoa || 1) * 8) / 8;
  var key = JSON.stringify(ret) + hex + pxMoa;
  if (gsxAimRet && gsxAimRet.key === key) return gsxAimRet;
  if (gsxAimRet) { G.remove(gsxAimRet.mesh); gsxAimRet.mesh.material.map.dispose(); gsxAimRet.mesh.material.dispose(); }
  var mat = new pt.MeshBasicMaterial({ map: gsxAimRetTex(ret, hex, pxMoa), transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
  mat.color.setScalar(0.8); // an emitter: brighter than anything lit in the scene, and still its own colour on a white plate
  var mesh = new pt.Mesh(new pt.PlaneGeometry(1, 1), mat);
  mesh.renderOrder = 10000; mesh.frustumCulled = false; mesh.name = "gsx-aim-reticle";
  G.add(mesh);
  gsxAimRet = { mesh: mesh, key: key, span: gsxAimRetSpan(ret), ret: ret, optic: o };
  return gsxAimRet;
}

// ---------- what the eye must not see: a rear sight standing between the eye and the optic (shown folded, the usual
// way to run a dot or holo; co-witness through it comes later) and the optic's own studio glow on its glass, since
// the reticle is drawn at infinity here. Hidden meshes are remembered and shown again on exit.
var gsxAimHid = [], gsxAimSwap = [], gsxAimGlass = null;
function gsxAimHide(scene, pose) {
  var want = function () { return false; }, clear = want;
  if (scene && pose) {
    var asm = ue.getState().assembly, parts = (asm && asm.parts) || [], fold = {};
    parts.forEach(function (p) {
      if (p.slot !== "sights" && !/rear-sight|front-sight/.test(p.key)) return;
      var b = gsxAimBox(p);
      if (!b || b.max.x < pose.eyeMm) return;
      // a long gun's irons fold down unless co-witness is asked for; a pistol's sights are part of its slide
      if (!pose.pistol && !gsxAimS.irons) fold[p.key] = 1;
      // a rear sight standing between the eye and the optic hides the window from this close: fold it anyway
      else if (!pose.pistol && b.max.x < pose.rearMm + 2 && b.max.y > pose.cyMm - 25) fold[p.key] = 1;
    });
    want = function (u) { return !!u && (fold[u.gsxPart] || (u.gsxPart === pose.optic && /^(red|green|amber|led|emit)/.test(u.gsxMat || ""))); };
    clear = function (u) { return !!u && u.gsxPart === pose.optic && /glass|lens/i.test(u.gsxMat || ""); };
  }
  var keep = [];
  gsxAimHid.forEach(function (m) { if (scene && want(m.geometry && m.geometry.userData)) keep.push(m); else m.visible = true; });
  gsxAimHid = keep;
  keep = [];
  gsxAimSwap.forEach(function (q) { if (scene && clear(q.m.geometry && q.m.geometry.userData) && q.m.material === gsxAimGlass) keep.push(q); else if (q.m.material === gsxAimGlass) q.m.material = q.mat; });
  gsxAimSwap = keep;
  if (!scene) return;
  if (!gsxAimGlass) {
    // a holo or dot window seen from behind: nearly clear, a faint cool tint and a weak reflection of the room
    gsxAimGlass = new pt.MeshPhysicalMaterial({ color: new pt.Color("#0b1216"), metalness: 0, roughness: 0.06, transparent: true, opacity: 0.1, depthWrite: false, envMapIntensity: 0.18 });
    gsxAimGlass.name = "gsx-aim-glass";
  }
  scene.traverse(function (o) {
    if (!o.isMesh) return;
    var u = o.geometry && o.geometry.userData;
    if (o.visible && want(u)) { o.visible = false; gsxAimHid.push(o); }
    else if (clear(u) && o.material !== gsxAimGlass) { gsxAimSwap.push({ m: o, mat: o.material }); o.material = gsxAimGlass; }
  });
}

// ---------- the range's own light: the studio's reflections are bright strips ahead of the gun, which a holo's hood
// catches at a glancing angle from behind and turns light grey. On a dim range what the hood sees ahead is dark,
// with the overhead lights above and a little behind the shooter. Panels in the studio's own terms (x to the
// camera's right, y up, z toward the camera); the studio turns the environment with the camera's heading.
var gsxAimEnvT = null, gsxAimEnvPrev = null;
function gsxAimEnv(gl) {
  if (gsxAimEnvT || !gl) return gsxAimEnvT;
  var sc = new pt.Scene(), geo = new pt.PlaneGeometry(1, 1), owned = [geo];
  sc.background = new pt.Color().setRGB(0.03, 0.03, 0.032);
  var add = function (at, size, rgb) {
    var m = new pt.MeshBasicMaterial({ color: new pt.Color().setRGB(rgb[0], rgb[1], rgb[2]), side: pt.DoubleSide, toneMapped: false });
    var me = new pt.Mesh(geo, m);
    me.position.set(at[0], at[1], at[2]); me.scale.set(size[0], size[1], 1); me.lookAt(0, 0, 0);
    sc.add(me); owned.push(m);
  };
  add([0, 9, 2.5], [16, 9], [GSX_AIM.envTop, GSX_AIM.envTop * 0.98, GSX_AIM.envTop * 0.93]); // overhead lights
  add([0, 2.5, 10], [18, 6], [GSX_AIM.envBack, GSX_AIM.envBack, GSX_AIM.envBack * 1.04]);   // the room behind
  add([0, -6, 0], [30, 30], [0.015, 0.015, 0.015]);                                          // the floor
  var pm = new pt.PMREMGenerator(gl), t = pm.fromScene(sc, 0, 0.1, 100, { size: 256 });
  pm.dispose();
  owned.forEach(function (o) { o.dispose(); });
  gsxAimEnvT = t.texture;
  return gsxAimEnvT;
}
function gsxAimEnvSet(scene, gl, on) {
  if (!scene) return;
  if (on) {
    var A = gsxAimEnv(gl);
    if (A && scene.environment !== A) { gsxAimEnvPrev = scene.environment; scene.environment = A; }
  } else if (gsxAimEnvT && scene.environment === gsxAimEnvT) {
    scene.environment = gsxAimEnvPrev; gsxAimEnvPrev = null;
  }
}

// ---------- every frame, from the studio's frame hook: after the camera controls, before the render
function gsxAimFrame(scene, cam, gl) {
  try {
    if (gsxAimS.on && !gsxAimS.test) {
      var gs = gsxStore().getState();
      if (!(gs.panel === "cw" && gs.cwMin)) gsxAimClose();
    }
    if (!gsxAimS.on) {
      if (gsxAimG && gsxAimG.parent) gsxAimG.parent.remove(gsxAimG);
      gsxAimHide(null, null);
      gsxAimEnvSet(scene, gl, false);
      if (gsxAimS.prev) {
        cam.fov = gsxAimS.prev.fov; cam.near = gsxAimS.prev.near; cam.far = gsxAimS.prev.far;
        cam.clearViewOffset(); cam.updateProjectionMatrix(); gsxAimS.prev = null;
      }
      return;
    }
    var pose = gsxAimPose();
    if (!pose) return;
    if (!gsxAimG) gsxAimG = gsxAimBuild();
    if (gsxAimG.parent !== scene) scene.add(gsxAimG);
    gsxAimPlace(gsxAimG, pose, gsxAimOffset());
    if (!gsxAimS.prev) gsxAimS.prev = { fov: cam.fov, near: cam.near, far: cam.far };
    cam.position.copy(pose.eye);
    cam.up.set(0, 1, 0);
    cam.lookAt(pose.eye.x + 10, pose.eye.y, pose.eye.z);
    // frame the window: its angular width takes GSX_AIM.fill of the view's width, and the line of sight sits in the
    // middle of the part of the view the page leaves free (header above, the aim bar below)
    var asp = Math.max(0.3, cam.aspect || 1), tall = asp < 0.9;
    var hx = Math.tan(pose.winRad / 2) / (pose.pistol ? GSX_AIM.fillPistol[tall ? 1 : 0] : tall ? GSX_AIM.fillTall : GSX_AIM.fill);
    var fov = (2 * Math.atan(hx / asp) * 180) / Math.PI;
    fov = Math.max(6, Math.min(70, fov));
    var el = gl && gl.domElement, W = el ? el.clientWidth : 0, H = el ? el.clientHeight : 0, dy = 0;
    if (W > 0 && H > 0) {
      var top = (tr.insets && tr.insets.top) || 0, bot = (tr.insets && tr.insets.bottom) || 0;
      var bar = document.querySelector(".gsx-aimbar");
      if (bar) { var cr = el.getBoundingClientRect(), br = bar.getBoundingClientRect(); if (br.height > 0) bot = Math.max(bot, cr.bottom - br.top + 10); }
      dy = Math.round(Math.max(-H * 0.3, Math.min(H * 0.3, (bot - top) / 2)));
    }
    var vo = cam.view && cam.view.enabled ? cam.view : null;
    if (Math.abs(cam.fov - fov) > 1e-3 || cam.near !== 0.02 || cam.far !== 6000 || (dy ? !vo || vo.offsetY !== dy || vo.fullWidth !== W || vo.fullHeight !== H : !!vo)) {
      cam.fov = fov; cam.near = 0.02; cam.far = 6000;
      if (dy) cam.setViewOffset(W, H, 0, dy, W, H); else cam.clearViewOffset();
      cam.updateProjectionMatrix();
    }
    cam.updateMatrixWorld(true);
    gsxAimHide(scene, pose);
    gsxAimEnvSet(scene, gl, true);
    var hPx = H || 800;
    // the finder ring only where the hit itself is too small to spot (past about 10 yd on a computer, 7 yd on a phone)
    var tanH = Math.tan(((cam.fov * Math.PI) / 180) / 2), mk = gsxAimG.userData.mark;
    var hitPx = ((GSX_AIM.hit * xf) / Math.max(1, mk.position.x - pose.eye.x)) * (hPx / 2) / tanH;
    mk.visible = mk.visible && hitPx < 9;
    mk.scale.setScalar(((26 * 2) / hPx) * tanH);
    var R = gsxAimReticle(gsxAimG, hPx / (cam.fov * 60)), m = R.mesh, d = GSX_AIM.ret;
    var size = 2 * d * Math.tan(((R.span / 60) * Math.PI) / 180 / 2);
    m.position.copy(pose.eye).add(new pt.Vector3(d, 0, 0));
    m.quaternion.copy(cam.quaternion);
    m.scale.set(size, size, 1);
  } catch (e) { gsxRErr && gsxRErr("gsxAimFrame", e); }
}

// ---------- open and close
function gsxAimOpen(yd) {
  try {
    if (yd) gsxAimS.yd = yd;
    if (gsxAimS.on) return;
    var S = ue.getState();
    if (S.spin) ue.setState({ spin: false });
    if (S.explode && S.setExplode) S.setExplode(0);
    var c = gsxAimRig.r && gsxAimRig.r.current;
    if (c) { gsxAimS.ctl = { enabled: c.enabled }; c.enabled = false; }
    // nothing picked or open while aiming: a selected part is tinted and tagged, and an open parts drawer narrows the view
    try { if (S.selected && S.select) S.select(null); if (S.hovered && S.hover) S.hover(null); if (S.openSlot && S.setOpenSlot) S.setOpenSlot(null); } catch (e) {}
    try { var Z = Ze.getState(); gsxAimS.drawer = Z.drawer || null; if (Z.drawer) Z.setDrawer(null); } catch (e) { gsxAimS.drawer = null; }
    gsxAimS.pose = null; gsxAimS.on = true;
    gsxAimSync();
    gsxAimWake();
  } catch (e) { gsxRErr && gsxRErr("gsxAimOpen", e); }
}
function gsxAimClose() {
  try {
    if (!gsxAimS.on) return;
    gsxAimS.on = false;
    var c = gsxAimRig.r && gsxAimRig.r.current;
    if (c && gsxAimS.ctl) c.enabled = gsxAimS.ctl.enabled;
    gsxAimS.ctl = null;
    gsxAimSync();
    gsxAimWake();
    var dr = gsxAimS.drawer; gsxAimS.drawer = null;
    setTimeout(function () { try { var S = ue.getState(); S.setView(S.view && S.view.name ? S.view.name : "hero"); if (dr) Ze.getState().setDrawer(dr); } catch (e) {} }, 30);
  } catch (e) { gsxRErr && gsxRErr("gsxAimClose", e); }
}
function gsxAimSetYd(yd) { gsxAimS.yd = yd; gsxAimS.pose = null; gsxAimSync(); gsxAimWake(); }
function gsxAimIrons(up) { gsxAimS.irons = !!up; gsxAimS.pose = null; gsxAimSync(); gsxAimWake(); }
function gsxAimHold(on) { gsxAimS.hold = !!on; gsxAimSync(); gsxAimWake(); }
// the panel's controls read the aim state from the add-ons' store
function gsxAimSync() { try { gsxStore().setState({ aim: { on: gsxAimS.on, yd: gsxAimS.yd, irons: gsxAimS.irons, hold: gsxAimS.hold } }); } catch (e) {} }
// from the co-witness panel: minimise it and aim at its target distance
function gsxAimFromCw(cw) {
  try {
    gsxStore().setState({ cwMin: true });
    try { ue.getState().setView("shooter"); } catch (e) {}
    gsxAimOpen(cw && cw.dist ? cw.dist : GSX_AIM.yd);
  } catch (e) { gsxRErr && gsxRErr("gsxAimFromCw", e); }
}
// the bar under the 3D aim view: distance, irons, back to the drawn sight picture, close
// The bar takes its row's width (the caption wraps inside it); on a phone it spans the screen above the tab bar and the
// chat button steps aside while aiming. The caption follows the reel's titles: white with the figure in orange-red.
var GSX_AIM_CSS = ".gsx-aimbar{flex-direction:column;align-items:stretch;gap:8px;width:max-content;max-width:calc(100vw - 16px)}" +
  ".gsx-aimrow{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;row-gap:6px}" +
  ".gsx-aimbar .gsx-chips{flex-wrap:nowrap}.gsx-aimbar .gsx-chip{white-space:nowrap}" +
  ".gsx-aimcap{width:0;min-width:100%;padding:2px 4px 0}.gsx-aimcap .gsx-k{display:block;color:#f85a40}" +
  ".gsx-aimcap b{display:block;margin-top:3px;font:600 15px/1.3 var(--font-sans,Inter),sans-serif;color:#f4f7fb}.gsx-aimcap b em{font-style:normal;color:#f85a40}" +
  ".gsx-aimsub{display:block;margin-top:3px;font:400 12.5px/1.45 var(--font-sans,Inter),sans-serif;color:#a3afbf}" +
  "@media (max-width:640px){.gsx-aimbar{bottom:76px;left:8px;right:8px;width:auto;max-width:none;transform:none;padding:8px 8px 7px;gap:7px}" +
  ".gsx-aimlbl{display:none}.gsx-aimbar .gsx-chip{padding:0 9px;min-height:30px}.gsx-aimbar .gsx-chips{width:100%;justify-content:center}" +
  ".gsx-aimbar .gsx-aimx{display:none}.gsx-aimcap b{font-size:14px}.gsx-aimsub{font-size:12px}body:has(.gsx-aimbar) .gs-chat-tab,body:has(.gsx-aimbar) [data-tour=zoom]{display:none}}";
function GsxAimBar(props) {
  var st = gsxStore(), a = st(function (x) { return x.aim; }) || {};
  var R = gsxR();
  R.useEffect(function () {
    var el = document.getElementById("gsx-aim-css");
    if (!el) { el = document.createElement("style"); el.id = "gsx-aim-css"; document.head.appendChild(el); }
    if (el.textContent !== GSX_AIM_CSS) el.textContent = GSX_AIM_CSS;
  }, []);
  var dists = props.pistol ? [5, 7, 15, 25] : [7, 15, 25, 50, 100];
  var L = gsxAimLesson(gsxAimOffset(), !!a.hold);
  return gsxH("div", { className: "gsx-mini gsx-aimbar", role: "region", "aria-label": "3D aim view" },
    L ? gsxH("div", { className: "gsx-aimcap", "aria-live": "polite" },
      gsxH("span", { className: "gsx-k" }, "Mechanical offset"),
      gsxH("b", null, L.t1, L.t2 ? gsxH("em", null, L.t2) : null, L.t3 || null),
      gsxH("span", { className: "gsx-aimsub" }, L.sub)) : null,
    gsxH("div", { className: "gsx-aimrow" },
      gsxH("span", { className: "gsx-k gsx-aimlbl", style: { color: "#e6ebf2" } }, "Aim view"),
      gsxH("div", { className: "gsx-chips", role: "group", "aria-label": "Target distance" }, dists.map(function (d) {
        return gsxH("button", { key: d, type: "button", className: "gsx-chip", "aria-pressed": a.yd === d, onClick: function () { gsxAimSetYd(d); } }, d + " yd");
      })),
      L && L.hold ? gsxH("button", { type: "button", className: "gsx-chip", "aria-pressed": !!a.hold, onClick: function () { gsxAimHold(!a.hold); } }, L.hold) : null,
      props.pistol ? null : gsxH("button", { type: "button", className: "gsx-chip", "aria-pressed": !!a.irons, onClick: function () { gsxAimIrons(!a.irons); } }, "Irons up"),
      gsxH("button", { type: "button", className: "gsx-btn ghost", onClick: function () { gsxAimClose(); st.setState({ cwMin: false }); } }, gsxIcon("cw", 15), "Sight picture"),
      gsxH("button", { type: "button", className: "gsx-btn ghost gsx-aimx", "aria-label": "Close aim view", onClick: function () { gsxAimClose(); st.getState().close(); } }, gsxIcon("x", 16))),
    gsxH(GsxAimLook, null));
}
// The sight's own choices while aiming (Dominic, 12-18: the EPS Carry "with the option of the red reticle or green
// reticle"): the colours and reticles the optics data lists for it, the same state as the drawn sight picture's chips.
function gsxAimOpticRec() {
  var st = gsxStore().getState(), cw = st.cw || {}, o = null;
  try {
    if (st.panel === "cw" && cw.optic) o = gsxOptic(cw.optic);
    if (!o) {
      var S = ue.getState(), sl = S.build && S.build.picks ? S.build.picks.optic : null;
      o = (GSX_OPTICS || []).filter(function (x) { return (x.catIds || []).indexOf(sl) >= 0 || x.id === sl || "gx-" + x.id === sl; })[0] || null;
    }
  } catch (e) {}
  return o;
}
function gsxAimSetCw(patch) { var s = gsxStore(); s.setState({ cw: Object.assign({}, s.getState().cw || {}, patch) }); gsxAimWake(); }
function gsxAimRetShort(r) { return /^mrs/i.test(r.n || "") ? "MRS" : r.k === "cdot" ? "Circle-dot" : r.k === "dot" && r.s ? r.s + " MOA dot" : r.n; }
function GsxAimLook() {
  var st = gsxStore(), cw = st(function (x) { return x.cw; }) || {};
  st(function (x) { return x.panel; });
  var o = gsxAimOpticRec();
  var cols = o && o.col && o.col.length > 1 ? o.col.filter(function (c) { return GSX_COLOR[c]; }) : null, rets = o && o.ret && o.ret.length > 1 ? o.ret : null;
  if (!cols && !rets) return null;
  var col = cw.col && cols && cols.indexOf(cw.col) >= 0 ? cw.col : cols ? cols[0] : null, ret = cw.ret || (rets ? rets[0].id : null);
  return gsxH("div", { className: "gsx-aimrow" },
    cols ? gsxH("div", { className: "gsx-chips", role: "group", "aria-label": "Reticle colour" }, cols.map(function (c) {
      return gsxH("button", { key: c, type: "button", className: "gsx-chip", "aria-pressed": col === c, onClick: function () { gsxAimSetCw({ col: c }); } },
        gsxH("span", { className: "gsx-sw", "aria-hidden": "true", style: { background: GSX_COLOR[c].hex, color: GSX_COLOR[c].hex } }), GSX_COLOR[c].label);
    })) : null,
    rets ? gsxH("div", { className: "gsx-chips", role: "group", "aria-label": "Reticle" }, rets.map(function (r) {
      return gsxH("button", { key: r.id, type: "button", className: "gsx-chip", "aria-pressed": ret === r.id, title: r.n, onClick: function () { gsxAimSetCw({ ret: r.id }); } }, gsxAimRetShort(r));
    })) : null);
}
// the 3D view sleeps when nothing moves (it renders on demand after a while): wake it for a change made here
function gsxAimWake() { try { lu(); } catch (e) {} }
try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxAim = { openCw: function () { gsxOpenCw(); }, G: function () { return gsxAimG; }, irons: gsxAimIrons, hold: gsxAimHold, off: gsxAimOffset, zs: function () { var S = ue.getState(), su = gsxZeroSetup(S.def, S.build); return { def: S.def && S.def.id, fa: S.build && S.build.firearmId, ch: su.ch && su.ch.key, from: su.ch && su.ch.from, bc: !!su.bc, loads: su.bc ? su.bc.loads.length : 0, sig: !!su.sig, bbl: su.bbl, h: su.sh && su.sh.h }; }, fromCw: gsxAimFromCw, S: gsxAimS, A: GSX_AIM, open: gsxAimOpen, close: gsxAimClose, yd: gsxAimSetYd, rig: gsxAimRig, pose: gsxAimPose }; } catch (e) {}
