// Gunsemble photoreal pass (2026-12-10). Built to the design director's round-0 art direction
// (design-review/round-0.md): a seven-panel studio in the camera's frame with black between the panels,
// a backdrop that glows below the gun, one shared surface layer on every material (lot offsets, cloudy
// mottling, rounded edges, placed wear, dust) and a lens pass. Everything is generated in code.
// Every name starts gsxPr.
var GSX_PR = {
  key: 4.8,        // linear radiance of the key panel; the other panels are ratios of it
  room: 0.006,     // what is left between the panels, as a ratio of the key
  env: 1.0,        // scene.environmentIntensity
  sun: 0.5,        // the shadow-casting light at the key: diffuse only, its highlight comes from the panel
  wear: 0.2,       // use wear 0..1 (director: default 2 on a 0-10 scale)
  pitchSign: -1,
  rigR: 1.05,      // studio radius in gun lengths, for the parallax of reflections
  sunAt: [-0.15, 0.80, 0.50],   // where the shadow-casting light sits: the middle of the key panel
  shadowR: 5,
  fov: 21,         // a longer lens than before (26): flatter, more like a product photograph
  grain: 0.012,    // lens: luminance grain, about 1.25 levels RMS
  sharp: 0.22, vignette: 0.12, glare: 0.10,
  // The room (2026-12-20). Dominic's two reference reels show a black receiver as a dark grey, about 80 of 255,
  // with every edge and pocket readable; with black between the panels ours sat near 27 and its details drowned.
  // A soft field of light all round the gun, as in a photographer's light tent: radiance as ratios of the key,
  // overhead, behind the camera (what a face turned to the camera reflects), behind the gun and from the floor,
  // lr = how much brighter the camera-left half is than the right (the key's side).
  // (Tried on the AR-15 at 2026-12-21: at 0.42/0.22 every part read as grey clay; at 0.25/0.13 a black receiver
  // reads about 66 of 255 with every pin and edge visible, close to the reels, and still black.)
  // flag: a black card round the lens [half width, half height in radians, depth]. Without it a polished blued
  // slide reflected the even tent and read as satin; with it, it shows the dark middle and bright ends of a studio
  // photograph. The card takes a little from matte parts too, so the front is 0.16 (receiver about 61 of 255).
  dome: { top: 0.25, front: 0.16, back: 0.06, floor: 0.02, lr: 0.35, flag: [0.2, 0.3, 0.8] },
  // ambient occlusion (the N8AO pass): strength, radius in world units (1 = 100 mm), distance falloff. With the
  // brighter room the crevices need it stronger than before (2.6) to stay dark.
  ao: { i: 4.5, r: 0.16, f: 0.6 },
  // backdrop colours [corners, centre, 0.12, 0.32, 0.6 of the glow]; null = the dark studio drawn in hooks.py.
  // Dominic chose the light grey studio (2026-12-21) from dark, mid grey, light grey and colour per build: black
  // parts read as black against it, as in his reference reels
  bg: ["#3d3d3c", "#8e8e8b", "#858583", "#6e6e6c", "#545453"]
};
// Test runs only (webdriver): other tent and occlusion values from the page address, to compare looks without a
// rebuild: ?gsxdome=top,front,back,floor,lr[,card half width,half height,depth] (gsxdome=0 turns the tent off)
// and ?gsxao=strength,radius,falloff and ?gsxbg=five hex colours without # (see GSX_PR.bg)
(function gsxPrTry() {
  try {
    if (typeof navigator === "undefined" || !navigator.webdriver || typeof location === "undefined") return;
    var q = new URLSearchParams(location.search), d = q.get("gsxdome"), a = q.get("gsxao");
    if (d) { var v = d.split(",").map(Number); GSX_PR.dome = v[0] > 0 ? { top: v[0], front: v[1], back: v[2], floor: v[3], lr: v[4], flag: v[5] > 0 ? [v[5], v[6], v[7]] : null } : null; }
    if (a) { var w = a.split(",").map(Number); GSX_PR.ao = { i: w[0], r: w[1] || GSX_PR.ao.r, f: w[2] || GSX_PR.ao.f }; }
    var bg = q.get("gsxbg"); if (bg) GSX_PR.bg = bg.split(",").map(function (c) { return "#" + c; });
  } catch (e) {}
})();
// Panels: at = centre in gun lengths (x camera right, y up, z toward the camera), size = [along, across],
// rad = radiance relative to the key, tint = linear RGB, kind picks the falloff.
var GSX_PR_RIG = [
  { id: "key",   at: [-0.15, 0.80, 0.50], size: [2.0, 0.55], rad: 1.0,  tint: [1.05, 1.0, 0.93], kind: "key" },
  { id: "rim",   at: [0, 0.62, -0.80],    size: [2.6, 0.10], rad: 2.5,  tint: [0.97, 1.0, 1.06], kind: "crisp" },
  { id: "fill",  at: [-0.75, 0.25, 0.90], size: [1.6, 1.3],  rad: 0.12, tint: [1.05, 1.0, 0.93], kind: "radial" },
  // with reflections at a finite distance the muzzle end of a long gun looks past the fill: a weaker second
  // fill on the other side keeps its flats from going to nothing, and leaves the fall-off along the gun
  { id: "fillR", at: [0.85, 0.22, 0.85],  size: [1.5, 1.2],  rad: 0.06, tint: [1.0, 1.0, 1.0], kind: "radial" },
  { id: "under", at: [0, -0.85, -0.30],   size: [1.8, 0.5],  rad: 0.08, tint: [1.22, 1.0, 0.74], kind: "soft" },
  { id: "glow",  at: [0, 0.12, -1.20],    size: [2.4, 0.45], rad: 0.10, tint: [1.04, 1.0, 0.94], kind: "soft" },
  { id: "edgeR", at: [1.00, 0.25, -0.70], size: [0.12, 1.3], rad: 2.0,  tint: [0.97, 1.0, 1.06], kind: "crisp" },
  { id: "edgeL", at: [-1.00, 0.25, -0.70], size: [0.12, 1.3], rad: 1.2, tint: [0.97, 1.0, 1.06], kind: "crisp" }
];
function gsxPrSm(a, b, x) { var t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
// falloff of one panel at (u, v) in -1..1: u runs along the panel's long side towards camera right (or up, for
// the upright strips), v across it towards the camera (or up)
function gsxPrPanel(kind, u, v) {
  var au = Math.abs(u), av = Math.abs(v);
  if (kind === "key") {
    // brighter at the camera-left end; hard-ish towards the zenith, long feather towards the camera
    var ramp = 1 - 0.2 * (u + 1);
    var across = gsxPrSm(-1, -0.7, v) * (1 - gsxPrSm(0.1, 1, v));
    return ramp * across * (1 - gsxPrSm(0.72, 1, au));
  }
  if (kind === "crisp") return (1 - gsxPrSm(0.8, 1, av)) * (1 - gsxPrSm(0.9, 1, au));
  if (kind === "radial") { var r = Math.min(1, Math.sqrt(u * u + v * v)); var c = Math.cos(r * Math.PI / 2); return c * c; }
  return (1 - gsxPrSm(0, 1, au)) * (1 - gsxPrSm(0, 1, av));
}
// The studio as a prefiltered environment: replaces the original softbox set (PKe).
function gsxPrEnv(renderer, size) {
  var scene = new pt.Scene(), K = GSX_PR.key;
  // with the tent on, the panels add their light to it (a panel's feathered edge must not cut a dark frame into it)
  var tent = !!GSX_PR.dome, room = tent ? 0 : K * GSX_PR.room;
  scene.background = new pt.Color().setRGB(room, room, room);
  var owned = [], D = 10;
  for (var i = 0; i < GSX_PR_RIG.length; i++) {
    var p = GSX_PR_RIG[i], upright = p.size[1] > p.size[0];
    var nx = upright ? 6 : 40, ny = upright ? 40 : 12;
    var geo = new pt.PlaneGeometry(1, 1, nx, ny), mesh = new pt.Mesh(geo);
    mesh.position.set(p.at[0] * D, p.at[1] * D, p.at[2] * D);
    mesh.scale.set(p.size[0] * D, p.size[1] * D, 1);
    mesh.lookAt(0, 0, 0);
    mesh.updateMatrixWorld(true);
    // which way the panel's own x and y run in the room, so the falloff is authored in room terms
    var e = mesh.matrixWorld.elements;
    var sx = upright ? 1 : (e[0] >= 0 ? 1 : -1);                      // local +x towards camera right
    var sy = upright ? (e[5] >= 0 ? 1 : -1) : (Math.abs(e[6]) > 0.05 ? (e[6] >= 0 ? 1 : -1) : (e[5] >= 0 ? 1 : -1));
    var pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
    for (var k = 0; k < pos.count; k++) {
      var lx = pos.getX(k) * 2, ly = pos.getY(k) * 2;
      var u = upright ? ly * sy : lx * sx, v = upright ? lx : ly * sy;
      var f = gsxPrPanel(p.kind, u, v) * p.rad * K, rm = room;
      col[k * 3] = rm + f * p.tint[0]; col[k * 3 + 1] = rm + f * p.tint[1]; col[k * 3 + 2] = rm + f * p.tint[2];
    }
    geo.setAttribute("color", new pt.BufferAttribute(col, 3));
    var mat = new pt.MeshBasicMaterial({ vertexColors: true, side: pt.DoubleSide, toneMapped: false });
    if (tent) { mat.blending = pt.AdditiveBlending; mat.transparent = true; mat.depthWrite = false; mat.depthTest = false; }
    mesh.material = mat; owned.push(geo, mat);
    scene.add(mesh);
  }
  var dm = GSX_PR.dome;
  if (dm) {
    // the tent: smooth in every direction, brightest overhead, dark below the horizon so undersides stay dark
    var dgeo = new pt.SphereGeometry(4 * D, 64, 40), dpos = dgeo.attributes.position, dcol = new Float32Array(dpos.count * 3);
    for (var q = 0; q < dpos.count; q++) {
      var dx = dpos.getX(q), dy = dpos.getY(q), dz = dpos.getZ(q), dl = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      dx /= dl; dy /= dl; dz /= dl;
      var hz = Math.sqrt(dx * dx + dz * dz), fz = hz > 1e-4 ? 0.5 + 0.5 * dz / hz : 0.5;
      var wall = dm.back + (dm.front - dm.back) * gsxPrSm(0, 1, fz);
      wall *= 1 - dm.lr * 0.5 * (hz > 1e-4 ? dx / hz : 0) * hz;
      var val = dy >= 0 ? wall + (dm.top - wall) * gsxPrSm(0.05, 0.95, dy) : wall + (dm.floor - wall) * gsxPrSm(0, 0.42, -dy);
      // a black card round the lens, as photographers use: what a polished flat turned to the camera reflects.
      // flag = [half width, half height (radians), depth 0..1]
      if (dm.flag) {
        var fax = Math.abs(Math.atan2(dx, dz)), fay = Math.abs(Math.asin(Math.max(-1, Math.min(1, dy)))), fg = dm.flag;
        val *= 1 - fg[2] * (1 - gsxPrSm(fg[0], fg[0] + 0.18, fax)) * (1 - gsxPrSm(fg[1], fg[1] + 0.18, fay));
      }
      val *= K;
      dcol[q * 3] = val * 1.01; dcol[q * 3 + 1] = val; dcol[q * 3 + 2] = val * 0.985;
    }
    dgeo.setAttribute("color", new pt.BufferAttribute(dcol, 3));
    var dmat = new pt.MeshBasicMaterial({ vertexColors: true, side: pt.BackSide, toneMapped: false, depthWrite: false });
    var dmesh = new pt.Mesh(dgeo, dmat); dmesh.renderOrder = -1;
    owned.push(dgeo, dmat); scene.add(dmesh);
  }
  var pm = new pt.PMREMGenerator(renderer), target = pm.fromScene(scene, 0, 0.1, 100, { size: size });
  pm.dispose();
  for (var j = 0; j < owned.length; j++) owned[j].dispose();
  return target;
}
// The rig follows the camera's heading like a turntable shot; above 20 degrees of elevation it also tilts
// with the camera, so a raised camera never sits inside the key and turns every flat grey. The one
// shadow-casting light sits at the key panel and turns with the rig, so the key's shadows stay with the key.
var gsxPrSun = null, gsxPrFit = { cx: 0, cy: 0, cz: 0, r: 6, len: 10, v: 0 }, gsxPrSeen = [9, 9, -1, null];
function gsxPrBox(c, u, o) {
  try {
    var f = gsxPrFit;
    f.cx = (c.x - o.x) * xf; f.cy = (c.y - o.y) * xf; f.cz = c.z * xf;
    f.len = Math.max(u.x, u.y, u.z, 60) * xf;
    f.r = 0.5 * Math.sqrt(u.x * u.x + u.y * u.y + u.z * u.z) * xf;
    f.v++;
    gsxPrGlobals().gsxRig.value.set(f.cx, f.cy, f.cz, GSX_PR.rigR * f.len);
  } catch (e) { gsxRErr("gsxPrBox", e); }
}
function gsxPrEnvRot(scene, cam, gl) {
  var e = cam.matrixWorld.elements, yaw = Math.atan2(-e[2], e[0]);
  var el = Math.asin(e[9] > 1 ? 1 : e[9] < -1 ? -1 : e[9]), lim = 0.349;
  var pitch = el > lim ? el - lim : el < -lim ? el + lim : 0;
  scene.environmentRotation.set(GSX_PR.pitchSign * pitch, yaw, 0, "XYZ");
  GSX_PR.yaw = yaw; GSX_PR.pitch = pitch; GSX_PR.scene = scene;
  var sun = gsxPrSun;
  if (!sun || sun.parent !== scene) {
    sun = null;
    for (var i = 0; i < scene.children.length; i++) if (scene.children[i].isDirectionalLight) { sun = scene.children[i]; break; }
    gsxPrSun = sun;
  }
  if (!sun) return;
  var S = gsxPrSeen, f = gsxPrFit, ex = 0;
  try { ex = ue.getState().explode || 0; } catch (err) {}
  if (Math.abs(S[0] - yaw) < 2e-4 && Math.abs(S[1] - pitch) < 2e-4 && S[2] === f.v && S[3] === sun && S[4] === ex) return;
  S[0] = yaw; S[1] = pitch; S[2] = f.v; S[3] = sun; S[4] = ex;
  // rig to world: turn by -pitch about x, then by yaw about y
  var k = GSX_PR.sunAt, cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
  var y1 = k[1] * cp + k[2] * sp, z1 = -k[1] * sp + k[2] * cp;
  var x2 = k[0] * cy + z1 * sy, z2 = -k[0] * sy + z1 * cy;
  var n = Math.sqrt(x2 * x2 + y1 * y1 + z2 * z2) || 1;
  // pulled apart, the parts travel well outside the assembled gun: open the shadow's box with them
  var R = f.r * (1.06 + 1.6 * Math.min(1.5, ex)), D = R + 4;
  sun.position.set(f.cx + x2 / n * D, f.cy + y1 / n * D, f.cz + z2 / n * D);
  sun.target.position.set(f.cx, f.cy, f.cz);
  sun.target.updateMatrixWorld();
  var sh = sun.shadow, c = sh.camera;
  c.left = -R; c.right = R; c.top = R; c.bottom = -R; c.near = D - R; c.far = D + R;
  c.updateProjectionMatrix();
  var texel = 2 * R / (sh.mapSize.x || 1024);
  sh.normalBias = Math.max(0.0015, texel * 1.6); sh.bias = -0.00035; sh.radius = GSX_PR.shadowR; sh.intensity = 1;
  if (gl && gl.shadowMap) gl.shadowMap.needsUpdate = true;
}

// ---------------------------------------------------------------------------------------------
// Part 2: materials. gsxPrLook maps every material key and finish to a family from the director's table
// (coatings are dielectric, bare and polished metals are metallic) and gsxPrMat attaches the shared surface
// layer: per-part lot offsets, cloudy mottling, micro grain, rounded edges, placed wear and dust.
//   base: c colour (null keeps the finish colour), m metalness, r roughness, ior, plus look fields to set
//   lay:  mot [cloud mm, value amp, rough amp, speckle mm], lot [value, hue, rough, speckle amp],
//         mic [grain mm, grain strength, wave mm, wave strength], edg [convex mm, concave mm, bevel rough, curv],
//         wrA [r, g, b, colour mix], wrB [metal, rough, amount, width mm], dst amount
// (2026-12-21, with the light tent: the dark metal finishes were set for the old black room. Under the tent a
// metal shows its own colour on every face, so blued steel read as slate blue and nitride as grey. Measured against
// a real Glock 17 slide photographed on white (side about 41 of 255, sheen to 74) they are darker now. Blued steel
// is blue-black, not navy: its blue is kept to about half of what it was, so it shows mostly in the sheen.)
var GSX_PR_FAM = {
  hardcoat:  { c: "#1e1e21", m: 0, r: 0.5, ior: 1.65, set: { specularIntensity: 1, clearcoat: 0 },
               lay: { mot: [52, 0.05, 0.05, 3], lot: [0.07, 0.03, 0.04, 0], mic: [0.11, 0.06, 16, 0.014], edg: [1.7, 0.9, 0.22, 1], wrA: [0.42, 0.43, 0.44, 1], wrB: [1, 0.5, 1, 0.3], dst: 1 } },
  hardcoatM: { c: "#1d1e21", m: 0, r: 0.42, ior: 1.65, set: { specularIntensity: 1, clearcoat: 0 },
               lay: { mot: [60, 0.04, 0.04, 3], lot: [0.07, 0.03, 0.04, 0], mic: [0.1, 0.05, 0, 0], edg: [0.36, 0.25, 0.2, 1], wrA: [0.42, 0.43, 0.44, 1], wrB: [1, 0.5, 1, 0.3], dst: 1 } },
  hardcoatC: { c: null, m: 0, r: 0.54, ior: 1.65, set: { specularIntensity: 1, clearcoat: 0 },
               lay: { mot: [52, 0.05, 0.05, 3], lot: [0.09, 0.05, 0.04, 0], mic: [0.11, 0.06, 16, 0.012], edg: [1.7, 0.9, 0.22, 1], wrA: [0.42, 0.43, 0.44, 1], wrB: [1, 0.5, 1, 0.3], dst: 1 } },
  cerakote:  { c: null, m: 0, r: 0.5, ior: 1.5, set: { specularIntensity: 1 },
               lay: { mot: [45, 0.04, 0.04, 3], lot: [0.06, 0.03, 0.04, 0], mic: [0.14, 0.07, 0, 0], edg: [0.5, 0.35, 0.15, 1], wrA: [0.235, 0.24, 0.25, 1], wrB: [1, 0.4, 0.8, 0.5], dst: 1 } },
  phosphate: { c: "#3a3b39", m: 0, r: 0.8, ior: 1.5, set: { specularIntensity: 1, clearcoat: 0 },
               lay: { mot: [26, 0.16, 0.07, 3.2], lot: [0.08, 0.02, 0.04, 0.07], mic: [0.09, 0.12, 0, 0], edg: [0.34, 0.25, 0.2, 1], wrA: [0.235, 0.24, 0.25, 1], wrB: [1, 0.4, 1.2, 0.7], dst: 1 } },
  // (12-24) darker and nearly neutral, as on Mossberg's photo of the Parkerized 590A1 (it was a zinc-green grey)
  parker:    { c: "#36383b", m: 0, r: 0.76, ior: 1.5, set: { specularIntensity: 1, clearcoat: 0 },
               lay: { mot: [26, 0.16, 0.07, 3.2], lot: [0.08, 0.02, 0.04, 0.07], mic: [0.09, 0.12, 0, 0], edg: [0.4, 0.3, 0.2, 1], wrA: [0.235, 0.24, 0.25, 1], wrB: [1, 0.4, 1.3, 0.8], dst: 1 } },
  nitride:   { c: "#343539", m: 1, r: 0.32, ior: 1.5, set: { clearcoat: 0, specularIntensity: 1 },
               lay: { mot: [48, 0.04, 0.045, 3], lot: [0.05, 0.02, 0.03, 0], mic: [0.08, 0.04, 0, 0], edg: [0.5, 0.3, 0.1, 1], wrA: [1.04, 1.04, 1.04, -1], wrB: [1, 0.22, 1, 0.9], dst: 0.6 } },
  blackox:   { c: "#2d2e31", m: 1, r: 0.38, ior: 1.5, set: { specularIntensity: 1 },
               lay: { mot: [30, 0.05, 0.04, 3], lot: [0.06, 0.02, 0.04, 0], mic: [0.08, 0.04, 0, 0], edg: [0.22, 0.2, 0.1, 1], wrA: [1.06, 1.06, 1.06, -1], wrB: [1, 0.24, 1, 0.5], dst: 0.6 } },
  blued:     { c: "#2d3138", m: 1, r: 0.16, ior: 1.5, set: { clearcoat: 0, specularIntensity: 1, anisotropy: 0.15 },
               lay: { mot: [40, 0.04, 0.02, 3], lot: [0.04, 0.03, 0.02, 0], mic: [0.05, 0.03, 22, 0.004], edg: [0.6, 0.35, 0.02, 1], wrA: [0.32, 0.34, 0.36, 0.8], wrB: [1, 0.2, 0.9, 1.3], dst: 0.5 } },
  rustblue:  { c: "#2c2f35", m: 1, r: 0.42, ior: 1.5, set: { clearcoat: 0, specularIntensity: 1 },
               lay: { mot: [40, 0.05, 0.04, 3], lot: [0.05, 0.03, 0.03, 0], mic: [0.08, 0.06, 0, 0], edg: [0.5, 0.3, 0.1, 1], wrA: [0.32, 0.34, 0.36, 0.8], wrB: [1, 0.3, 0.9, 1.0], dst: 0.6 } },
  stainB:    { c: "#cbc8c1", m: 1, r: 0.3, ior: 1.5, set: { specularIntensity: 1 },
               lay: { mot: [45, 0.02, 0.05, 3], lot: [0.03, 0.01, 0.04, 0], mic: [0.06, 0.05, 0, 0], edg: [0.45, 0.3, 0.06, 1], wrA: [1.05, 1.05, 1.05, -1], wrB: [1, 0.2, 0.6, 0.6], dst: 0.5 } },
  stainS:    { c: "#cbc8c1", m: 1, r: 0.52, ior: 1.5, set: { specularIntensity: 1 },
               lay: { mot: [45, 0.02, 0.05, 3], lot: [0.03, 0.01, 0.04, 0], mic: [0.1, 0.08, 0, 0], edg: [0.45, 0.3, 0.1, 1], wrA: [1.05, 1.05, 1.05, -1], wrB: [1, 0.3, 0.6, 0.6], dst: 0.5 } },
  bright:    { c: "#c6c8ca", m: 1, r: 0.27, ior: 1.5, set: { specularIntensity: 1 },
               lay: { mot: [30, 0.02, 0.04, 3], lot: [0.03, 0.01, 0.04, 0], mic: [0.05, 0.04, 0, 0], edg: [0.2, 0.18, 0.05, 1], wrA: [1, 1, 1, -1], wrB: [1, 0.2, 0, 0.3], dst: 0.4 } },
  metalC:    { c: null, m: 1, r: null, ior: 1.5, set: { specularIntensity: 1 },
               lay: { mot: [40, 0.03, 0.04, 3], lot: [0.03, 0.02, 0.03, 0], mic: [0.06, 0.05, 0, 0], edg: [0.35, 0.25, 0.06, 1], wrA: [1.05, 1.05, 1.05, -1], wrB: [1, 0.2, 0.5, 0.6], dst: 0.5 } },
  brass:     { c: "#e4c680", m: 1, r: 0.24, ior: 1.5, set: { specularIntensity: 1 },
               lay: { mot: [14, 0.08, 0.04, 2], lot: [0.05, 0.02, 0.03, 0.02], mic: [0.05, 0.03, 0, 0], edg: [0.2, 0.15, 0.04, 1], wrA: [1, 1, 1, -1], wrB: [1, 0.2, 0, 0.3], dst: 0.3 } },
  bareAl:    { c: "#c9cbcc", m: 1, r: 0.38, ior: 1.5, set: { specularIntensity: 1 },
               lay: { mot: [40, 0.03, 0.04, 3], lot: [0.03, 0.01, 0.03, 0], mic: [0.1, 0.06, 0, 0], edg: [0.35, 0.25, 0.08, 1], wrA: [1, 1, 1, -1], wrB: [1, 0.25, 0, 0.3], dst: 0.6 } },
  polymer:   { c: null, m: 0, r: 0.64, ior: 1.5, set: { specularIntensity: 1, sheen: 0.2, sheenRoughness: 0.5, sheenColor: "#9a9a9a" },
               lay: { mot: [38, 0.07, 0.05, 3], lot: [0.07, 0.02, 0.04, 0], mic: [0.17, 0.16, 0, 0], edg: [1.1, 0.8, 0.2, 1], wrA: [1.12, 1.12, 1.12, -1], wrB: [0, 0.4, 0.9, 1.4], dst: 1.4 } },
  // splatter-painted moulding (Ruger's gray splatter stocks): matte like the polymer, a little rougher; the web of light
  // veins over the dark base is drawn by gsxSplat in the shader (GSX_PR_SPLAT)
  splatter:  { c: null, m: 0, r: 0.68, ior: 1.5, set: { specularIntensity: 0.9, sheen: 0.15, sheenRoughness: 0.5, sheenColor: "#8a8a8a" },
               lay: { mot: [38, 0.05, 0.05, 3], lot: [0.05, 0.02, 0.04, 0], mic: [0.17, 0.14, 0, 0], edg: [1.1, 0.8, 0.2, 1], wrA: [1.12, 1.12, 1.12, -1], wrB: [0, 0.4, 0.9, 1.4], dst: 1.4 } },
  rubber:    { c: null, m: 0, r: 0.87, ior: 1.5, set: { specularIntensity: 1, sheen: 0.35, sheenRoughness: 0.6, sheenColor: "#5c5c5e" },
               lay: { mot: [30, 0.09, 0.04, 3], lot: [0.06, 0.02, 0.03, 0], mic: [0.2, 0.14, 0, 0], edg: [2.0, 1.2, 0.2, 1], wrA: [1.1, 1.1, 1.1, -1], wrB: [0, 0.62, 0.7, 2.2], dst: 1.6 } },
  // nylon webbing (slings): matte, with the soft grey sheen woven nylon shows towards the light
  webbing:   { c: "#333337", m: 0, r: 0.74, ior: 1.5, set: { specularIntensity: 0.85, sheen: 0.7, sheenRoughness: 0.5, sheenColor: "#6e6e74" },
               lay: { mot: [24, 0.08, 0.05, 3], lot: [0.06, 0.02, 0.03, 0], mic: [0.2, 0.12, 0, 0], edg: [2.0, 1.2, 0.2, 1], wrA: [1.12, 1.12, 1.12, -1], wrB: [0, 0.5, 0.8, 2.0], dst: 2.0 } },
  // cotton canvas (the AK's factory sling): flatter than nylon, the sheen dull, the dye a little uneven
  canvas:    { c: "#2c2c2a", m: 0, r: 0.86, ior: 1.5, set: { specularIntensity: 0.6, sheen: 0.55, sheenRoughness: 0.7, sheenColor: "#5e5e5a" },
               lay: { mot: [20, 0.1, 0.06, 3], lot: [0.06, 0.02, 0.03, 0], mic: [0.24, 0.12, 0, 0], edg: [2.0, 1.2, 0.15, 1], wrA: [1.14, 1.14, 1.12, -1], wrB: [0, 0.6, 0.9, 2.0], dst: 2.2 } },
  // oiled leather (slings, straps): deep brown with a satin sheen, tone that wanders over a few centimetres, a fine
  // pebble grain, edges darker and glossier where hands rub them
  leather:   { c: "#4a2c1a", m: 0, r: 0.52, ior: 1.5, set: { specularIntensity: 0.9, sheen: 0.45, sheenRoughness: 0.55, sheenColor: "#7a5a44", clearcoat: 0.12, clearcoatRoughness: 0.45 },
               lay: { mot: [16, 0.1, 0.08, 2], lot: [0.08, 0.04, 0.04, 0.03], mic: [0.3, 0.16, 0, 0], edg: [1.6, 1.0, 0.12, 1], wrA: [0.74, 0.7, 0.66, -1], wrB: [0, 0.36, 0.9, 1.5], dst: 0.8 } },
  wood:      { c: null, m: 0, r: null, ior: 1.5, set: {},
               lay: { mot: [70, 0.05, 0.04, 3], lot: [0.06, 0.03, 0.03, 0], mic: [0, 0, 0, 0], edg: [2.6, 1.5, 0.08, 1], wrA: [1.12, 1.1, 1.06, -1], wrB: [0, 0.4, 0.5, 3], dst: 1 } },
  plain:     { c: null, m: null, r: null, ior: null, set: {},
               lay: { mot: [40, 0.03, 0.03, 3], lot: [0.04, 0.02, 0.03, 0], mic: [0, 0, 0, 0], edg: [0.6, 0.4, 0.08, 1], wrA: [1, 1, 1, -1], wrB: [0, 0.4, 0, 1], dst: 0.6 } }
};
var GSX_PR_ZONEBASE = { frameTex: "frame", furnitureCheck: "furniture", receiverEngr: "receiver" };
function gsxPrFamily(key, id, look) {
  if (!look || look.emissive || look.translucent !== undefined) return null;
  if (look.glass !== undefined || key === "lensDark") return "glass";
  var z = GSX_PR_ZONEBASE[key] || key, fin = id.indexOf(":") > 0 ? id.slice(id.indexOf(":") + 1) : null;
  if (fin) {
    if (look.albedo === "walnut" || look.albedo === "birch" || look.albedo === "laminate" || /walnut|rosewood|birch|lam/.test(fin)) return "wood";
    if (fin === "rubber") return "rubber";
    if (fin === "splatter" || fin === "speckle") return "splatter";   // the speckle shares the shader (gsxSpl.w = 1)
    if (fin === "g10" || fin === "ivory") return "plain";
    // (S&W's Tungsten Gray is a Cerakote, on the M2.0 Metal's aluminium frame)
    // (and a frame in nitride is the Competitor HD's stainless steel one in Armornite)
    if (z === "frame" && fin === "nitride") return "nitride";
    if (z === "furniture" || z === "frame" || z === "grips") return fin === "camo" || fin === "tungstengray" ? "cerakote" : "polymer";
    var alloy = z === "receiver" || z === "handguard";
    if (fin === "black") return alloy ? (z === "handguard" ? "hardcoatM" : "hardcoat") : "cerakote";
    if (fin === "nitride") return "nitride";
    if (fin === "stainless") return "stainB";
    if (fin === "marine") return "stainS";
    if (fin === "blued") return "blued";
    if (fin === "matteblue") return "rustblue";
    if (fin === "parkerized") return "parker";
    if (fin === "tin" || fin === "copper" || fin === "nickel") return "metalC";
    return alloy ? "hardcoatC" : "cerakote";
  }
  switch (key) {
    case "black": return "hardcoatM";
    case "redAnodized": return "hardcoatC";
    case "gsxAnodBlue": return "metalC";   // coloured anodizing over aluminium (CZ Shadow 2 grips, real_hammer.js)
    case "gsxPivot": return "metalC";      // the Scout Light Pro's bare pivot sleeve (src/real_ar.js)
    case "gsxNitride": return "nitride";   // the MBUS Pro's nitrided steel (src/real_ar.js)
    case "gsxTanAnod": return "hardcoatC"; // the Aimpoint LRP mount's tan throw lever (src/real_ar.js)
    case "gsxSatin": return "metalC";     // the M1A's satin steel bolt (src/real_classic_rcv.js)
    case "gsxBerBbl": return "cerakote";  // the M9A4's tan barrel (src/real_hammer_ber.js)
    case "gsxPs90Grey": return "polymer";  // the grey band along the PS90's receiver (src/real_bullpup_ps90.js)
    case "gsxEngrave": return "plain";     // laser-engraved lettering on GLOCK slides, a matte grey (src/real_pistol_glock_mark.js)
    case "gsxCavity": return "plain";      // the dark of an opening into a part (the Bodyguard 380's keyhole, src/real_pistol_bg.js)
    case "gsxSmoothPoly": return "plain";  // smooth satin black polymer (the Bodyguard 380's trigger and base pad, src/real_pistol_bo_frame.js)
    case "steel": case "steelCheck": return "phosphate";
    case "parkerized": return "parker";
    case "steelBright": return "bright";
    case "stainless": return "stainB";
    case "nickel": case "gold": case "copper": return "metalC";
    case "aluminum": return "bareAl";
    case "brass": return "brass";
    case "blued": return "blued";
    case "wood": return "wood";
    case "polymer": return "polymer";
    case "rubber": return "rubber";
    case "webbing": return "webbing";
    case "leather": return "leather";
    case "canvas": return "canvas";
    default: return look.metalness >= 0.8 ? "metalC" : "plain";
  }
}
// look in, look out: the director's base values for the family; user finish colours are kept
function gsxPrLook(look, key, id) {
  var fam = gsxPrFamily(key, id, look);
  if (!fam) return look;
  if (fam === "glass") {
    var gl = Object.assign({}, look);
    if (look.glass !== undefined) { gl.color = "#030405"; gl.roughness = 0.035; gl.iridescence = 1; gl.iridescenceIOR = 1.8; gl.iridescenceThickness = 230; gl.specularIntensity = 0.55; }
    return gl;
  }
  var F = GSX_PR_FAM[fam], o = Object.assign({}, look, F.set);
  // the layer carries grain and cloudy sheen in the part's own space: the tiled maps for them go
  if (F.lay.mic[1] > 0 && (o.normal === "grain" || o.normal === "peel" || o.normal === "phosphate" || o.normal === "stipple")) { o.normal = undefined; o.normalScale = undefined; }
  if (fam !== "wood" && o.rough === undefined) o.rough = null;
  if (F.c) o.color = F.c;
  if (F.m !== null) o.metalness = F.m;
  if (F.r !== null) o.roughness = F.r;
  // keys that carry their own texture keep it
  if (key === "steelCheck") { o.normal = "knurl"; o.normalScale = 1; }
  if (key === "frameTex") { o.normal = "pebble"; o.normalScale = 0.8; o.roughness = 0.7; }
  // the finish's tiled G10 map (a fine pyramid grid) stays where a part draws no pattern of its own; under a drawn
  // pattern it laid a second grid over the first (the 1911 and revolver G10 grips, Kimber's G10)
  if (o.normal === "g10") o.gsxTxCl = 1;
  if (GSX_PR_ZONEBASE[key] && look.normal) { o.normal = look.normal; o.normalScale = look.normalScale; if (look.albedo) o.albedo = look.albedo; }
  if (fam === "phosphate" || fam === "parker") { o.albedo = undefined; }
  if (fam === "stainB") { o.anisotropy = 0.6; }
  if (fam === "wood") {
    var sp = gsxPrWoodSp(key, id, look);
    o.gsxWood = sp; o.color = GSX_PR_WOOD[sp].c; o.clearcoat = GSX_PR_WOOD[sp].cc[0]; o.clearcoatRoughness = GSX_PR_WOOD[sp].cc[1]; o.specularIntensity = 0.5;
    if (o.normal === "woodNormal") { o.normal = undefined; o.normalScale = undefined; }
  }
  if (key === "gold") { o.color = "#c9a04a"; o.roughness = 0.25; }
  if (fam === "polymer" && (id === "polymer" || /:black$/.test(id))) o.color = "#2c2c2e";
  if (fam === "rubber" && (id === "rubber" || /:rubber$/.test(id) || /:black$/.test(id))) o.color = "#262628";
  if (fam === "cerakote" && /:black$/.test(id)) { o.color = "#202124"; o.roughness = 0.5; }
  o.gsxFam = fam;
  return o;
}

// ---------------------------------------------------------------------------------------------
// Part 3: the shared surface layer, added to every gun material's shader.
var gsxPrU = new WeakMap(), gsxPrNz = null, gsxPrLite = false;
var GSX_PR_G = { gsxRig: { value: null }, gsxGlob: { value: null }, gsxNz: { value: null } };
function gsxPrNoise() {
  if (gsxPrNz) return gsxPrNz;
  var n = 64, d = new Uint8Array(n * n * n * 4), s = 90210;
  for (var i = 0; i < d.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; d[i] = s >>> 24; }
  var t = new pt.Data3DTexture(d, n, n, n);
  t.format = pt.RGBAFormat; t.type = pt.UnsignedByteType;
  t.wrapS = t.wrapT = t.wrapR = pt.RepeatWrapping;
  t.minFilter = pt.LinearMipmapLinearFilter; t.magFilter = pt.LinearFilter; t.generateMipmaps = true;
  t.unpackAlignment = 1; t.needsUpdate = true;
  gsxPrNz = t;
  return t;
}
function gsxPrGlobals() {
  if (!GSX_PR_G.gsxRig.value) {
    GSX_PR_G.gsxRig.value = new pt.Vector4(0, 0, 0, 9);
    GSX_PR_G.gsxGlob.value = new pt.Vector4(GSX_PR.wear, 0.01, 0, 0);
    GSX_PR_G.gsxNz.value = gsxPrNoise();
  }
  return GSX_PR_G;
}
// the grade curve, as shader text: used by the lens, and by the materials themselves when there is no lens
var GSX_PR_G1 = [
  "float gsxG1( float x ) {",
  "  x *= 255.0;",
  "  float y = x < 16.0 ? mix( 3.0, 12.0, x / 16.0 ) : x < 32.0 ? mix( 12.0, 27.0, ( x - 16.0 ) / 16.0 ) : x < 64.0 ? mix( 27.0, 64.0, ( x - 32.0 ) / 32.0 ) : x < 128.0 ? mix( 64.0, 140.0, ( x - 64.0 ) / 64.0 ) : x < 192.0 ? mix( 140.0, 208.0, ( x - 128.0 ) / 64.0 ) : x < 235.0 ? mix( 208.0, 243.0, ( x - 192.0 ) / 43.0 ) : mix( 243.0, 252.0, ( x - 235.0 ) / 20.0 );",
  "  return y / 255.0;",
  "}"
].join("\n");
var GSX_PR_VPARS = [
  "attribute vec4 gsxE;", "attribute vec4 gsxN0;", "attribute vec4 gsxN1;", "attribute vec4 gsxN2;", "attribute vec4 gsxTx;", "attribute vec2 gsxCv;",
  "varying vec4 vGsxE;", "varying vec4 vGsxN0;", "varying vec4 vGsxN1;", "varying vec4 vGsxN2;", "varying vec4 vGsxT;",
  "varying vec3 vGsxP;", "varying vec3 vGsxW;", "varying vec2 vGsxC;", "varying vec3 vGsxAx;", "varying vec3 vGsxAz;",
  // wood: the grain axis of the part's blank and a point on its pith (see gsxPrWoodGeo), and the object normal
  "#ifdef GSX_PR_WOOD", "attribute vec4 gsxWa; attribute vec4 gsxWo; varying vec4 vGsxWa; varying vec4 vGsxWo; varying vec3 vGsxNo;", "#endif", ""
].join("\n");
var GSX_PR_VMAIN = [
  "#include <begin_vertex>",
  "vGsxE = gsxE; vGsxP = position; vGsxW = ( modelMatrix * vec4( position, 1.0 ) ).xyz; vGsxT = vec4( gsxTx.x, gsxTx.yzw * gsxTx.x ); vGsxC = gsxCv;",
  "vGsxN0 = vec4( normalMatrix * gsxN0.xyz, gsxN0.w ); vGsxN1 = vec4( normalMatrix * gsxN1.xyz, gsxN1.w ); vGsxN2 = vec4( normalMatrix * gsxN2.xyz, gsxN2.w );",
  // the part's own length and width axes as the camera sees them: the brushing of a metal part runs along its length
  "{ vec3 gAx = vec3( 1.0, 0.0, 0.0 ); vec3 gAz = vec3( 0.0, 0.0, 1.0 );",
  "#ifdef USE_INSTANCING",
  "  gAx = mat3( instanceMatrix ) * gAx; gAz = mat3( instanceMatrix ) * gAz;",
  "#endif",
  "  vGsxAx = normalize( mat3( modelViewMatrix ) * gAx ); vGsxAz = normalize( mat3( modelViewMatrix ) * gAz ); }",
  "#ifdef GSX_PR_WOOD", "vGsxWa = gsxWa; vGsxWo = gsxWo; vGsxNo = objectNormal;", "#endif", ""
].join("\n");
// Wood, carved out of a real blank (2026-12-21). A stock is cut from a log: the growth rings are cylinders round
// the tree's pith, which lies outside the part and runs along its length. The surface of the part cuts through
// those cylinders, so the ring lines run straight along a flat face, sweep into long arches where the face turns,
// and close into ovals on a rounded comb or grip, the way they do on a real stock. Rings come in lighter and darker
// groups of years; walnut adds dark streaks along the grain and open pores in the light part of each ring; end
// grain soaks up more finish and goes dark. Laminated stocks are 1/16 in (1.6 mm) birch veneers, dyed and glued
// with epoxy (Gun Digest, "Laying the Wood"), stacked across the gun: wherever the shaped surface cuts through
// the stack the plies show as contour bands with a thin dark glue line between them. Everything is fixed to the
// part, so the grain stays put as the gun turns, and anything smaller than a pixel fades to its average instead
// of shimmering. The colour of the finish the user picked is the average; the lite tier keeps the tiled texture.
var GSX_PR_WOODF = [
  "#ifdef GSX_PR_WOOD",
  "varying vec4 vGsxWa; varying vec4 vGsxWo; varying vec3 vGsxNo;",
  // A: ring spacing (mm), latewood, ring-group bands, streaks; B: latewood tint, fibres; C: streak tint, pores;
  // D: ply thickness (mm, 0 = solid wood), glue line (share of a ply), ply tone spread, roughness;
  // E: glue tint, share of dark plies; F: dark ply tint, end grain darkening
  "uniform vec4 gsxWdA; uniform vec4 gsxWdB; uniform vec4 gsxWdC; uniform vec4 gsxWdD; uniform vec4 gsxWdE; uniform vec4 gsxWdF; uniform float gsxWdL;",
  "float gsxWH( float n ) { return fract( sin( n * 91.345 + 47.853 ) * 43758.5453 ); }",
  // box-filtered coverage of a line of half width hw at distance d, for a pixel fw wide (all in the same units)
  "float gsxWLine( float d, float hw, float fw ) { float o = max( 0.0, min( d + 0.5 * fw, hw ) - max( d - 0.5 * fw, - hw ) ); return mix( o / fw, 2.0 * hw, smoothstep( 0.35, 0.8, fw ) ); }",
  "vec3 gsxWood( vec3 p, vec3 no, inout float rough ) {",
  "  vec3 A = vGsxWa.xyz; vec3 p0 = vGsxWo.xyz; float al = dot( A, A );",
  "  if ( al < 0.25 ) { A = vec3( 1.0, 0.0, 0.0 ); p0 = vec3( 0.0, - 180.0, 120.0 ); } else A *= inversesqrt( al );",
  "  float sd = floor( vGsxWo.w + 0.5 ) + 1.0;",
  "  vec3 q = p - p0; float u = dot( q, A ); vec3 qp = q - u * A; float r = length( qp );",
  "  float px = length( fwidth( p ) ) + 1e-4;",
  // noise stretched along the grain: its features run 8 and 24 times longer along the grain than across it
  "  vec3 s8 = qp + A * ( u * 0.125 ); vec3 s24 = qp + A * ( u / 24.0 );",
  "  vec3 m = vec3( 1.0 ); float ph = 0.0;",
  // laminate: which ply this is; each veneer has its own tone and its own rings
  "  if ( gsxWdD.x > 0.0 ) {",
  "    vec3 N = vec3( 0.0, 0.0, 1.0 ) - A * A.z; N = dot( N, N ) > 0.01 ? normalize( N ) : vec3( 0.0, 1.0, 0.0 );",
  "    float zw = ( gsxNzS( s8 / 40.0 + vec3( sd + 50.0 ) ).r - 0.5 ) * 1.4;",
  "    float z = ( dot( q, N ) + zw ) / gsxWdD.x; float fz = fwidth( z ); float zi = floor( z ); float zf = fract( z );",
  "    float h = gsxWH( zi + sd * 7.0 ); ph = h * 37.0;",
  "    float h2 = gsxWH( zi * 1.7 + sd );",
  "    vec3 pm = h < gsxWdE.w ? gsxWdF.rgb * ( 0.9 + 0.2 * h2 ) : vec3( ( h < gsxWdE.w + 0.4 ? 1.0 + gsxWdD.z : 1.0 - 0.3 * gsxWdD.z ) * ( 0.95 + 0.1 * h2 ) );",
  "    vec3 pAv = mix( vec3( 1.0 + 0.22 * gsxWdD.z ), gsxWdF.rgb, gsxWdE.w );",
  "    m *= mix( pm, pAv, smoothstep( 0.3, 0.8, fz ) );",
  "    m *= mix( vec3( 1.0 ), gsxWdE.rgb, gsxWLine( min( zf, 1.0 - zf ), 0.5 * gsxWdD.y, max( fz, 1e-4 ) ) );",
  "  }",
  // growth rings: the distance from the pith, wandering a little
  "  float wv = ( gsxNzS( s8 / 26.0 + vec3( sd ) ).r - 0.5 ) * 5.0 + ( gsxNzS( s8 / 7.0 + vec3( sd + 17.0 ) ).g - 0.5 ) * 1.2;",
  "  float x = ( r + wv ) / ( gsxWdA.x * vGsxWa.w ); x += 1.8 * ( gsxNzS( vec3( x / 6.0, sd + 2.0, 0.5 ) ).r - 0.5 ) + ph; float fx = fwidth( x ); float t = fract( x );",
  "  float yr = floor( x ); float ky = 0.45 + 1.1 * gsxWH( yr + sd * 3.0 );",
  "  float e = clamp( fx * 1.5, 0.04, 0.5 );",
  "  float late = smoothstep( 0.5, 0.93, t ) * ( 1.0 - smoothstep( 1.0 - e, 1.0, t ) );",
  "  late = mix( late, 0.25, smoothstep( 0.25, 0.7, fx ) );",
  "  float rl = gsxWLine( 1.0 - t, 0.07, max( fx, 1e-4 ) ) + gsxWLine( t, 0.02, max( fx, 1e-4 ) );",
  // rings come in groups of lighter and darker years
  "  float band = gsxNzS( vec3( x * 0.22, sd + u / 300.0, 3.5 ) ).r - 0.5 + 0.6 * ( gsxNzS( vec3( x * 0.7, sd + 7.0, 9.5 ) ).g - 0.5 );",
  // streaks of colour along the grain, across the rings
  "  float stk = smoothstep( 0.46, 0.78, gsxNzS( s24 / 5.0 + vec3( sd + 31.0 ) ).b ) * ( 0.6 + 0.4 * smoothstep( 0.3, 0.7, gsxNzS( s8 / 18.0 + vec3( sd + 44.0 ) ).a ) );",
  // fibres: fine lines along the grain, only drawn where a pixel is smaller than they are
  "  float fib = ( gsxNzL( ( qp + A * ( u * 0.06 ) ) / 0.22 + vec3( sd ) ).a - 0.5 ) * ( 1.0 - smoothstep( 0.08, 0.3, px ) );",
  "  m *= mix( vec3( 1.0 ), gsxWdB.rgb, min( 1.0, ( late * gsxWdA.y + rl * gsxWdA.y * 1.2 ) * mix( 1.0, ky, 1.0 - smoothstep( 0.25, 0.7, fx ) ) ) );",
  "  m *= 1.0 + 2.0 * gsxWdA.z * band;",
  "  float zt = gsxNzS( s8 / 55.0 + vec3( sd + 61.0 ) ).g - 0.5;",
  "  m *= ( 1.0 + 1.5 * gsxWdA.z * zt ) * vec3( 1.0 + 0.25 * zt * gsxWdA.z, 1.0, 1.0 - 0.3 * zt * gsxWdA.z );",
  "  m *= mix( vec3( 1.0 ), gsxWdC.rgb, stk * gsxWdA.w );",
  "  m *= 1.0 + gsxWdB.w * fib;",
  // open pores: dashes along the grain a seventh of a millimetre wide, most of them in the early part of each ring.
  // Up close each one is drawn (a short tube cut by the surface); further off they are only a slight darkening
  "  float pk = gsxWdC.w > 0.03 ? 1.0 - smoothstep( 0.09, 0.16, px ) : 0.0;",
  "  if ( pk > 0.0 ) {",
  "    vec3 P = q / 0.4 + A * ( u * ( 1.0 / 3.0 - 1.0 / 0.4 ) ); vec3 ci = floor( P - 0.5 ); float pw = 0.5 * px / 0.4; float pv = 0.0;",
  "    for ( int k = 0; k < 8; k ++ ) {",
  "      vec3 c = ci + vec3( float( k & 1 ), float( ( k >> 1 ) & 1 ), float( ( k >> 2 ) & 1 ) );",
  "      vec4 rr = textureLod( gsxNz, ( c + 0.5 + vec3( sd * 5.0 ) ) / 64.0, 0.0 );",
  "      if ( rr.a > 0.25 + 0.6 * ( 1.0 - late ) ) continue;",
  "      vec3 d = P - c - rr.xyz; float al = abs( dot( d, A ) ); float dp = length( d - dot( d, A ) * A );",
  "      float rp = 0.12 + 0.08 * rr.x;",
  "      pv = max( pv, ( 1.0 - smoothstep( rp - pw, rp + pw, dp ) ) * ( 1.0 - smoothstep( 0.2, 0.32 + pw, al ) ) );",
  "    }",
  "    m *= mix( vec3( 1.0 ), vec3( 0.34, 0.28, 0.26 ), pv * pk );",
  "  }",
  "  m *= 1.0 - gsxWdC.w * ( 1.0 - late ) * ( 1.0 - pk );",
  // end grain drinks the finish: darker and duller
  "  float eg = smoothstep( 0.55, 0.92, abs( dot( no, A ) ) );",
  "  m *= 1.0 - gsxWdF.w * eg;",
  "  rough = gsxWdD.w + 0.06 * gsxWdA.y * ( 1.0 - late ) + 0.2 * eg;",
  "  return m;",
  "}",
  "#endif"
].join("\n");
var GSX_PR_FPARS = [
  "varying vec4 vGsxE; varying vec4 vGsxN0; varying vec4 vGsxN1; varying vec4 vGsxN2; varying vec3 vGsxP; varying vec3 vGsxW; varying vec4 vGsxT; varying vec2 vGsxC;",
  "varying vec3 vGsxAx; varying vec3 vGsxAz;",
  // The direction of a brushed finish at a point, from the surface normal alone: along the part's length, laid into
  // the surface. Where the surface faces along the length (an end face) the brushing runs across instead. Taken
  // from the texture coordinates it would turn sharply wherever a curved surface passes from one side of the box
  // projection to another, and the stretched highlight of brushed steel would break along that line.
  "vec3 gsxGrain( vec3 n ) {",
  "  vec3 ax = normalize( vGsxAx ), az = normalize( vGsxAz );",
  "  float px = dot( ax, n );",
  "  vec3 t = ( ax - n * px ) + ( az - n * dot( az, n ) ) * smoothstep( 0.82, 0.985, abs( px ) );",
  "  return t * inversesqrt( max( dot( t, t ), 1e-8 ) );",
  "}",
  "uniform vec4 gsxRig; uniform vec4 gsxGlob; uniform highp sampler3D gsxNz;",
  "uniform vec4 gsxMot; uniform vec4 gsxLotA; uniform vec4 gsxMic; uniform vec4 gsxEdg; uniform vec4 gsxWrA; uniform vec4 gsxWrB; uniform vec4 gsxDst; uniform float gsxTxCl;",
  "float gsxTxPx = 0.1; float gsxS = 1.0; float gsxTop = 1.0; float gsxOccS = 1.0; float gsxOccD = 1.0; float gsxSpecK = 1.0; float gsxCcK = 1.0; vec3 gsxLd = vec3( 0.0, 1.0, 0.0 );",
  "vec3 gsxGlN = vec3( 0.0, 0.0, 1.0 ); vec3 gsxGlD = vec3( 1.0, 0.0, 0.0 ); vec2 gsxGlA = vec2( 0.0 );",
  "#define GSX_SH_N 10",
  GSX_PR_G1,
  // smooth lookup for clouds that are always magnified; p in lattice cells
  "vec4 gsxNzS( vec3 p ) { vec3 i = floor( p ); vec3 f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return texture( gsxNz, ( i + f + 0.5 ) / 64.0 ); }",
  "vec4 gsxNzL( vec3 p ) { return texture( gsxNz, p / 64.0 ); }",
  // moulded and cut textures, as a height from 0 to 1 at a point of the part (mm): q = type, angle, pitch.
  // 1 stipple, 2 checkering (two sets of grooves leaving diamonds that are long along the angle), 3 ribs (ridges
  // that run across the angle). The stipple is a dome at a random place in every cell of a lattice one pitch wide;
  // the surface cuts through the domes, so they come out in different sizes. xyz = slope of the height, w = height.
  "vec4 gsxStip( vec3 p, float pitch ) {",
  "  vec3 q = p / pitch; vec3 ci = floor( q - 0.5 ); float best = 0.0; vec3 grad = vec3( 0.0 );",
  "  for ( int k = 0; k < 8; k ++ ) {",
  "    vec3 c = ci + vec3( float( k & 1 ), float( ( k >> 1 ) & 1 ), float( ( k >> 2 ) & 1 ) );",
  "    vec4 r = textureLod( gsxNz, ( c + 0.5 ) / 64.0, 0.0 );",
  "    vec3 d = q - ( c + 0.5 + ( r.xyz - 0.5 ) * 0.5 ); float rr = 0.5 + 0.25 * r.a; rr *= rr;",
  "    float h = 1.0 - dot( d, d ) / rr;",
  "    if ( h > best ) { best = h; grad = - 2.0 * d / rr; }",
  "  }",
  "  return vec4( grad / pitch, best );",
  "}",
  // 1 with 2 to 3 in the angle slot: S&W's moulded points (the Bodyguard 2.0's grip and index panels; S&W's photos
  // of item 13926 at 13.6 px/mm show three- and four-sided points 0.6 to 0.9 mm across, about 1.1 mm apart, each
  // turned its own way, their faces catching the light one by one, on a finely textured floor; reviews call the grip
  // M&P M2.0-like): a small regular tetrahedron, turned at random, in every cell of a lattice 2.2 times the pitch
  // slot (so the fine domes round a panel, 0.4, and its points, 0.88, share one pitch and a border between them never
  // changes it). The surface cuts through them, so they come out as triangles and squares of different sizes, about
  // one to a square millimetre as on the photo; their faces are flat but soften at the foot, so the small cuts near a
  // corner stay faint. (Corners stay within 0.88 of a cell of their centre, which the 8 cells searched always cover:
  // jitter 0.1, inradius under 0.29.)
  "vec4 gsxPyr( vec3 p, float pitch ) {",
  "  vec3 q = p / pitch; vec3 ci = floor( q - 0.5 ); float best = 0.0; vec3 grad = vec3( 0.0 );",
  "  for ( int k = 0; k < 8; k ++ ) {",
  "    vec3 c = ci + vec3( float( k & 1 ), float( ( k >> 1 ) & 1 ), float( ( k >> 2 ) & 1 ) );",
  "    vec4 r = textureLod( gsxNz, ( c + 0.5 ) / 64.0, 0.0 );",
  "    vec4 u = normalize( textureLod( gsxNz, ( c + vec3( 31.5, 7.5, 19.5 ) ) / 64.0, 0.0 ) * 2.0 - 1.0 + vec4( 0.0, 0.0, 0.0, 1e-3 ) );",
  "    vec3 d = q - ( c + 0.5 + ( r.xyz - 0.5 ) * 0.2 ); vec3 e = d + 2.0 * cross( u.xyz, cross( u.xyz, d ) + u.w * d );",
  "    float s = 0.25 + 0.04 * r.a; vec3 n = vec3( 1.0 ); float t = e.x + e.y + e.z; float t2 = e.x - e.y - e.z;",
  "    if ( t2 > t ) { t = t2; n = vec3( 1.0, -1.0, -1.0 ); } t2 = e.y - e.x - e.z; if ( t2 > t ) { t = t2; n = vec3( -1.0, 1.0, -1.0 ); }",
  "    t2 = e.z - e.x - e.y; if ( t2 > t ) { t = t2; n = vec3( -1.0, -1.0, 1.0 ); }",
  "    float h = 1.0 - 0.57735 * t / s;",
  "    if ( h > best ) { best = h; grad = - 0.57735 / s * smoothstep( 0.0, 0.2, h ) * ( n + 2.0 * cross( u.xyz, cross( u.xyz, n ) - u.w * n ) ); }",
  "  }",
  "  return vec4( grad / pitch, best );",
  "}",
  // 0 BCM's moulded squiggles (the Gunfighter grips' panels): thin raised curls packed close and lying over one
  // another, as on the real grips: each an arc of a circle about a pitch across with a gap in it, two to every cell of
  // a jittered lattice one pitch wide, drawn in the plane the angle picks (0 x-y, 10 z-y, 20 x-z)
  // S&W's moulded worms (the SD VE's grip panels, S&W's photos of item 123903: strokes running 52 degrees from the
  // bore line, up and forward, on both sides; loops about a millimetre across and two to three long): an angle slot
  // past the plane's own value (0, 10 or 20) turns the curls to run at (that - 2.5) radians from the plane's first
  // axis and draws them 3 times as long, one to a cell, their lines thicker and standing a little higher
  "float gsxWorm( vec3 p, float pitch, float pl ) {",
  "  float pb = pl < 5.0 ? 0.0 : ( pl < 15.0 ? 10.0 : 20.0 ); float pr = pl - pb; float lw = 0.11;",
  "  vec2 q = ( pb < 5.0 ? p.xy : ( pb < 15.0 ? p.zy : p.xz ) ) / pitch;",
  "  if ( pr > 0.01 ) { float cr = cos( pr - 2.5 ); float sr = sin( pr - 2.5 ); q = vec2( ( q.x * cr + q.y * sr ) / 3.0, q.y * cr - q.x * sr ); lw = 0.3; }",
  "  int kn = pr > 0.01 ? 1 : 2;",
  "  vec2 ci = floor( q ); float hm = 0.0;",
  "  for ( int j = -1; j <= 1; j ++ ) for ( int i = -1; i <= 1; i ++ ) for ( int k = 0; k < 2; k ++ ) {",
  "    if ( k >= kn ) continue;",
  "    vec2 c = ci + vec2( float( i ), float( j ) );",
  "    vec4 r = textureLod( gsxNz, ( vec3( c, 9.0 + 23.0 * float( k ) ) + 0.5 ) / 64.0, 0.0 );",
  "    vec2 d = q - c - 0.1 - 0.8 * r.xy; float w = abs( length( d ) - 0.42 - 0.33 * r.z ) / lw;",
  "    if ( w >= 1.0 ) continue;",
  "    float da = abs( mod( atan( d.y, d.x ) - 6.2831853 * r.w + 3.14159265, 6.2831853 ) - 3.14159265 );",
  "    w = 1.0 - w * w; hm = max( hm, w * w * smoothstep( 0.7, 1.2, da ) );",
  "  }",
  "  return hm;",
  "}",
  // 7 moulded stone (Magpul's grip panels): flat cells of a jittered lattice, one pitch apart, parted by narrow
  // grooves; each cell sits a little higher or lower than its neighbours. The grooves never get thinner than about
  // a pixel (gsxTxPx is a pixel in mm), so far away they soften instead of flickering.
  "vec2 gsxH2( vec2 p ) { return 0.5 + 0.42 * sin( 6.2831853 * fract( sin( vec2( dot( p, vec2( 127.1, 311.7 ) ), dot( p, vec2( 269.5, 183.3 ) ) ) ) * 43758.5453 ) ); }",
  "float gsxStone( vec2 sp, float pit ) {",
  "  vec2 sn = floor( sp ); vec2 sf = sp - sn; vec2 mr = vec2( 0.0 ); vec2 mg = vec2( 0.0 ); float md = 8.0;",
  "  for ( int j = -1; j <= 1; j ++ ) for ( int i = -1; i <= 1; i ++ ) {",
  "    vec2 g = vec2( float( i ), float( j ) ); vec2 r = g + gsxH2( sn + g ) - sf; float dd = dot( r, r );",
  "    if ( dd < md ) { md = dd; mr = r; mg = g; }",
  "  }",
  "  float ed = 8.0;",
  "  for ( int j = -1; j <= 1; j ++ ) for ( int i = -1; i <= 1; i ++ ) {",
  "    vec2 g = mg + vec2( float( i ), float( j ) ); vec2 r = g + gsxH2( sn + g ) - sf; vec2 dr = r - mr;",
  "    if ( dot( dr, dr ) > 1e-5 ) ed = min( ed, dot( 0.5 * ( mr + r ), normalize( dr ) ) );",
  "  }",
  "  vec2 ci = sn + mg; float hc = fract( sin( dot( ci, vec2( 41.37, 289.13 ) ) ) * 15731.743 );",
  "  float gw = max( 0.06, 0.9 * gsxTxPx / pit );",
  "  return smoothstep( 0.0, gw, ed ) * ( 0.78 + 0.22 * hc ) - 0.18 * dot( mr, mr );",
  "}",
  // 8, 9 diamond knurl on a round part: two sets of helical grooves crossing, a whole number of diamonds round the
  // part so the pattern closes on itself. 8: axis along x through (y = q.y, z = 0); 9: axis along z through
  // (x = 0, y = q.y); 10 to 150: axis along x through (y = q.y, z = q.x - 100), for a part whose axis is off the
  // middle (the Scout Light Pro beside its rail); over 150: axis along z through (x = q.x - 200, y = q.y), for a knob
  // on a side away from the part's origin (the Aimpoint T-2's intensity knob). q.z packs the count round the part
  // (thousands) and the pitch along it. The pitch is read to the nearest 0.05 mm: a packed value of 64000 comes
  // through the rasterizer a few thousandths off, a different few in each pixel, and the phase along a part 190 mm
  // from the origin is some 260 pitches, so each pixel landed on a different point of the pattern (speckle in
  // close-ups of the M&P and Shield thread protectors). Pitches are whole twentieths of a millimetre
  "float gsxKnurl( vec3 p, vec3 q ) {",
  "  bool kx = q.x < 8.5 || ( q.x > 9.5 && q.x < 150.0 ); float kz = kx && q.x > 9.5 ? q.x - 100.0 : 0.0; float ko = q.x > 150.0 ? q.x - 200.0 : 0.0;",
  "  vec2 c = kx ? vec2( p.y - q.y, p.z - kz ) : vec2( p.y - q.y, p.x - ko ); float s = kx ? p.x : p.z;",
  "  float n = floor( q.z / 1000.0 ); float pit = max( 0.05, floor( ( q.z - n * 1000.0 ) * 20.0 + 0.5 ) * 0.05 );",
  "  float th = atan( c.y, c.x ) * n / 6.2831853; vec2 g = abs( fract( vec2( s / pit + th, s / pit - th ) ) - 0.5 ) * 2.0;",
  "  return 1.0 - max( g.x, g.y );",
  "}",
  // the pattern lies in the side plane (x, y); an angle of 10 or 20 more puts it in the end plane (z, y) or the
  // top plane (x, z) instead, for faces that look along the barrel or up
  "float gsxTxH( vec3 p, vec3 q ) {",
  "  if ( q.x > 7.5 ) return gsxKnurl( p, q );",
  "  vec2 pp = p.xy; float qa = q.y; if ( qa > 15.0 ) { pp = p.xz; qa -= 20.0; } else if ( qa > 5.0 ) { pp = p.zy; qa -= 10.0; }",
  "  float ca = cos( qa ); float sa = sin( qa ); float u = pp.x * ca + pp.y * sa; float v = pp.y * ca - pp.x * sa;",
  "  if ( q.x < 2.5 ) { vec2 t = vec2( u * 0.883 - v * 0.469, u * 0.883 + v * 0.469 ) / q.z; t = 1.0 - abs( 2.0 * fract( t ) - 1.0 ); return min( t.x, t.y ); }",
  // 5 honeycomb: six-sided pockets with walls between them; 4 a square grid of small dimples
  "  if ( q.x > 6.5 ) return gsxStone( vec2( u, v ) / q.z, q.z );",
  "  if ( q.x > 4.5 ) {",
  "    vec2 hp = vec2( u, v ) / q.z; vec2 hr = vec2( 1.0, 1.7320508 ); vec2 ha = mod( hp, hr ) - hr * 0.5; vec2 hb = mod( hp - hr * 0.5, hr ) - hr * 0.5;",
  "    vec2 hg = dot( ha, ha ) < dot( hb, hb ) ? ha : hb; return smoothstep( 0.36, 0.43, max( abs( hg.x ), abs( hg.x ) * 0.5 + abs( hg.y ) * 0.8660254 ) );",
  "  }",
  "  if ( q.x > 3.5 ) { vec2 dg = abs( fract( vec2( u, v ) / q.z ) - 0.5 ); return smoothstep( 0.2, 0.3, max( dg.x, dg.y ) ); }",
  "  float r = 0.5 + 0.5 * cos( 6.2832 * v / q.z ); return r * r * ( 3.0 - 2.0 * r );",
  "}",
  // 6 woven webbing (slings): a 2/2 twill of round yarns. p = (along, across) the strap in mm, carried by the zone
  // itself, so the weave follows the strap round its curve. Warp yarns run along the strap 0.8 mm apart; each floats
  // over two picks (0.62 mm each) and the float steps one pick per yarn, so the floats line up in diagonal ribs
  "float gsxWeave( vec2 p ) {",
  "  float y = p.y / 0.8; float yi = floor( y ); float yf = fract( y ) * 2.0 - 1.0;",
  "  float x = p.x / 0.62 + yi; float k = fract( x * 0.25 ) * 4.0;",
  "  float up = smoothstep( 0.0, 0.35, k ) * smoothstep( 2.35, 2.0, k );",
  "  float hw = sqrt( max( 1.0 - yf * yf, 0.0 ) ) * ( 0.75 + 0.25 * sin( 3.14159 * clamp( k * 0.5, 0.0, 1.0 ) ) );",
  "  float xf = fract( x ) * 2.0 - 1.0; float hf = 0.6 * sqrt( max( 1.0 - xf * xf, 0.0 ) );",
  "  float j = fract( sin( dot( vec2( yi, floor( x ) ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );",
  "  return mix( hf, hw, up ) * ( 0.86 + 0.14 * j );",
  "}",
  // Types 1006 to 1008 (the striker frame's; drawn here as 6 to 8 after taking off 1000) are moulded patterns that
  // follow a curved surface, so a vertex carries the pattern's own coordinates (mm, across and along) where the
  // other types carry an angle and a pitch: 6 square flat-topped studs 2.2 mm apart, 7 the same with every other
  // column half a pitch along, 8 one channel along the surface at across = 0. x = height from 0 to 1, y = how open the place is (0 against a stud's foot or in the channel).
  // 9 (1009) the CZ Shadow 2's grip panels: two sets of curved grooves (arcs of circles) crossing, p = each set's
  // distance from its centre in pitches, worked out from the point itself where the pattern is drawn (centres fixed
  // there; carried by the vertices, the curve broke into facets on the thinned mesh's large triangles); the lines
  // stand as thin ridges round pyramidal pockets
  // 10 (1010) Kimber's gray and black G10 (the KDS9c's panels): two sets of arcs as in 9, 4.6 and 4.0 mm apart, cut
  // as V-grooves 1 mm across that cut through the black top layer into the grey; the cells between keep the black top
  // layer with a fine cross-hatch (0.9 mm) that fades out before it is too small to draw
  // 11 (1011) the Competitor HD's frame pockets: round domes, each a cap of a sphere 1.39 mm across and 0.5 high, on a
  // square lattice 1.75 mm apart (p = the lattice's own coordinates, mm); the floor between them is open at the
  // lattice's crossings (the photos' bright points) and shut in where two domes nearly meet
  // 12 (1012) its release's cap: square studs 0.55 mm across with round corners, 1.35 mm apart
  "vec2 gsxStud( vec2 p, float ty ) {",
  "  if ( ty > 11.5 ) { vec2 d = ( fract( p / 1.35 ) - 0.5 ) * 1.35; d *= d; float m = sqrt( sqrt( d.x * d.x + d.y * d.y ) ); float h = 1.0 - smoothstep( 0.2, 0.36, m ); return vec2( h, max( h, smoothstep( 0.3, 0.6, m ) ) ); }",
  "  if ( ty > 10.5 ) { vec2 d = ( fract( p / 1.75 ) - 0.5 ) * 1.75; float r = length( d ); float h = clamp( ( sqrt( max( 0.5373 - r * r, 0.0 ) ) - 0.233 ) / 0.5, 0.0, 1.0 ); return vec2( h, 0.35 + 0.65 * max( smoothstep( 0.0, 0.3, h ), smoothstep( 0.12, 0.5, r - 0.695 ) ) ); }",
  "  if ( ty > 9.5 ) { vec2 f = fract( p ); vec2 d = min( f, 1.0 - f ) * vec2( 4.6, 4.0 ); float h = smoothstep( 0.0, 0.5, min( d.x, d.y ) );",
  "    vec2 c = fract( p * vec2( 4.6, 4.0 ) / 0.9 ); vec2 e = min( c, 1.0 - c ) * 0.9; float k = 1.0 - smoothstep( 0.0, 0.16, min( e.x, e.y ) );",
  "    h -= 0.12 * k * h * ( 1.0 - smoothstep( 0.2, 0.33, gsxTxPx ) ); return vec2( h, 0.55 + 0.45 * h ); }",
  "  if ( ty > 8.5 ) { vec2 t = 1.0 - abs( 2.0 * fract( p ) - 1.0 ); float h = 1.0 - min( t.x, t.y ); return vec2( h, h ); }",
  "  if ( ty > 7.5 ) { float g = smoothstep( 0.32, 0.78, abs( p.x ) ); return vec2( g, g ); }",
  "  vec2 d;",
  "  if ( ty > 6.5 ) { float c = floor( p.x / 2.2 + 0.5 ); d = vec2( p.x - c * 2.2, ( fract( p.y / 2.2 - 0.5 * mod( c, 2.0 ) + 0.5 ) - 0.5 ) * 2.2 ); }",
  "  else d = ( fract( p / 2.2 ) - 0.5 ) * 2.2;",
  "  d *= d; float m = sqrt( sqrt( d.x * d.x + d.y * d.y ) );",
  "  float h = 1.0 - smoothstep( 0.3, 0.6, m );",
  "  return vec2( h, max( h, smoothstep( 0.4, 1.0, m ) ) );",
  "}",
  // layered G10 under a black face: a grey layer 0.12 mm thick every 0.3 mm. x = depth below the face in layers; this
  // is the grey share of the depth range 0..x, so a pixel's box-filtered share is the difference of two values
  "float gsxLay( float x ) { return floor( x ) * 0.5 + clamp( fract( x ) - 0.45, 0.0, 0.5 ); }",
  // reflections come from panels at a finite distance: a flat face shows a gradient along its length
  "vec3 gsxPrPar( vec3 dir ) { vec3 p = vGsxW - gsxRig.xyz; float b = dot( p, dir ); float c = dot( p, p ) - gsxRig.w * gsxRig.w; float t = - b + sqrt( max( b * b - c, 0.0 ) ); return normalize( p + t * dir ); }",
  // one sharp edge near this fragment: d = distance to it (mm), px = one pixel across it (mm), nb = the face
  // on the other side (view space) with w +1 for a convex edge and -1 for a concave one. The edge is a
  // quarter round. Where its bevel is a few pixels wide the normal follows the arc towards the other face:
  // to the half-way normal when the other face is in view (that face carries its own half), on to the arc's
  // horizon when the other face is turned away, which is where an edge catches the lights behind it. Where
  // the bevel is thinner than that, it is drawn as one filtered line instead (gl, glD): see the glint below.
  "void gsxPrEdge( float d, float px, vec4 nb, vec3 na, vec3 vd, inout vec3 bend, inout float bev, inout vec2 gl, inout vec3 glD, inout float cvx, inout float ccv ) {",
  "  if ( abs( nb.w ) < 0.004 ) return;",
  "  float w = clamp( 0.3 * abs( nb.w ) * 12.7, 0.08, nb.w > 0.0 ? gsxEdg.x : gsxEdg.y ); float fw = 1.25 * px;",
  "  vec3 n2 = normalize( nb.xyz + vec3( 0.0, 0.0, 1e-6 ) );",
  "  float wp = w / px; float rs = smoothstep( 1.5, 4.0, wp );",
  "  float b = dot( n2, vd ); float hid = nb.w > 0.0 ? smoothstep( 0.35, 0.0, b ) : 0.0;",
  "  float g = 1.0;",
  "  if ( nb.w > 0.0 ) { float a = max( dot( na, vd ), 0.05 ); g = mix( 1.0, min( a / max( - b, 0.08 ), 12.0 ), hid ); }",
  "  float k = max( 0.0, 1.0 - d / max( w, fw ) );",
  "  bend += rs * min( k / sqrt( max( 1.0 - k * k, 1e-4 ) ), g ) * n2;",
  "  bev = max( bev, k * rs );",
  "  if ( nb.w > 0.0 && rs < 1.0 ) {",
  // a band at least one pixel wide, box filtered; half a pixel inside the face when nothing is drawn beyond the edge
  "    float bw = max( wp, 1.0 ); float a0 = 0.5 * hid; float dp = d / px;",
  "    float cov = clamp( min( dp + 0.5, a0 + bw ) - max( dp - 0.5, a0 ), 0.0, 1.0 ) * min( 1.0, wp / bw ) * ( 1.0 - rs );",
  "    vec3 t = n2 - dot( n2, na ) * na; float tl = length( t );",
  "    if ( cov > gl.y && tl > 1e-3 ) { float phi = atan( tl, dot( n2, na ) ); gl = vec2( mix( 0.5 * phi, min( phi, atan( g ) ), hid ), cov ); glD = t / tl; }",
  "  }",
  "  if ( nb.w > 0.0 ) cvx = max( cvx, max( 0.0, 1.0 - d / max( gsxWrB.w, fw ) ) ); else ccv = max( ccv, max( 0.0, 1.0 - d / max( 1.6, fw ) ) );",
  "}",
  GSX_PR_WOODF,
  // splatter paint (Ruger's gray splatter stocks, 2026-12-24): a web of thin light veins over the dark base, as where
  // smooth noise crosses its middle; three sets at different sizes, denser in some places than others. A vein thinner
  // than a pixel fades to its share of the pixel, so far away the stock reads as the lighter grey the photos show.
  "#ifdef GSX_PR_SPLAT",
  "uniform vec4 gsxSpl;",
  "float gsxSplL( float n, float w ) { float d = abs( n - 0.5 ); float fw = fwidth( n ) + 1e-5; return clamp( 0.5 - ( d - w ) / fw, 0.0, 1.0 ) * min( 1.0, 2.0 * w / fw ); }",
  // the speckle (Bergara's HMR stock): round dark brown flecks a millimetre or so across, sprayed at random, of all
  // sizes up to about 2 mm. A grid cell holds at most one fleck, anywhere in it, of a radius up to half the cell, so
  // the fleck that covers a point lies in one of the eight cells round the cell corner nearest it. The cell's
  // random values place it and size it. Two grids of different sizes, turned so
  // their rows don't line up. A fleck keeps its edge down to about a pixel across (Bergara's photo shows them as
  // single dark pixels at a pixel a millimetre); smaller, it fades to the share of the surface the flecks cover
  "float gsxSpkD( vec3 q, float rr ) {",
  "  vec3 i = floor( q ), s = step( 0.5, q - i ) * 2.0 - 1.0; float d = 1e3;",
  "  for ( int k = 0; k < 8; k++ ) {",
  "    vec3 c = i + vec3( float( k & 1 ), float( ( k >> 1 ) & 1 ), float( ( k >> 2 ) & 1 ) ) * s;",
  "    vec4 h = textureLod( gsxNz, ( mod( c, 64.0 ) + 0.5 ) / 64.0, 0.0 );",
  "    d = min( d, length( q - c - h.xyz ) - rr * ( 0.5 + 0.5 * h.w ) );",
  "  }",
  "  float pw = length( fwidth( q ) ) + 1e-5;",
  "  return mix( clamp( 0.5 - d / pw, 0.0, 1.0 ), 1.965 * rr * rr * rr, smoothstep( 1.0, 2.5, pw / ( 2.0 * rr ) ) );",
  "}",
  "float gsxSpeck( vec3 p ) {",
  "  vec3 q = p / gsxSpl.z;",
  "  float a = gsxSpkD( mat3( 0.6486, 0.6821, -0.3376, -0.5740, 0.7297, 0.3715, 0.4998, -0.0472, 0.8649 ) * q + vec3( 9.7 ), 0.44 );",
  "  float b = gsxSpkD( mat3( 0.4940, 0.2410, -0.8354, -0.8638, 0.0269, -0.5030, -0.0988, 0.9701, 0.2215 ) * q * 1.55 + vec3( 23.3 ), 0.44 ) * 0.95;",
  "  float c = gsxSpkD( mat3( 0.6486, -0.5740, 0.4998, 0.6821, 0.7297, -0.0472, -0.3376, 0.3715, 0.8649 ) * q * 2.3 + vec3( 41.1 ), 0.44 ) * 0.9;",
  // the three grids' flecks together: as max() where each is a fleck or not, and where they have faded to their
  // shares, the share of the surface any of them covers (max() of the shares made the stock pale far off)
  "  return 1.0 - ( 1.0 - a ) * ( 1.0 - b ) * ( 1.0 - c );",
  "}",
  "float gsxSplat( vec3 p ) {",
  "  if ( gsxSpl.w > 0.5 ) return gsxSpeck( p );",
  "  vec3 q = p / gsxSpl.z; vec4 v = gsxNzS( q * 0.55 + vec3( 17.3 ) );",
  "  float m = smoothstep( 0.15, 0.8, gsxNzS( p / ( gsxSpl.z * 9.0 ) + vec3( 13.1 ) ).b );",
  // the veins thin out and stop along their length, so the loops break into a web of filaments
  "  float a = gsxSplL( gsxNzS( q + vec3( 2.3 ) ).r, 0.034 * smoothstep( 0.24, 0.66, v.r ) );",
  "  float b = gsxSplL( gsxNzS( q * 1.9 + vec3( 31.7 ) ).g, 0.03 * smoothstep( 0.24, 0.66, v.g ) ) * 0.85;",
  "  float c = gsxSplL( gsxNzS( q * 3.6 + vec3( 7.9 ) ).a, 0.03 * smoothstep( 0.24, 0.66, v.b ) ) * 0.65;",
  "  return clamp( max( max( a, b ), c ) * ( 0.45 + 0.55 * m ), 0.0, 1.0 );",
  "}",
  "#endif",
  ""
].join("\n");
// runs just before the physical material is assembled: colour, roughness, metalness and the normal are still open
var GSX_PR_FBODY = [
  "{",
  "  vec3 gP = vGsxP;",
  "  float gLot = vGsxE.w < 0.5 ? vGsxE.w * 2.0 : ( vGsxE.w < 0.995 ? ( vGsxE.w - 0.5 ) * 2.0 : 0.37 );",
  "  vec3 gH = fract( vec3( gLot ) * vec3( 157.31, 311.7, 73.19 ) + vec3( 0.17, 0.53, 0.91 ) ) * 2.0 - 1.0;",
  "#ifdef GSX_PR_WOOD",
  "#ifndef GSX_PR_LITE",
  "  { float gWr = roughnessFactor; diffuseColor.rgb = diffuse * gsxWood( gP, normalize( vGsxNo ), gWr ); roughnessFactor = gWr; }",
  "#else",
  "  diffuseColor.rgb *= gsxWdL;",
  "#endif",
  "#endif",
  "  vec4 gC1 = gsxNzS( gP / gsxMot.x + vec3( 3.7 + gLot * 9.0 ) );",
  "  vec4 gC2 = gsxNzS( gP / ( gsxMot.x * 0.37 ) + vec3( 11.1 ) );",
  "  float gMv = ( gC1.r * 0.65 + gC2.r * 0.35 - 0.5 ) * 2.4;",
  "  float gMr = ( gC1.g * 0.65 + gC2.g * 0.35 - 0.5 ) * 2.4;",
  "  float gSp = ( gsxNzL( gP / gsxMot.w + vec3( 5.3 ) ).b - 0.5 ) * 2.0;",
  "  float gVal = 1.0 + gsxMot.y * gMv + gsxLotA.x * gH.x + gsxLotA.w * gSp;",
  "  diffuseColor.rgb *= gVal * ( 1.0 + gsxLotA.y * gH.z * vec3( 1.0, 0.0, - 1.0 ) );",
  "  gsxSpecK = gVal;",
  "  roughnessFactor = roughnessFactor + gsxMot.z * gMr + gsxLotA.z * gH.y;",
  "#ifdef GSX_PR_SPLAT",
  "  { float gSv = gsxSplat( gP ) * gsxSpl.y; float gSf = smoothstep( 0.74, 0.8, gsxNzL( gP / 0.42 + vec3( 5.1 ) ).r ) * 0.45 * ( 1.0 - gsxSpl.w );",   // the fine flecks sit on the noise lattice in rows: not on the speckle
  // the speckle's flecks are a dark brown of the base colour; the splatter's veins one grey
  "    vec3 gSc = gsxSpl.w > 0.5 ? diffuseColor.rgb * gsxSpl.x * vec3( 1.0, 0.82, 0.72 ) : vec3( gsxSpl.x );",
  "    diffuseColor.rgb = mix( diffuseColor.rgb * ( 1.0 - gSf ), gSc, gSv ); roughnessFactor += 0.05 * gSv; gsxSpecK *= 1.0 + 0.3 * gSv; }",
  "#endif",
  "#ifndef GSX_PR_LITE",
  // an oily patch or two: only seen in a highlight
  "  roughnessFactor -= 0.1 * smoothstep( 0.76, 0.9, gsxNzS( gP / 17.0 + vec3( 71.0 + gLot * 5.0 ) ).g ) * min( 1.0, gsxGlob.x * 5.0 );",
  // rounded edges: within the bevel's width the normal turns towards the face on the other side of the edge
  "  vec3 gBend = vec3( 0.0 ); float gCvx = 0.0; float gCcv = 0.0; float gBev = 0.0; vec2 gGl = vec2( 0.0 ); vec3 gGlD = vec3( 1.0, 0.0, 0.0 );",
  "  if ( vGsxE.w < 0.5 ) {",
  "    vec3 gD = abs( vGsxE.xyz ); vec3 gDx = dFdx( vGsxE.xyz ); vec3 gDy = dFdy( vGsxE.xyz ); vec3 gFw = sqrt( gDx * gDx + gDy * gDy ) + 1e-5;",
  "    vec3 gVd = normalize( vViewPosition );",
  "    gsxPrEdge( gD.x, gFw.x, vGsxN0, nonPerturbedNormal, gVd, gBend, gBev, gGl, gGlD, gCvx, gCcv );",
  "    gsxPrEdge( gD.y, gFw.y, vGsxN1, nonPerturbedNormal, gVd, gBend, gBev, gGl, gGlD, gCvx, gCcv );",
  "    gsxPrEdge( gD.z, gFw.z, vGsxN2, nonPerturbedNormal, gVd, gBend, gBev, gGl, gGlD, gCvx, gCcv );",
  "  }",
  // smooth meshes: tight convex curvature counts as an edge, concave as a recess. A sculpted piece carries its
  // curvature at each vertex (gsxCv); other smooth pieces are measured on screen, one value per triangle
  "  vec3 gDnx = dFdx( nonPerturbedNormal ); vec3 gDny = dFdy( nonPerturbedNormal ); vec3 gDpx = dFdx( vViewPosition ); vec3 gDpy = dFdy( vViewPosition );",
  "  float gCur = vGsxC.y > 0.5 ? vGsxC.x : - ( dot( gDnx, gDpx ) + dot( gDny, gDpy ) ) / max( dot( gDpx, gDpx ) + dot( gDpy, gDpy ), 1e-12 ) * gsxGlob.y;",
  "  gCvx = max( gCvx, smoothstep( 0.3, 1.0, gCur ) * gsxEdg.w ); gCcv = max( gCcv, smoothstep( 0.25, 0.9, - gCur ) * gsxEdg.w );",
  // a drawn pattern on G10 (gsxTxCl) or Kimber's G10 (1010): the finish's tiled G10 map would lay a second, finer
  // pyramid grid over it, so there the normal starts from the mesh's own
  "  if ( vGsxT.x > 0.02 && ( gsxTxCl > 0.5 || vGsxT.y / vGsxT.x > 1009.5 && vGsxT.y / vGsxT.x < 1010.5 ) ) normal = normalize( mix( normal, nonPerturbedNormal, min( vGsxT.x, 1.0 ) ) );",
  "  if ( gBev > 0.0 ) {",
  "    normal = normalize( normal + gBend );",
  "#ifdef USE_CLEARCOAT",
  "    clearcoatNormal = normalize( clearcoatNormal + gBend );",
  "#endif",
  "    roughnessFactor -= gsxEdg.z * smoothstep( 0.0, 0.5, gBev );",
  "  }",
  "  gsxGlN = nonPerturbedNormal; gsxGlD = gGlD; gsxGlA = gGl;",
  // textured zones: the pattern turns the normal while it is a few pixels across, and settles into a rougher,
  // slightly darker surface when it is too small to draw
  "  if ( vGsxT.x > 0.02 ) {",
  "    float tW = min( vGsxT.x, 1.0 ); vec3 tQ = vGsxT.yzw / vGsxT.x;",
  // (the SD VE frame's groove zone carries its stipple a third stronger, so the mesh keeps the zone's border; here it
  // is taken back to the stipple round it, smoothly across the border's triangles)
  "    if ( tQ.x > 0.5 && tQ.x < 1.5 && tQ.y < 0.0 ) tW *= 1.0 - 0.25 * clamp( - tQ.y / 20.0, 0.0, 1.0 );",
  "    vec3 tDx = dFdx( gP ); vec3 tDy = dFdy( gP ); float tPx = max( length( tDx ), length( tDy ) ) + 1e-6;",
  "    bool tOwn = tQ.x > 999.5; bool tWv = tQ.x > 5.5 && tQ.x < 6.5; bool tSn = tQ.x > 6.5 && tQ.x < 7.5; bool tKn = tQ.x > 7.5 && ! tOwn; float tPit = tOwn ? ( tQ.x > 1011.5 ? 1.35 : tQ.x > 1010.5 ? 1.75 : tQ.x > 1009.5 ? 1.2 : tQ.x > 1008.5 ? 1.4 : ( tQ.x > 1007.5 ? 3.0 : 2.2 ) ) : ( tWv ? 0.62 : ( tKn ? max( 0.05, floor( ( tQ.z - 1000.0 * floor( tQ.z / 1000.0 ) ) * 20.0 + 0.5 ) * 0.05 ) : tQ.z ) ); gsxTxPx = tPx;",
  // (S&W's points, 2 to 3 in a stipple's angle slot, stand on a lattice 2.2 times the pitch slot: they show, and
  // stand, as that pitch; the domes on their floor keep their own. Only where the type is a whole 1, so a triangle
  // that blends a stipple with another texture never grows points)
  "    float tPs = abs( tQ.x - 1.0 ) < 0.01 && tQ.y > 1.5 && tQ.y < 3.5 ? clamp( tQ.y - 2.0, 0.0, 1.0 ) : -1.0; if ( tPs > 0.0 ) tPit *= 1.0 + 1.2 * tPs;",
  "    float tRes = tSn ? smoothstep( 5.0, 11.0, tPit / tPx ) : smoothstep( 1.3, 3.2, ( tQ.x < 0.5 ? 0.33 : 1.0 ) * tPit / tPx );",
  // where two textures meet, the mesh's triangles blend their angles and pitches. The pattern's phase runs with the
  // distance from the part's origin, so a pitch or an angle that changes across a pixel scrambles the pattern pixel by
  // pixel (the SD VE's checkered bands showed a speckled strip along their borders, where the band's angle meets the
  // stipple's pitch and the wall's plane): measured in periods per pixel, the pattern fades to its far look there. A
  // pitch or angle that changes smoothly stays well under the threshold (any faster, the pattern itself would show it)
  "    if ( ! tOwn && tQ.x < 3.5 ) { float tQp = max( tQ.z, 0.05 ); float tQv = length( gP ) * ( ( tQ.x > 0.5 && tQ.x < 1.5 ? 0.0 : fwidth( tQ.y ) ) + fwidth( tQ.z ) / tQp ) / tQp; tRes *= 1.0 - smoothstep( 0.15, 0.5, tQv ); }",
  "    float tDep = tOwn ? ( tQ.x > 1011.5 ? 0.3 : tQ.x > 1010.5 ? 0.5 : tQ.x > 1009.5 ? 0.4 : tQ.x > 1008.5 ? 0.5 : 0.46 ) : tPit * ( tQ.x < 0.5 ? ( abs( tQ.y - 10.0 * floor( tQ.y / 10.0 + 0.25 ) ) > 0.01 ? 0.18 : 0.12 ) : tQ.x < 1.5 ? 0.3 : ( tQ.x < 2.5 ? 0.44 : ( tQ.x < 3.5 ? 0.3 : ( tQ.x < 4.5 ? 0.11 : ( tWv ? 0.5 : ( tSn ? 0.055 : ( tKn ? 0.22 : 0.075 ) ) ) ) ) ) );",
  "    float tH0; float tHx; float tHy; float tOp = 0.0;",
  "    if ( tOwn ) { vec2 tU = tQ.x > 1010.5 ? tQ.yz : tQ.x > 1009.5 ? vec2( length( gP.xy - vec2( 66.5, -2.2 ) ) / 4.6, length( gP.xy - vec2( 74.8, -115.7 ) ) / 4.0 ) : tQ.x > 1008.5 ? vec2( length( gP.xy - vec2( 16.3, -139.4 ) ) / 1.4, length( gP.xy - vec2( -34.4, -122.4 ) ) / 1.25 ) : tQ.yz; float tTy = tQ.x - 1000.0; vec2 tS0 = gsxStud( tU, tTy ); tH0 = tS0.x; tOp = tS0.y; tHx = gsxStud( tU + dFdx( tU ), tTy ).x; tHy = gsxStud( tU + dFdy( tU ), tTy ).x;",
  // (1010 carries how much of its pattern shows in the angle slot: none on the panel's border and round the screw)
  "      if ( tQ.x > 1009.5 && tQ.x < 1010.5 ) { float tMk = clamp( tQ.y, 0.0, 1.0 ); tH0 = 1.0 - tMk * ( 1.0 - tH0 ); tHx = 1.0 - tMk * ( 1.0 - tHx ); tHy = 1.0 - tMk * ( 1.0 - tHy ); tOp = 1.0 - tMk * ( 1.0 - tOp ); } }",
  "    else if ( tWv ) { vec2 tSx = dFdx( tQ.yz ); vec2 tSy = dFdy( tQ.yz ); tH0 = gsxWeave( tQ.yz ); tHx = gsxWeave( tQ.yz + tSx ); tHy = gsxWeave( tQ.yz + tSy ); }",
  "    else if ( tQ.x < 0.5 ) { tH0 = gsxWorm( gP, tQ.z, tQ.y ); tHx = gsxWorm( gP + tDx, tQ.z, tQ.y ); tHy = gsxWorm( gP + tDy, tQ.z, tQ.y ); }",
  "    else if ( tQ.x < 1.5 ) { vec3 tSp = gP; vec3 tSx = tDx; vec3 tSy = tDy;",
  // (2 to 3: the lattice turned off the part's planes, so a flat side cuts through several layers of it and the domes
  // don't line up in rows; the points' floor keeps the domes, faint (the photo's floor is finer than the grip round
  // the panels), fading as they do when too small to draw)
  "      if ( tPs > -0.5 ) { mat3 tSm = mat3( 0.64864, 0.68211, -0.33762, -0.57400, 0.72972, 0.37152, 0.49979, -0.04719, 0.86486 ); tSp = tSm * gP; tSx = tSm * tDx; tSy = tSm * tDy; }",
  "      vec4 tSt = gsxStip( tSp, tQ.z );",
  "      if ( tPs > 0.001 ) { vec4 tPr = gsxPyr( tSp, 2.2 * tQ.z ); vec4 tFl = tSt * ( 0.15 / ( 1.0 + 1.2 * tPs ) ) * smoothstep( 1.3, 3.2, tQ.z / tPx ); if ( tPr.w < tFl.w ) tPr = tFl; tSt = mix( tSt / ( 1.0 + 1.2 * tPs ), tPr, tPs ); }",
  "      tH0 = tSt.w; tHx = tH0 + dot( tSt.xyz, tSx ); tHy = tH0 + dot( tSt.xyz, tSy ); if ( tQ.y > 0.001 && tQ.y < 1.001 ) { tH0 = 1.0 - tH0; tHx = 1.0 - tHx; tHy = 1.0 - tHy; } }",
  // (a laser burns pits, so burnt stipple is the domes turned over: craters with ridges between them)
  "    else { tH0 = gsxTxH( gP, tQ ); tHx = gsxTxH( gP + tDx, tQ ); tHy = gsxTxH( gP + tDy, tQ ); }",
  "    if ( tRes > 0.0 ) {",
  "      float tS = length( gDpx ) / max( length( tDx ), 1e-6 ) * tDep * tRes * tW;",
  "      vec3 tR1 = cross( gDpy, nonPerturbedNormal ); vec3 tR2 = cross( nonPerturbedNormal, gDpx ); float tDet = dot( gDpx, tR1 );",
  "      normal = normalize( abs( tDet ) * normal + sign( tDet ) * ( ( tHx - tH0 ) * tR1 + ( tHy - tH0 ) * tR2 ) * tS );",
  "      float tAo = tOwn ? mix( 1.0, 0.42 + 0.58 * tOp, tRes * tW ) : mix( 1.0, 0.5 + 0.5 * tH0, tRes * tW * ( tWv ? 0.8 : ( tQ.x < 1.5 ? 0.7 : ( tQ.x < 3.5 ? 0.9 : ( tSn ? 0.8 : ( tKn ? 0.75 : 0.35 ) ) ) ) ) );",
  "      diffuseColor.rgb *= tAo; gsxSpecK *= tAo;",
  "    }",
  // S&W SD VE's fine outline on the frame's right side over the trigger, where the stipple's angle slot is -20
  // (real_pistol_sd_frame.js, GSX_SDFR.rt): the stadium's centre line from x 21.4 to 82.4, its ends round about
  // y -17.175 with radius 2.105. S&W's photograph shows the top run a dark line with a faint light one inside it and
  // the bottom run a light line over a dark one: the panel sunk a little inside a steep 0.3 mm wall, its upper run
  // facing down into shadow, its lower run up into the light. Drawn here, not cut (a cut that fine meshes as dashes):
  // the wall as a bump while it is a few pixels across, and the crease at its foot as a dark line by its share of
  // each pixel, darker when the wall is too small to draw
  "    if ( tQ.x > 0.5 && tQ.x < 1.5 && tQ.y < -19.5 && tQ.y > -20.5 && gP.z > 0.0 ) {",
  "      vec2 tGq = gP.xy; float tGd = length( vec2( tGq.x - clamp( tGq.x, 23.505, 80.295 ), tGq.y + 17.175 ) ) - 2.105;",
  "      tGq = gP.xy + tDx.xy; float tGdx = length( vec2( tGq.x - clamp( tGq.x, 23.505, 80.295 ), tGq.y + 17.175 ) ) - 2.105;",
  "      tGq = gP.xy + tDy.xy; float tGdy = length( vec2( tGq.x - clamp( tGq.x, 23.505, 80.295 ), tGq.y + 17.175 ) ) - 2.105;",
  "      float tGf = max( abs( tGdx - tGd ) + abs( tGdy - tGd ), 1e-4 );",
  "      float tGc = clamp( ( min( tGd + 0.5 * tGf, 0.15 ) - max( tGd - 0.5 * tGf, -0.15 ) ) / tGf, 0.0, 1.0 );",
  "      float tGr = smoothstep( 0.8, 2.0, 0.3 / tPx );",
  "      if ( tGr > 0.0 && abs( tGd ) < 0.15 + 2.0 * tGf ) {",
  "        float tG0 = smoothstep( -0.15, 0.15, tGd ); float tGx = smoothstep( -0.15, 0.15, tGdx ); float tGy = smoothstep( -0.15, 0.15, tGdy );",
  "        vec3 tR1 = cross( gDpy, nonPerturbedNormal ); vec3 tR2 = cross( nonPerturbedNormal, gDpx ); float tDet = dot( gDpx, tR1 );",
  "        float tGs = length( gDpx ) / max( length( tDx ), 1e-6 ) * 0.05 * tGr;",
  "        normal = normalize( abs( tDet ) * normal + sign( tDet ) * ( ( tGx - tG0 ) * tR1 + ( tGy - tG0 ) * tR2 ) * tGs );",
  "      }",
  "      float tGk = mix( 0.45, 0.42, tGr ) * tGc; diffuseColor.rgb *= 1.0 - tGk; gsxSpecK *= 1.0 - 1.2 * tGk; roughnessFactor += 0.15 * tGk;",
  "    }",
  // G10's layers (1010; the pitch slot carries the depth below the sheet's face, mm): where the panel is cut down,
  // grey layers show as stripes; the grooves cut through the black top layer into the grey; too fine to draw,
  // the grooves keep their share of grey
  "    if ( tQ.x > 1009.5 && tQ.x < 1010.5 ) {",
  "      float tLd = max( tQ.z, 0.0 ) / 0.36; float tLw = max( abs( dFdx( tLd ) ) + abs( dFdy( tLd ) ), 1e-4 );",
  "      float tLc = mix( 0.5 * smoothstep( 0.25, 1.0, tLd ), ( gsxLay( tLd + 0.5 * tLw ) - gsxLay( tLd - 0.5 * tLw ) ) / tLw, smoothstep( 1.6, 0.7, tLw ) );",
  "      tLc = max( tLc, max( smoothstep( 0.2, 0.42, 1.0 - tH0 ) * tRes, ( 1.0 - tRes ) * 0.25 * clamp( tQ.y, 0.0, 1.0 ) ) );",
  "      diffuseColor.rgb = mix( diffuseColor.rgb, min( diffuseColor.rgb * 2.0 + vec3( 0.27 ), vec3( 1.0 ) ), tLc * tW );",
  "    }",
  "    float tFar = ( 1.0 - tRes ) * tW * ( tOwn ? 0.55 : 1.0 );",
  "    roughnessFactor += ( tQ.x < 1.5 ? 0.14 : 0.1 ) * tFar + ( tQ.x < 1.5 ? 0.05 : 0.0 ) * tW;",
  "    diffuseColor.rgb *= 1.0 - ( tWv ? 0.06 : ( tQ.x < 1.5 ? 0.14 : ( tSn ? 0.1 : 0.2 ) ) ) * tFar; gsxSpecK *= 1.0 - 0.25 * tFar;",
  // stipple burnt into wood (the angle slot, unused by stipple, carries how burnt, 0 to 1): CZ's lasered panels are,
  // on average, nearly as light as the oiled wood round them but far greyer, a speckle of dark burnt pits between
  // lighter tops, and dull: no coat, a rougher, weaker reflection. Too fine to draw, the speckle keeps its average.
  "    if ( tQ.x > 0.5 && tQ.x < 1.5 && tQ.y > 0.001 && tQ.y < 1.001 ) {",
  "      float tBn = tQ.y * tW; float tL = dot( diffuse, vec3( 0.2126, 0.7152, 0.0722 ) );",
  "      float tPm = mix( 0.5, 1.0 - clamp( tH0, 0.0, 1.0 ), tRes );",
  // the burn hides the grain: the burnt colour comes from the finish's average, not the grained colour
  "      diffuseColor.rgb = mix( diffuseColor.rgb, tL * vec3( 1.3, 0.95, 0.78 ) * ( 1.0 - 0.7 * tPm ), tBn * ( 0.82 + 0.18 * tPm ) );",
  "      roughnessFactor += 0.3 * tBn; gsxSpecK *= 1.0 - 0.6 * tBn; gsxCcK *= 1.0 - tBn;",
  "    }",
  "  }",
  // micro grain and the slow waviness of forged parts, fixed to the part
  // (on brushed metal the grain is hairlines along the part's length that tilt the surface across them only)
  "  if ( gsxMic.y > 0.0 ) {",
  "#ifdef USE_ANISOTROPY",
  "    vec3 gPm = vec3( gP.x / 14.0, gP.y, gP.z );",
  "#else",
  "    vec3 gPm = gP;",
  "#endif",
  "    vec3 gJ = gsxNzL( gPm / gsxMic.x ).xyz + gsxNzL( gPm.zxy / ( gsxMic.x * 1.63 ) + vec3( 7.7 ) ).yzx - 1.0;",
  "    vec3 gJv = mat3( viewMatrix ) * gJ;",
  "#ifdef USE_ANISOTROPY",
  // (seen from far the hairlines are finer than a pixel and would only sparkle: they fade to a third there)
  "    { vec3 gAxn = normalize( vGsxAx ); gJv -= gAxn * ( dot( gJv, gAxn ) * 0.85 );",
  "      gJv *= clamp( gsxMic.x * 2.2 / max( length( dFdx( gP ) ) + length( dFdy( gP ) ), 1e-5 ), 0.33, 1.0 ); }",
  "#endif",
  "    normal = normalize( normal + gJv * gsxMic.y );",
  "  }",
  "  if ( gsxMic.w > 0.0 ) {",
  "    vec3 gWv3 = gsxNzS( gP / gsxMic.z + vec3( 1.9 ) ).xyz - 0.5;",
  "    normal = normalize( normal + mat3( viewMatrix ) * gWv3 * gsxMic.w * 2.0 );",
  "  }",
  // placed wear: on convex edges only, where handling would reach, broken up at two scales
  "  float gWear = 0.0;",
  "  if ( gsxWrB.z > 0.0 && gCvx > 0.0 ) {",
  "    float gN1 = gsxNzS( gP / 2.3 + vec3( 17.0 + gLot * 31.0 ) ).a; float gN2 = gsxNzL( gP / 0.35 + vec3( 2.2 ) ).a; float gN3 = gsxNzS( gP / 19.0 + vec3( 40.0 + gLot * 13.0 ) ).b;",
  "    float gT = 0.9 - 0.8 * gsxGlob.x * gsxWrB.z;",
  "    gWear = smoothstep( gT, gT + 0.16, gN3 * 0.6 + gN1 * 0.4 ) * smoothstep( 0.25, 0.75, gCvx + ( gN2 - 0.5 ) * 0.5 );",
  "    if ( gsxWrA.a < 0.0 ) diffuseColor.rgb *= mix( vec3( 1.0 ), gsxWrA.rgb, gWear );",
  "    else { diffuseColor.rgb = mix( diffuseColor.rgb, gsxWrA.rgb, gWear * gsxWrA.a ); metalnessFactor = mix( metalnessFactor, gsxWrB.x, gWear * gsxWrA.a ); }",
  "    roughnessFactor = mix( roughnessFactor, gsxWrB.y, gWear );",
  "  }",
  // dust settles in recesses and a little on upward faces
  "  if ( gsxDst.a > 0.0 ) {",
  "    float gUp = max( 0.0, dot( nonPerturbedNormal, normalize( viewMatrix[ 1 ].xyz ) ) );",
  "    float gDn = gsxNzS( gP / 6.0 + vec3( 23.0 ) ).r;",
  "    float gDust = clamp( ( gCcv * 0.9 + gUp * gUp * 0.25 ) * ( 0.4 + 1.2 * gDn ), 0.0, 1.0 ) * gsxDst.a * ( 0.05 + 1.25 * gsxGlob.x ) * ( 1.0 - gWear );",
  "    diffuseColor.rgb = mix( diffuseColor.rgb, gsxDst.rgb, gDust ); metalnessFactor *= 1.0 - gDust; roughnessFactor = mix( roughnessFactor, 0.9, gDust );",
  "    gsxSpecK *= 1.0 - 0.6 * gDust;",
  "  }",
  "#ifdef GSX_PR_DEBUG",
  "  if ( gsxGlob.z > 0.5 && gsxGlob.z < 1.5 ) { totalEmissiveRadiance = vec3( gBev, gCvx, gCcv ); diffuseColor.rgb = vec3( 0.0 ); gsxSpecK = 0.0; }",
  "  if ( gsxGlob.z > 1.5 && gsxGlob.z < 2.5 ) { totalEmissiveRadiance = normal * 0.5 + 0.5; diffuseColor.rgb = vec3( 0.0 ); gsxSpecK = 0.0; }",
  "  if ( gsxGlob.z > 2.5 && gsxGlob.z < 3.5 ) { totalEmissiveRadiance = vec3( vGsxE.w < 0.5 ? 1.0 : 0.0, abs( vGsxN0.w ), fract( min( abs( vGsxE.x ), min( abs( vGsxE.y ), abs( vGsxE.z ) ) ) ) ); diffuseColor.rgb = vec3( 0.0 ); gsxSpecK = 0.0; }",
  "#endif",
  "#else",
  // the lite tier draws no pattern: a textured zone is a little rougher and darker, a moulded channel a dark line
  "  if ( vGsxT.x > 0.02 ) {",
  "    float tW = min( vGsxT.x, 1.0 ); vec3 tQ = vGsxT.yzw / vGsxT.x;",
  "    if ( tQ.x > 0.5 && tQ.x < 1.5 && tQ.y < 0.0 ) tW *= 1.0 - 0.25 * clamp( - tQ.y / 20.0, 0.0, 1.0 );",
  "    float tK = tQ.x > 1009.5 ? 0.6 : tQ.x > 7.5 ? 2.0 * ( 1.0 - smoothstep( 0.3, 0.8, abs( tQ.y ) ) ) : ( tQ.x > 5.5 ? 0.5 : 1.0 );",
  "    roughnessFactor += 0.1 * tW * min( tK, 1.0 ); diffuseColor.rgb *= 1.0 - 0.16 * tW * tK; gsxSpecK *= 1.0 - 0.2 * tW * tK;",
  "    if ( tQ.x > 0.5 && tQ.x < 1.5 && tQ.y < -19.5 && tQ.y > -20.5 && vGsxP.z > 0.0 ) {",
  "      float tGd = length( vec2( vGsxP.x - clamp( vGsxP.x, 23.505, 80.295 ), vGsxP.y + 17.175 ) ) - 2.105; float tGf = max( abs( dFdx( tGd ) ) + abs( dFdy( tGd ) ), 1e-4 );",
  "      float tGc = clamp( ( min( tGd + 0.5 * tGf, 0.15 ) - max( tGd - 0.5 * tGf, -0.15 ) ) / tGf, 0.0, 1.0 ); diffuseColor.rgb *= 1.0 - 0.45 * tGc; gsxSpecK *= 1.0 - 0.6 * tGc;",
  "    }",
  "    if ( tQ.x > 1009.5 && tQ.x < 1010.5 ) diffuseColor.rgb = mix( diffuseColor.rgb, min( diffuseColor.rgb * 2.0 + vec3( 0.27 ), vec3( 1.0 ) ), tW * max( 0.25 * clamp( tQ.y, 0.0, 1.0 ), 0.5 * smoothstep( 0.06, 0.36, tQ.z ) ) );",
  "  }",
  "#endif",
  "  roughnessFactor = clamp( roughnessFactor, 0.04, 1.0 );",
  "}",
  ""
].join("\n");
// after the material is assembled: a coating's reflectance follows its mottling
var GSX_PR_FAFTER = [
  "material.specularColor *= gsxSpecK; material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );",
  "#ifdef USE_CLEARCOAT", "material.clearcoat *= gsxCcK;", "#endif",
  ""
].join("\n");
// after the lights: what the key's shadow takes away from the studio's reflections and its soft light
var GSX_PR_FOCC = [
  "{",
  "  float gWs = smoothstep( 0.3, 0.85, dot( reflect( - geometryViewDir, geometryNormal ), gsxLd ) );",
  "  float gWd = smoothstep( 0.05, 0.7, dot( geometryNormal, gsxLd ) );",
  "  gsxOccS = 1.0 - 0.94 * gWs * ( 1.0 - gsxTop );",
  "  gsxOccD = 1.0 - 0.8 * gWd * ( 1.0 - gsxTop );",
  "#ifdef GSX_PR_DEBUG",
  "  if ( gsxGlob.z > 3.5 && gsxGlob.z < 4.5 ) { totalEmissiveRadiance = vec3( gsxTop, gsxOccS, gsxOccD ); gsxOccS = 0.0; gsxOccD = 0.0; reflectedLight.directDiffuse = vec3( 0.0 ); }",
  "#endif",
  "}",
  ""
].join("\n");
// an edge too thin for its bevel to be drawn: the average of what the bevel's arc reflects, as one filtered line
var GSX_PR_FGLINT = [
  "#ifndef GSX_PR_LITE",
  "if ( gsxGlA.y > 0.002 ) {",
  "  vec3 gAcc = vec3( 0.0 ); float gSum = 0.0;",
  "  float gRr = max( material.roughness - gsxEdg.z, mix( 0.2, 0.5, min( 1.0, gsxGlA.x / 1.5708 ) ) );",
  "  for ( int gi = 0; gi < 3; gi ++ ) {",
  "    float gt = gsxGlA.x * ( 0.1667 + 0.3333 * float( gi ) );",
  "    vec3 gn = normalize( gsxGlN * cos( gt ) + gsxGlD * sin( gt ) );",
  "    float gnv = max( dot( gn, geometryViewDir ), 0.0 );",
  "    vec3 gF = material.specularColorBlended + ( vec3( material.specularF90 ) - material.specularColorBlended ) * pow( 1.0 - gnv, 5.0 );",
  "    gAcc += gnv * gF * getIBLRadiance( geometryViewDir, gn, gRr ); gSum += gnv;",
  "  }",
  "  reflectedLight.indirectSpecular += gsxGlA.y * gsxOccS * gAcc / max( gSum, 1e-3 );",
  "}",
  "#endif",
  ""
].join("\n");
// Brushed metal: fine grooves run along the part (the direction gsxGrain gives), so the surface scatters light
// across them and hardly along them. Its reflection of the studio is the mirror image smeared across the grooves:
// the average over normals tilted that way, weighted like the groove slopes. (three.js bends the normal once
// instead, which keeps a panel's edge hard and, on a dome, makes a hard-edged streak.) `bitangent` is the
// across-groove direction here. The lite tier keeps the single bent normal.
var GSX_PR_FANISO = [
  "#ifdef GSX_PR_LITE",
  "vec3 bentNormal = cross( bitangent, viewDir ); bentNormal = normalize( cross( bentNormal, bitangent ) );",
  "bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );",
  "return getIBLRadiance( viewDir, bentNormal, roughness );",
  "#else",
  "vec3 gAc = bitangent - normal * dot( bitangent, normal ); gAc *= inversesqrt( max( dot( gAc, gAc ), 1e-8 ) );",
  "float gSp = atan( mix( roughness * roughness, 1.0, anisotropy * anisotropy ) ) * 1.5;",
  "float gRl = max( roughness, 0.53 * gSp );",
  "vec3 gAcc = vec3( 0.0 ); float gSum = 0.0;",
  "for ( int gi = 0; gi < 9; gi ++ ) {",
  "  float gs = float( gi ) * 0.25 - 1.0; float gth = gs * gSp;",
  "  vec3 gm = normal * cos( gth ) + gAc * sin( gth );",
  "  float gw = exp( - 2.25 * gs * gs ) * max( dot( gm, viewDir ), 0.0 );",
  "  gAcc += gw * getIBLRadiance( viewDir, gm, gRl ); gSum += gw;",
  "}",
  "if ( gSum > 1e-4 ) return gAcc / gSum;",
  "return getIBLRadiance( viewDir, normal, roughness );",
  "#endif",
  ""
].join("\n");
var gsxPrChunks = null;
function gsxPrPatch() {
  if (gsxPrChunks) return gsxPrChunks;
  var C = pt.ShaderChunk, bad = [];
  var sw = function (src, a, b, tag) { if (src.indexOf(a) < 0) { bad.push(tag); return src; } return src.split(a).join(b); };
  var env = sw(C.envmap_physical_pars_fragment,
    "reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );",
    "reflectVec = gsxPrPar( transformDirectionByInverseViewMatrix( reflectVec, viewMatrix ) );", "env");
  var an = /vec3 bentNormal = cross\( bitangent, viewDir \);\s*bentNormal = normalize\( cross\( bentNormal, bitangent \) \);\s*bentNormal = normalize\( mix\( bentNormal, normal, pow2\( pow2\( 1\.0 - anisotropy \* \( 1\.0 - roughness \) \) \) \) \);\s*return getIBLRadiance\( viewDir, bentNormal, roughness \);/;
  if (an.test(env)) env = env.replace(an, GSX_PR_FANISO); else bad.push("fan");
  var call = "( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;";
  var begin = sw(C.lights_fragment_begin, "directLight.color *= " + call,
    "gsxS = " + call + " gsxTop = min( gsxTop, gsxS ); gsxLd = directLight.direction; directLight.color *= gsxS;", "shadow");
  // the light at the key only shades and shadows: its highlight is the panel itself, seen in the reflections
  var di = begin.indexOf("#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )"), re = "RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );";
  var ri = di < 0 ? -1 : begin.indexOf(re, di);
  if (ri < 0) bad.push("direct");
  else begin = begin.slice(0, ri) + "vec3 gsxSp0 = reflectedLight.directSpecular;\n#ifdef USE_CLEARCOAT\nvec3 gsxSp1 = clearcoatSpecularDirect;\n#endif\n" + re + "\nreflectedLight.directSpecular = gsxSp0;\n#ifdef USE_CLEARCOAT\nclearcoatSpecularDirect = gsxSp1;\n#endif\n" + begin.slice(ri + re.length);
  var maps = sw(C.lights_fragment_maps, "iblIrradiance += getIBLIrradiance( geometryNormal );", "iblIrradiance += getIBLIrradiance( geometryNormal ) * gsxOccD;", "irr");
  maps = sw(maps, "radiance += iblRadiance;", "radiance += iblRadiance * gsxOccS;\n" + GSX_PR_FGLINT, "rad");
  maps = sw(maps, "clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );", "clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness ) * gsxOccS;", "ccrad");
  var sh = C.shadowmap_pars_fragment, s0 = sh.indexOf("shadow = ("), s1 = s0 < 0 ? -1 : sh.indexOf(") * 0.2;", s0);
  if (s1 < 0 || sh.slice(s0, s1).indexOf("vogelDiskSample( 4, 5, phi )") < 0) bad.push("pcf");
  else sh = sh.slice(0, s0) + "shadow = 0.0; for ( int gi = 0; gi < GSX_SH_N; gi ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( gi, GSX_SH_N, phi ) * radius, shadowCoord.z ) ); shadow /= float( GSX_SH_N );" + sh.slice(s1 + 8);
  var phys = sw(C.lights_physical_fragment,
    "material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;\n\tmaterial.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;",
    "vec3 gsxGt = gsxGrain( normal ); vec3 gsxGb = cross( normal, gsxGt );\n\tmaterial.anisotropyT = gsxGt * anisotropyV.x + gsxGb * anisotropyV.y;\n\tmaterial.anisotropyB = gsxGb * anisotropyV.x - gsxGt * anisotropyV.y;", "aniso");
  if (bad.length) gsxRErr("gsxPrPatch", new Error("shader anchors missing: " + bad.join(",")));
  gsxPrChunks = { env: env, begin: begin + "\n" + GSX_PR_FOCC, maps: maps, shadow: sh, phys: phys, bad: bad };
  return gsxPrChunks;
}
function gsxPrCompile(shader) {
  var U = gsxPrU.get(this);
  if (!U) return;
  var G = gsxPrGlobals(), ch = gsxPrPatch();
  var vs = shader.vertexShader, fs = shader.fragmentShader;
  if (vs.indexOf("#include <begin_vertex>") < 0 || fs.indexOf("#include <lights_physical_fragment>") < 0 || fs.indexOf("#include <common>") < 0) return;
  for (var k in G) shader.uniforms[k] = G[k];
  for (var k2 in U) shader.uniforms[k2] = U[k2];
  var wd = (U.gsxWdA ? "#define GSX_PR_WOOD\n" : "") + (U.gsxSpl ? "#define GSX_PR_SPLAT\n" : "");
  shader.vertexShader = vs.replace("void main() {", wd + GSX_PR_VPARS + "void main() {").replace("#include <begin_vertex>", GSX_PR_VMAIN);
  fs = fs.replace("#include <common>", "#include <common>\n" + wd + (gsxPrLite ? "#define GSX_PR_LITE\n" : "") + (GSX_PR.debug ? "#define GSX_PR_DEBUG\n" : "") + GSX_PR_FPARS);
  fs = fs.replace("#include <lights_physical_fragment>", GSX_PR_FBODY + ch.phys + "\n" + GSX_PR_FAFTER);
  fs = fs.replace("#include <envmap_physical_pars_fragment>", ch.env);
  fs = fs.replace("#include <lights_fragment_begin>", ch.begin);
  fs = fs.replace("#include <lights_fragment_maps>", ch.maps);
  fs = fs.replace("#include <shadowmap_pars_fragment>", ch.shadow);
  // drawn straight to the screen (no lens pass): the grade curve is applied here instead
  fs = fs.replace("#include <colorspace_fragment>", "#include <colorspace_fragment>\n#ifdef TONE_MAPPING\n{ vec3 gQ = clamp( gl_FragColor.rgb, 0.0, 1.0 ); gl_FragColor.rgb = vec3( gsxG1( gQ.r ), gsxG1( gQ.g ), gsxG1( gQ.b ) ); }\n#endif");
  shader.fragmentShader = fs;
}
function gsxPrKey() { return "gsxPr25" + (gsxPrLite ? "L" : "F") + (GSX_PR.debug ? "D" : ""); }
function gsxPrKeyW() { return gsxPrKey() + "W"; }
function gsxPrKeyS() { return gsxPrKey() + "S"; }
function gsxPrV4(a) { return { value: new pt.Vector4(a[0], a[1], a[2], a[3]) }; }
// Lens coatings (2026-12-21). Scope objectives keep the green reflection that turns blue toward the rim (230 nm
// film); a red-dot window's dichroic coating reflects amber from the front. Both are the "glass" material, so a
// window says which it is by a gsxAmb vertex value of GSX_PR_AMBF (anything else, a missing attribute's 0 too,
// reads as scope glass) and the shader thins the film to 110 nm there (the director's round-0 lens table). A weapon
// light's window and optic are clear, uncoated: GSX_PR_CLRF turns the film off, so they reflect the studio untinted.
// GSX_PR_DEEPF (12-21, the EOTech G33): the scope's green, about a third as bright (film index 1.5, 276 nm keeps the
// hue), as EOTech's photo from behind shows the eyepiece: dark teal, the light that comes back from inside small.
// Glass seen exactly edge-on is dropped: such a face is a sliver under a pixel wide, and the rasteriser's depth
// for a sliver can land millimetres off, so a lens's edge 5 mm inside a housing drew dotted lines through the
// housing's side in exact side views. Nothing is lost: a pane at under 1.2 degrees shows no surface.
var GSX_PR_AMBF = 7, GSX_PR_AMBT = 110, GSX_PR_CLRF = 9, GSX_PR_DEEPF = 11, GSX_PR_GRAZE = 0.02;
function gsxPrGlassCompile(shader) {
  shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nattribute float gsxAmb;\nvarying float vGsxAmb;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGsxAmb = abs(gsxAmb - " + GSX_PR_AMBF.toFixed(1) + ") < 0.5 ? 1.0 : (abs(gsxAmb - " + GSX_PR_CLRF.toFixed(1) + ") < 0.5 ? 2.0 : (abs(gsxAmb - " + GSX_PR_DEEPF.toFixed(1) + ") < 0.5 ? 3.0 : 0.0));");
  var ch = pt.ShaderChunk.lights_physical_fragment, line = "material.iridescenceThickness = iridescenceThicknessMaximum;";
  if (ch.indexOf(line) < 0) return;
  shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vGsxAmb;")
    .replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\nif (!isOrthographic && abs(dot(normalize(vNormal), normalize(vViewPosition))) < " + GSX_PR_GRAZE.toFixed(3) + ") discard;")
    .replace("#include <lights_physical_fragment>", ch.replace(line, "material.iridescenceThickness = mix(iridescenceThicknessMaximum, " + GSX_PR_AMBT.toFixed(1) + ", min(vGsxAmb, 1.0));\nif (vGsxAmb > 1.5 && vGsxAmb < 2.5) material.iridescence = 0.0;\nif (vGsxAmb > 2.5) { material.iridescenceIOR = 1.5; material.iridescenceThickness = 276.0; }"));
}
function gsxPrGlassKey() { return "gsxGlassA"; }
// attach the layer to a freshly made material
function gsxPrMat(m, key, id, look) {
  try {
    if (key === "glass" && m && m.isMeshPhysicalMaterial) {
      gsxPrU.set(m, {});   // hover and selected copies keep the patch (gsxPrClone)
      m.onBeforeCompile = gsxPrGlassCompile; m.customProgramCacheKey = gsxPrGlassKey;
      return m;
    }
    var fam = look && look.gsxFam;
    if (!fam || !GSX_PR_FAM[fam] || !m || !m.isMeshPhysicalMaterial) return m;
    var F = GSX_PR_FAM[fam], L = F.lay;
    if (F.ior) m.ior = F.ior;
    gsxPrU.set(m, {
      gsxMot: gsxPrV4(L.mot), gsxLotA: gsxPrV4(L.lot), gsxMic: gsxPrV4([L.mic[0] || 1, L.mic[1], L.mic[2] || 1, L.mic[3]]),
      gsxEdg: gsxPrV4(L.edg), gsxWrA: gsxPrV4(L.wrA), gsxWrB: gsxPrV4(L.wrB),
      gsxDst: gsxPrV4([0.26, 0.24, 0.19, 0.07 * L.dst]),
      gsxTxCl: { value: look.gsxTxCl ? 1 : 0 }
    });
    m.onBeforeCompile = gsxPrCompile;
    m.customProgramCacheKey = gsxPrKey;
    if (fam === "wood") {
      var W = GSX_PR_WOOD[look.gsxWood] || GSX_PR_WOOD.walnut, U = gsxPrU.get(m);
      U.gsxWdA = gsxPrV4(W.A); U.gsxWdB = gsxPrV4(W.B); U.gsxWdC = gsxPrV4(W.C); U.gsxWdD = gsxPrV4(W.D); U.gsxWdE = gsxPrV4(W.E); U.gsxWdF = gsxPrV4(W.F); U.gsxWdL = { value: W.lite || 1 };
      m.customProgramCacheKey = gsxPrKeyW;
    }
    // the splatter web: x = the veins' lightness (linear), y = how strongly they cover, z = the noise cell (mm)
    // the speckle (Bergara's brown HMR stock, 2026-12-28): w = 1 draws dark spots instead of the web; x = the spots'
    // lightness, y = how strongly they cover, z = the spot cell (mm)
    if (fam === "splatter") { gsxPrU.get(m).gsxSpl = gsxPrV4(/:speckle$/.test(id || "") ? [0.06, 1.0, 2.0, 1] : [0.56, 0.92, 2.4, 0]); m.customProgramCacheKey = gsxPrKeyS; }
  } catch (e) { gsxRErr("gsxPrMat", e); }
  return m;
}
// clones (hover, selected, dimmed) keep the layer of the material they were cloned from
function gsxPrClone(n, t) {
  try {
    var U = gsxPrU.get(t);
    if (U) { gsxPrU.set(n, U); n.onBeforeCompile = t.onBeforeCompile; n.customProgramCacheKey = t.customProgramCacheKey; }
  } catch (e) { gsxRErr("gsxPrClone", e); }
  return n;
}
// the lite tier keeps the lot offsets and the clouds and drops the rest of the layer
function gsxPrDetail(full) {
  try {
    var lite = !full;
    if (lite === gsxPrLite) return;
    gsxPrLite = lite;
    for (var m of use.values()) if (gsxPrU.has(m)) m.needsUpdate = true;
    for (var n of dse.values()) if (gsxPrU.has(n)) n.needsUpdate = true;
    if (!lite) gsxPrKick();
  } catch (e) { gsxRErr("gsxPrDetail", e); }
}
// ---------------------------------------------------------------------------------------------
// Wood species (the finishes the app offers). c = the finish's colour (the swatch); A..F as in GSX_PR_WOODF.
// Walnut: chocolate brown, rings a few mm apart with a darker latewood, dark streaks, open pores. Rosewood:
// finer, redder, near-black streaks. Stained birch: even rings, the latewood taking more stain so the lines show. Laminates: dyed birch veneers 1.6 mm thick,
// brown with darker plies here and there, or grey with charcoal plies, a dark glue line between every two.
var GSX_PR_WOOD = {
  walnut:     { c: "#3d2616", cc: [0.55, 0.13], lite: 1.45, A: [2.8, 0.55, 0.24, 0.8], B: [0.62, 0.52, 0.44, 0.1], C: [0.4, 0.32, 0.27, 0.07], D: [0, 0, 0, 0.42], E: [1, 1, 1, 0], F: [1, 1, 1, 0.3] },
  darkwalnut: { c: "#2a190e", cc: [0.55, 0.13], lite: 1.45, A: [2.6, 0.5, 0.24, 0.8], B: [0.62, 0.54, 0.48, 0.06], C: [0.42, 0.36, 0.32, 0.06], D: [0, 0, 0, 0.4], E: [1, 1, 1, 0], F: [1, 1, 1, 0.3] },
  rosewood:   { c: "#38160b", cc: [0.6, 0.12], lite: 1.45, A: [1.6, 0.6, 0.26, 0.85], B: [0.56, 0.42, 0.38, 0.07], C: [0.3, 0.24, 0.23, 0.05], D: [0, 0, 0, 0.36], E: [1, 1, 1, 0], F: [1, 1, 1, 0.3] },
  birch:      { c: "#5e361a", cc: [0.45, 0.16], lite: 1.25, A: [2.4, 0.62, 0.34, 0.5], B: [0.6, 0.5, 0.42, 0.05], C: [0.58, 0.47, 0.4, 0.025], D: [0, 0, 0, 0.44], E: [1, 1, 1, 0], F: [1, 1, 1, 0.3] },
  // Serbian red: the Zastava M70's beech under a red-brown stain and lacquer: fine, faint rings, the dye a little
  // darker in the latewood, glossier than oiled walnut
  // Turkish walnut, oil finished (CZ 457 Varmint MTR: CZ's page and Shooting Times): European walnut, lighter and
  // warmer than American walnut, honey brown with dark streaks; an oiled satin, not a glossy coat
  turkwalnut: { c: "#7a4318", cc: [0.2, 0.32], lite: 1.45, A: [3.4, 0.5, 0.4, 0.85], B: [0.64, 0.52, 0.42, 0.1], C: [0.36, 0.26, 0.2, 0.06], D: [0, 0, 0, 0.48], E: [1, 1, 1, 0], F: [1, 1, 1, 0.3] },
  serbred:    { c: "#4e2212", cc: [0.6, 0.12], lite: 1.45, A: [2.4, 0.45, 0.2, 0.3], B: [0.66, 0.5, 0.42, 0.05], C: [0.62, 0.48, 0.42, 0.02], D: [0, 0, 0, 0.42], E: [1, 1, 1, 0], F: [1, 1, 1, 0.3] },
  laminate:   { c: "#4c2c16", cc: [0.55, 0.13], lite: 1.05, A: [2.2, 0.32, 0.08, 0.18], B: [0.76, 0.68, 0.6, 0.03], C: [0.78, 0.7, 0.62, 0.01], D: [1.59, 0.08, 0.12, 0.38], E: [0.58, 0.46, 0.38, 0.12], F: [0.7, 0.62, 0.56, 0.25] },
  greylam:    { c: "#4a4947", cc: [0.55, 0.13], lite: 1.05, A: [2.2, 0.3, 0.08, 0.14], B: [0.82, 0.82, 0.82, 0.03], C: [0.85, 0.85, 0.85, 0.01], D: [1.59, 0.08, 0.22, 0.38], E: [0.45, 0.45, 0.45, 0.35], F: [0.4, 0.4, 0.41, 0.25] }
};
function gsxPrWoodSp(key, id, look) {
  var fin = id.indexOf(":") > 0 ? id.slice(id.indexOf(":") + 1) : "";
  if (GSX_PR_WOOD[fin]) return fin;
  if (look && look.albedo === "birch") return "birch";
  if (look && look.albedo === "laminate") return "laminate";
  return "walnut";
}
// the materials a part can be drawn in when its user picks a wood finish (the plain "wood" key is always wood)
var GSX_PR_WOODK = { furniture: 1, furnitureCheck: 1, grips: 1, wood: 1 };
// The blank a wooden part was cut from: its grain runs along the part's longest direction (found from the spread
// of its vertices), tilted a degree or few as real grain runs out; the pith lies 3 to 20 cm outside the part,
// mostly below or above it and to one side, so the side faces show rift grain: lines along the stock that sweep
// into arches where the surface turns. Each part draws its own blank from its seed.
function gsxPrWoodGeo(geo, lot) {
  var P = geo.attributes.position;
  if (!P || P.isInterleavedBufferAttribute || P.itemSize !== 3 || !P.count) return;
  var A = P.array, n = P.count, st = Math.max(1, Math.floor(n / 6000)), k = 0, i, x, y, z, cx = 0, cy = 0, cz = 0;
  for (i = 0; i < n; i += st) { cx += A[i * 3]; cy += A[i * 3 + 1]; cz += A[i * 3 + 2]; k++; }
  cx /= k; cy /= k; cz /= k;
  var xx = 0, xy = 0, xz = 0, yy = 0, yz = 0, zz = 0;
  for (i = 0; i < n; i += st) { x = A[i * 3] - cx; y = A[i * 3 + 1] - cy; z = A[i * 3 + 2] - cz; xx += x * x; xy += x * y; xz += x * z; yy += y * y; yz += y * z; zz += z * z; }
  var ax = 1, ay = 0.05, az = 0.02, l, it;
  for (it = 0; it < 40; it++) {
    var nx = xx * ax + xy * ay + xz * az, ny = xy * ax + yy * ay + yz * az, nz = xz * ax + yz * ay + zz * az;
    l = Math.hypot(nx, ny, nz); if (!(l > 1e-12)) { ax = 1; ay = 0; az = 0; break; }
    ax = nx / l; ay = ny / l; az = nz / l;
  }
  if (ax < -0.2 || (Math.abs(ax) <= 0.2 && ay < 0)) { ax = -ax; ay = -ay; az = -az; }
  // across the gun (z laid square to the grain), and the third direction
  var bx = -az * ax, by = -az * ay, bz = 1 - az * az; l = Math.hypot(bx, by, bz);
  if (l < 0.1) { bx = -ay * ax; by = 1 - ay * ay; bz = -ay * az; l = Math.hypot(bx, by, bz); }
  bx /= l; by /= l; bz /= l;
  var Cx = ay * bz - az * by, Cy = az * bx - ax * bz, Cz = ax * by - ay * bx;
  var rm = 0;
  for (i = 0; i < n; i += st) {
    x = A[i * 3] - cx; y = A[i * 3 + 1] - cy; z = A[i * 3 + 2] - cz;
    var d = x * ax + y * ay + z * az; x -= d * ax; y -= d * ay; z -= d * az;
    var r2 = x * x + y * y + z * z; if (r2 > rm) rm = r2;
  }
  rm = Math.sqrt(rm);
  var sd = (Math.floor(lot * 4294967296) ^ 0x5bd1e995) >>> 0;
  var rnd = function () { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  rnd(); rnd();
  var ph = (0.15 + 1.0 * rnd()) * (rnd() < 0.5 ? -1 : 1), sg = rnd() < 0.5 ? -1 : 1;
  var dx = sg * (Math.cos(ph) * Cx + Math.sin(ph) * bx), dy = sg * (Math.cos(ph) * Cy + Math.sin(ph) * by), dz = sg * (Math.cos(ph) * Cz + Math.sin(ph) * bz);
  var R = rm + 30 + 170 * rnd(), tau = 0.01 + 0.05 * rnd(), psi = 6.2832 * rnd();
  var tx = ax + tau * (Math.cos(psi) * bx + Math.sin(psi) * Cx), ty = ay + tau * (Math.cos(psi) * by + Math.sin(psi) * Cy), tz = az + tau * (Math.cos(psi) * bz + Math.sin(psi) * Cz);
  l = Math.hypot(tx, ty, tz); tx /= l; ty /= l; tz /= l;
  geo.setAttribute("gsxWa", new pt.InstancedBufferAttribute(new Float32Array([tx, ty, tz, 0.8 + 0.45 * rnd()]), 4));
  geo.setAttribute("gsxWo", new pt.InstancedBufferAttribute(new Float32Array([cx + R * dx, cy + R * dy, cz + R * dz, Math.floor(40 * rnd())]), 4));
  geo.userData.gsxWood = { axis: [ax, ay, az], c: [cx, cy, cz], rm: rm, R: R };
}
// every geometry carries its part's lot seed; the per-triangle edge data is added by part 4
function gsxPrHash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
function gsxPrGeo(geo, partKey, matKey) {
  try {
    // which part and material drew this geometry (the aim view hides a folded rear sight and an optic's studio glow)
    if (geo && geo.userData) { geo.userData.gsxPart = partKey; geo.userData.gsxMat = matKey; }
    if (!geo || !geo.attributes || geo.attributes.gsxE || !geo.attributes.position) return geo;
    var lot = gsxPrHash(String(partKey) + "/" + String(matKey));
    geo.userData.gsxLot = lot;
    geo.setAttribute("gsxE", new pt.InstancedBufferAttribute(new Float32Array([1e3, 1e3, 1e3, 0.5 + 0.49 * lot]), 4));
    if (GSX_PR_WOODK[matKey]) { try { gsxPrWoodGeo(geo, lot); } catch (e2) { gsxRErr("gsxPrWoodGeo", e2); } }
    gsxPrQueue(geo);
  } catch (e) { gsxRErr("gsxPrGeo", e); }
  return geo;
}
try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxPr = { PR: GSX_PR, RIG: GSX_PR_RIG, FAM: GSX_PR_FAM, G: GSX_PR_G, fit: gsxPrFit, T: function () { return pt; }, mats: function () { return use; }, U: gsxPrU }; } catch (e) {}

// ---------------------------------------------------------------------------------------------
// Part 4: edge data. The kit's meshes are flat triangles with hard creases; a real part has no knife edges.
// For every triangle this finds the sharp edges it owns or touches at a corner (up to three), and stores the
// distance to each (mm, exact under interpolation), the normal of the face on the other side and whether
// the edge is convex or concave. The shader rounds the edge off inside the bevel width, so every edge
// catches a line of light the way a broken edge does. Smooth meshes (the sculpted ones) need none of this.
var gsxPrQ = [], gsxPrBusy = false, gsxPrEdgeStats = { geos: 0, tris: 0, sharp: 0, open: 0, ms: 0, queued: 0 };
function gsxPrQueue(geo) {
  if (geo.index || !geo.attributes.normal || geo.userData.gsxEdged) return;
  geo.userData.gsxEdged = 1;
  gsxPrEdgeStats.queued++;
  gsxPrQ.push(typeof WeakRef !== "undefined" ? new WeakRef(geo) : { deref: function () { return geo; } });
  gsxPrKick();
}
function gsxPrKick() {
  if (gsxPrBusy || !gsxPrQ.length || gsxPrLite) return;
  gsxPrBusy = true;
  setTimeout(function () {
    gsxPrBusy = false;
    var t0 = performance.now(), did = false;
    while (gsxPrQ.length && !gsxPrLite && performance.now() - t0 < 14) {
      var g = gsxPrQ.shift().deref();
      if (!g || !g.attributes || !g.attributes.position) continue;
      try { if (gsxPrEdges(g)) did = true; } catch (e) { gsxRErr("gsxPrEdges", e); }
    }
    if (did) { try { lu(); } catch (e) {} }
    gsxPrKick();
  }, 30);
}
function gsxPrEdges(geo) {
  var pos = geo.attributes.position, nor = geo.attributes.normal;
  if (!pos || !nor || geo.index || pos.isInterleavedBufferAttribute || nor.isInterleavedBufferAttribute) return false;
  var P = pos.array, NV = nor.array, nv = pos.count, nt = (nv / 3) | 0;
  if (nt < 1 || nt > 600000 || NV.length < nv * 3) return false;
  var t0 = performance.now(), i, j, t, e, h, m, x, y, z, key, id;
  var minx = Infinity, miny = Infinity, minz = Infinity, maxx = -Infinity, maxy = -Infinity, maxz = -Infinity;
  for (i = 0; i < nv; i++) {
    x = P[i * 3]; y = P[i * 3 + 1]; z = P[i * 3 + 2];
    if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y; if (z < minz) minz = z; if (z > maxz) maxz = z;
  }
  var ext = Math.max(maxx - minx, maxy - miny, maxz - minz, 1e-6), inv = 1 / Math.max(0.01, ext / 120000), K = 131072;
  // weld: corners at the same place share a position id
  var pid = new Int32Array(nv), map = new Map(), np = 0;
  for (i = 0; i < nv; i++) {
    key = (Math.round((P[i * 3] - minx) * inv) * K + Math.round((P[i * 3 + 1] - miny) * inv)) * K + Math.round((P[i * 3 + 2] - minz) * inv);
    id = map.get(key);
    if (id === undefined) { id = np++; map.set(key, id); }
    pid[i] = id;
  }
  map = null;
  var fn = new Float32Array(nt * 3), ok = new Uint8Array(nt), a, l;
  for (t = 0; t < nt; t++) {
    a = t * 9;
    var e1x = P[a + 3] - P[a], e1y = P[a + 4] - P[a + 1], e1z = P[a + 5] - P[a + 2], e2x = P[a + 6] - P[a], e2y = P[a + 7] - P[a + 1], e2z = P[a + 8] - P[a + 2];
    x = e1y * e2z - e1z * e2y; y = e1z * e2x - e1x * e2z; z = e1x * e2y - e1y * e2x;
    l = Math.sqrt(x * x + y * y + z * z);
    if (l > 1e-9) { fn[t * 3] = x / l; fn[t * 3 + 1] = y / l; fn[t * 3 + 2] = z / l; ok[t] = 1; }
  }
  // pair the half-edges; half-edge h runs from corner h to the next corner of its triangle
  var nh = nt * 3, mate = new Int32Array(nh).fill(-1), emap = new Map(), o, pa, pb, open = 0;
  for (h = 0; h < nh; h++) {
    t = (h / 3) | 0; e = h - t * 3;
    if (!ok[t]) continue;
    pa = pid[h]; pb = pid[t * 3 + (e + 1) % 3];
    if (pa === pb) continue;
    key = pa < pb ? pa * np + pb : pb * np + pa;
    o = emap.get(key);
    if (o === undefined) emap.set(key, h); else if (o >= 0) { mate[h] = o; mate[o] = h; emap.set(key, -1); }
  }
  emap = null;
  // sharp = the two faces meet at an angle and are shaded apart; convex if the other face falls away
  var sharp = new Int8Array(nh), ns = 0, t2, cnt = new Int32Array(np + 1), v0, v1, w0, w1, wo, df, d0, d1, s;
  for (h = 0; h < nh; h++) {
    m = mate[h];
    if (m < 0) { open++; continue; }
    if (m < h) continue;
    t = (h / 3) | 0; t2 = (m / 3) | 0;
    df = fn[t * 3] * fn[t2 * 3] + fn[t * 3 + 1] * fn[t2 * 3 + 1] + fn[t * 3 + 2] * fn[t2 * 3 + 2];
    if (df > 0.9) continue;
    e = h - t * 3; v0 = h; v1 = t * 3 + (e + 1) % 3; w0 = -1; w1 = -1; wo = -1;
    for (j = t2 * 3; j < t2 * 3 + 3; j++) { if (pid[j] === pid[v0]) w0 = j; else if (pid[j] === pid[v1]) w1 = j; else wo = j; }
    if (w0 < 0 || w1 < 0 || wo < 0) continue;
    d0 = NV[v0 * 3] * NV[w0 * 3] + NV[v0 * 3 + 1] * NV[w0 * 3 + 1] + NV[v0 * 3 + 2] * NV[w0 * 3 + 2];
    d1 = NV[v1 * 3] * NV[w1 * 3] + NV[v1 * 3 + 1] * NV[w1 * 3 + 1] + NV[v1 * 3 + 2] * NV[w1 * 3 + 2];
    if (d0 + d1 > 1.94) continue;
    s = fn[t * 3] * (P[wo * 3] - P[v0 * 3]) + fn[t * 3 + 1] * (P[wo * 3 + 1] - P[v0 * 3 + 1]) + fn[t * 3 + 2] * (P[wo * 3 + 2] - P[v0 * 3 + 2]);
    if (Math.abs(s) < 1e-6 * ext) continue;
    // room for the round: how far each face reaches back from the edge
    var eo = t * 3 + (e + 2) % 3, rx = P[v1 * 3] - P[v0 * 3], ry = P[v1 * 3 + 1] - P[v0 * 3 + 1], rz = P[v1 * 3 + 2] - P[v0 * 3 + 2], rl = Math.sqrt(rx * rx + ry * ry + rz * rz) || 1;
    rx /= rl; ry /= rl; rz /= rl;
    var ax = P[eo * 3] - P[v0 * 3], ay = P[eo * 3 + 1] - P[v0 * 3 + 1], az = P[eo * 3 + 2] - P[v0 * 3 + 2], at = ax * rx + ay * ry + az * rz;
    var bx = P[wo * 3] - P[v0 * 3], by = P[wo * 3 + 1] - P[v0 * 3 + 1], bz = P[wo * 3 + 2] - P[v0 * 3 + 2], bt = bx * rx + by * ry + bz * rz;
    ax -= at * rx; ay -= at * ry; az -= at * rz; bx -= bt * rx; by -= bt * ry; bz -= bt * rz;
    var room = Math.min(Math.sqrt(ax * ax + ay * ay + az * az), Math.sqrt(bx * bx + by * by + bz * bz));
    room = Math.max(1, Math.min(127, Math.round(room * 10)));
    sharp[h] = sharp[m] = s < 0 ? room : -room; ns++;
    cnt[pid[v0]] += 2; cnt[pid[v1]] += 2;
  }
  // A sharp edge is no edge at all where the same flat face carries on beyond it: two pieces of one part that
  // butt together (a slide built in two lengths, a boss flush with a plate). Left alone, those draw a bevel
  // line across a flat face. Faces are filed by their plane; an edge is dropped when, just beyond it, three
  // points along it all land on another triangle of the same plane.
  if (ns) {
    var planes = new Map(), pkey = function (q) {
      var c0 = fn[q * 3] * P[q * 9] + fn[q * 3 + 1] * P[q * 9 + 1] + fn[q * 3 + 2] * P[q * 9 + 2];
      return (((Math.round(fn[q * 3] * 400) + 400) * 801 + Math.round(fn[q * 3 + 1] * 400) + 400) * 801 + Math.round(fn[q * 3 + 2] * 400) + 400) * 4000000 + Math.round(c0 * 10) + 2000000;
    };
    for (t = 0; t < nt; t++) { if (!ok[t]) continue; key = pkey(t); o = planes.get(key); if (o === undefined) planes.set(key, [t]); else o.push(t); }
    var cont = function (hh) {
      var q = (hh / 3) | 0, ee = hh - q * 3, c0 = hh, c1 = q * 3 + (ee + 1) % 3, c2 = q * 3 + (ee + 2) % 3, list = planes.get(pkey(q));
      if (!list || list.length < 2) return false;
      var nx = fn[q * 3], ny = fn[q * 3 + 1], nz = fn[q * 3 + 2];
      var dx = P[c1 * 3] - P[c0 * 3], dy = P[c1 * 3 + 1] - P[c0 * 3 + 1], dz = P[c1 * 3 + 2] - P[c0 * 3 + 2], dl = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (dl < 1e-6) return false;
      // across the edge, in the face's plane, away from the face
      var ox = (ny * dz - nz * dy) / dl, oy = (nz * dx - nx * dz) / dl, oz = (nx * dy - ny * dx) / dl;
      if (ox * (P[c2 * 3] - P[c0 * 3]) + oy * (P[c2 * 3 + 1] - P[c0 * 3 + 1]) + oz * (P[c2 * 3 + 2] - P[c0 * 3 + 2]) > 0) { ox = -ox; oy = -oy; oz = -oz; }
      for (var si = 0; si < 3; si++) {
        var f0 = 0.15 + 0.35 * si, qx = P[c0 * 3] + dx * f0 + ox * 0.2, qy = P[c0 * 3 + 1] + dy * f0 + oy * 0.2, qz = P[c0 * 3 + 2] + dz * f0 + oz * 0.2, hit = false;
        for (var li = 0; li < list.length && !hit; li++) {
          var r = list[li];
          if (r === q) continue;
          var b0 = r * 9, in3 = true;
          for (var ei = 0; ei < 3 && in3; ei++) {
            var p0 = b0 + ei * 3, p1 = b0 + ((ei + 1) % 3) * 3;
            var gx = P[p1] - P[p0], gy = P[p1 + 1] - P[p0 + 1], gz = P[p1 + 2] - P[p0 + 2], hx = qx - P[p0], hy = qy - P[p0 + 1], hz = qz - P[p0 + 2];
            if ((gy * hz - gz * hy) * nx + (gz * hx - gx * hz) * ny + (gx * hy - gy * hx) * nz < -1e-4) in3 = false;
          }
          hit = in3;
        }
        if (!hit) return false;
      }
      return true;
    };
    for (h = 0; h < nh; h++) {
      m = mate[h];
      if (m < h || sharp[h] <= 0) continue;
      if (cont(h) || cont(m)) {
        t = (h / 3) | 0; e = h - t * 3;
        sharp[h] = sharp[m] = 0; ns--;
        cnt[pid[h]] -= 2; cnt[pid[t * 3 + (e + 1) % 3]] -= 2;
        gsxPrEdgeStats.flush = (gsxPrEdgeStats.flush || 0) + 1;
      }
    }
    planes = null;
  }
  var S = gsxPrEdgeStats;
  S.geos++; S.tris += nt; S.sharp += ns; S.open += open;
  if (!ns) { geo.userData.gsxEdged = 2; S.ms += performance.now() - t0; return false; }
  // the sharp half-edges around every position
  var off = new Int32Array(np + 1), acc = 0;
  for (i = 0; i < np; i++) { off[i] = acc; acc += cnt[i]; }
  off[np] = acc;
  var lst = new Int32Array(acc), fill = off.slice(0, np);
  for (h = 0; h < nh; h++) {
    if (!sharp[h]) continue;
    t = (h / 3) | 0; e = h - t * 3;
    lst[fill[pid[h]]++] = h; lst[fill[pid[t * 3 + (e + 1) % 3]]++] = h;
  }
  var lot = geo.userData.gsxLot || 0, E = new Float32Array(nv * 4), N3 = [new Int8Array(nv * 4), new Int8Array(nv * 4), new Int8Array(nv * 4)];
  for (i = 0; i < nv; i++) { E[i * 4] = E[i * 4 + 1] = E[i * 4 + 2] = 1000; E[i * 4 + 3] = lot * 0.49; }
  var put = function (slot, v, d, nx, ny, nz, flag) {
    E[v * 4 + slot] = d;
    var A = N3[slot];
    A[v * 4] = Math.round(nx * 127); A[v * 4 + 1] = Math.round(ny * 127); A[v * 4 + 2] = Math.round(nz * 127); A[v * 4 + 3] = flag;
  };
  var Lu = new Float32Array(9), Lp = new Int32Array(3), slots, c, ux, uy, uz, ul, tol = 1e-5 * ext + 1e-4;
  for (t = 0; t < nt; t++) {
    if (!ok[t]) continue;
    slots = 0;
    var f0 = fn[t * 3], f1 = fn[t * 3 + 1], f2 = fn[t * 3 + 2];
    // the sharp edges this triangle owns
    for (e = 0; e < 3; e++) {
      h = t * 3 + e;
      if (!sharp[h]) continue;
      t2 = (mate[h] / 3) | 0;
      var va = h, vb = t * 3 + (e + 1) % 3, vc = t * 3 + (e + 2) % 3;
      ux = P[vb * 3] - P[va * 3]; uy = P[vb * 3 + 1] - P[va * 3 + 1]; uz = P[vb * 3 + 2] - P[va * 3 + 2];
      ul = Math.sqrt(ux * ux + uy * uy + uz * uz);
      if (ul < 1e-9) continue;
      ux /= ul; uy /= ul; uz /= ul;
      var px = P[vc * 3] - P[va * 3], py = P[vc * 3 + 1] - P[va * 3 + 1], pz = P[vc * 3 + 2] - P[va * 3 + 2], tt = px * ux + py * uy + pz * uz;
      px -= tt * ux; py -= tt * uy; pz -= tt * uz;
      var wa = -1, wb = -1;
      for (j = t2 * 3; j < t2 * 3 + 3; j++) { if (pid[j] === pid[va]) wa = j; else if (pid[j] === pid[vb]) wb = j; }
      if (wa < 0 || wb < 0) continue;
      put(slots, va, 0, NV[wa * 3], NV[wa * 3 + 1], NV[wa * 3 + 2], sharp[h]);
      put(slots, vb, 0, NV[wb * 3], NV[wb * 3 + 1], NV[wb * 3 + 2], sharp[h]);
      put(slots, vc, Math.sqrt(px * px + py * py + pz * pz), fn[t2 * 3], fn[t2 * 3 + 1], fn[t2 * 3 + 2], sharp[h]);
      Lu[slots * 3] = ux; Lu[slots * 3 + 1] = uy; Lu[slots * 3 + 2] = uz; Lp[slots] = va;
      slots++;
    }
    // sharp edges of the same face that reach this triangle only at a corner
    for (c = 0; c < 3 && slots < 3; c++) {
      var vs = t * 3 + c, x1 = t * 3 + (c + 1) % 3, x2 = t * 3 + (c + 2) % 3, ps = pid[vs];
      for (i = off[ps]; i < off[ps + 1] && slots < 3; i++) {
        var h2 = lst[i], t3 = (h2 / 3) | 0;
        if (t3 === t || fn[t3 * 3] * f0 + fn[t3 * 3 + 1] * f1 + fn[t3 * 3 + 2] * f2 < 0.985) continue;
        var e2 = h2 - t3 * 3, b2 = t3 * 3 + (e2 + 1) % 3, ot = pid[h2] === ps ? b2 : h2;
        if (pid[ot] === ps) continue;
        ux = P[ot * 3] - P[vs * 3]; uy = P[ot * 3 + 1] - P[vs * 3 + 1]; uz = P[ot * 3 + 2] - P[vs * 3 + 2];
        ul = Math.sqrt(ux * ux + uy * uy + uz * uz);
        if (ul < 1e-9) continue;
        ux /= ul; uy /= ul; uz /= ul;
        var dup = false;
        for (j = 0; j < slots && !dup; j++) {
          if (Math.abs(ux * Lu[j * 3] + uy * Lu[j * 3 + 1] + uz * Lu[j * 3 + 2]) < 0.966) continue;
          var qx = P[vs * 3] - P[Lp[j] * 3], qy = P[vs * 3 + 1] - P[Lp[j] * 3 + 1], qz = P[vs * 3 + 2] - P[Lp[j] * 3 + 2], qt = qx * Lu[j * 3] + qy * Lu[j * 3 + 1] + qz * Lu[j * 3 + 2];
          qx -= qt * Lu[j * 3]; qy -= qt * Lu[j * 3 + 1]; qz -= qt * Lu[j * 3 + 2];
          if (qx * qx + qy * qy + qz * qz < 0.01 + tol * tol) dup = true;
        }
        if (dup) continue;
        // across the line, in the face's plane
        var mx = f1 * uz - f2 * uy, my = f2 * ux - f0 * uz, mz = f0 * uy - f1 * ux;
        var g1x = P[x1 * 3] - P[vs * 3], g1y = P[x1 * 3 + 1] - P[vs * 3 + 1], g1z = P[x1 * 3 + 2] - P[vs * 3 + 2];
        var g2x = P[x2 * 3] - P[vs * 3], g2y = P[x2 * 3 + 1] - P[vs * 3 + 1], g2z = P[x2 * 3 + 2] - P[vs * 3 + 2];
        var dA = g1x * mx + g1y * my + g1z * mz, dB = g2x * mx + g2y * my + g2z * mz, tA = g1x * ux + g1y * uy + g1z * uz, tB = g2x * ux + g2y * uy + g2z * uz;
        if ((dA > tol && dB < -tol) || (dA < -tol && dB > tol)) continue;      // the line would cut through the triangle
        if (Math.abs(dA) < tol && Math.abs(dB) < tol) continue;
        if ((tA < 0 && Math.abs(dA) < -0.35 * tA) || (tB < 0 && Math.abs(dB) < -0.35 * tB)) continue;   // lies along the line's far side
        var t4 = (mate[h2] / 3) | 0, wn = -1;
        for (j = t4 * 3; j < t4 * 3 + 3; j++) if (pid[j] === ps) wn = j;
        if (wn < 0) continue;
        var nx = NV[wn * 3], ny = NV[wn * 3 + 1], nz = NV[wn * 3 + 2];
        put(slots, vs, 0, nx, ny, nz, sharp[h2]); put(slots, x1, Math.abs(dA), nx, ny, nz, sharp[h2]); put(slots, x2, Math.abs(dB), nx, ny, nz, sharp[h2]);
        Lu[slots * 3] = ux; Lu[slots * 3 + 1] = uy; Lu[slots * 3 + 2] = uz; Lp[slots] = vs;
        slots++;
      }
    }
  }
  var H = new Uint16Array(nv * 4), th = pt.DataUtils.toHalfFloat;
  for (i = 0; i < nv * 4; i++) H[i] = th(E[i]);
  geo.setAttribute("gsxE", new pt.Float16BufferAttribute(H, 4));
  geo.setAttribute("gsxN0", new pt.BufferAttribute(N3[0], 4, true));
  geo.setAttribute("gsxN1", new pt.BufferAttribute(N3[1], 4, true));
  geo.setAttribute("gsxN2", new pt.BufferAttribute(N3[2], 4, true));
  geo.userData.gsxEdged = 3;
  S.ms += performance.now() - t0;
  return true;
}
try { if (window.__gsxPr) window.__gsxPr.edges = gsxPrEdgeStats; } catch (e) {}

// ---------------------------------------------------------------------------------------------
// Part 5: the lens. One pass after ambient occlusion, in place of the outline pass, the stock tone mapper and
// the vignette: a tight glare around anything brighter than white, the same AgX tone mapper, the director's
// grade curve, a mild contrast-adaptive sharpen, a 12 percent vignette and fine luminance grain that also
// keeps the dark backdrop from banding. The grain only changes when a frame is drawn, so a still view is still.
var GSX_PR_CURVE = [[0, 3], [16, 12], [32, 27], [64, 64], [128, 140], [192, 208], [235, 243], [255, 252]];
function gsxPrGrade(x) {
  var C = GSX_PR_CURVE;
  for (var i = 1; i < C.length; i++) if (x <= C[i][0] || i === C.length - 1) return C[i - 1][1] + (C[i][1] - C[i - 1][1]) * (x - C[i - 1][0]) / (C[i][0] - C[i - 1][0]);
  return x;
}
// the backdrop goes through the same lens: undo the grade (and, in l, the tone mapper) so it lands on the levels drawn
var gsxPrBgL = null;
function gsxPrBgLut(l) {
  if (gsxPrBgL || !l) return gsxPrBgL || l;
  var out = new Uint8ClampedArray(256), j = 0;
  for (var i = 0; i < 256; i++) {
    while (j < 255 && gsxPrGrade(j) < i) j++;
    out[i] = l[j];
  }
  gsxPrBgL = out;
  return out;
}
var GSX_PR_LENS = [
  "#include <tonemapping_pars_fragment>",
  "uniform vec4 gsxLens; uniform float gsxSeed;",
  "vec3 gsxOetf( vec3 c ) { return mix( c * 12.92, 1.055 * pow( max( c, vec3( 0.0 ) ), vec3( 0.41666 ) ) - 0.055, step( 0.0031308, c ) ); }",
  "vec3 gsxEotf( vec3 c ) { return mix( c / 12.92, pow( ( max( c, vec3( 0.0 ) ) + 0.055 ) / 1.055, vec3( 2.4 ) ), step( 0.04045, c ) ); }",
  // white noise per pixel: a patterned hash would weave a hatch over the dark flats
  "float gsxHash( uvec2 q ) { uint h = q.x * 1664525u + q.y * 1013904223u + 374761393u; h ^= h >> 16; h *= 2146121005u; h ^= h >> 15; h *= 2221713035u; h ^= h >> 16; return float( h & 65535u ) / 65535.0; }",
  GSX_PR_G1,
  // scene light to display values: tone mapper, display encoding, grade, a touch less saturation
  "vec3 gsxDisp( vec3 hdr ) {",
  "  vec3 c = gsxOetf( AgXToneMapping( max( hdr, vec3( 0.0 ) ) ) );",
  "  c = vec3( gsxG1( c.r ), gsxG1( c.g ), gsxG1( c.b ) );",
  "  float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );",
  "  return mix( vec3( l ), c, 0.95 );",
  "}",
  "void mainImage( const in vec4 inputColor, const in vec2 uv, out vec4 outputColor ) {",
  "  vec3 hdr = inputColor.rgb;",
  "#ifdef GSX_HI",
  "  vec3 gl = vec3( 0.0 );",
  "  for ( int i = 0; i < 6; i ++ ) {",
  "    float a = float( i ) * 1.0472 + 0.3;",
  "    vec2 d = vec2( cos( a ), sin( a ) ) * texelSize;",
  "    gl += max( texture2D( inputBuffer, uv + d * 2.2 ).rgb - 1.0, 0.0 ) + 0.6 * max( texture2D( inputBuffer, uv - d.yx * 5.5 ).rgb - 1.0, 0.0 );",
  "  }",
  "  hdr += min( gl, vec3( 24.0 ) ) * ( gsxLens.w / 9.6 );",
  "#endif",
  "  vec3 c = gsxDisp( hdr );",
  "#ifdef GSX_HI",
  "  if ( gsxLens.y > 0.0 ) {",
  "    vec3 n = gsxDisp( texture2D( inputBuffer, uv + vec2( 0.0, texelSize.y ) ).rgb ), s = gsxDisp( texture2D( inputBuffer, uv - vec2( 0.0, texelSize.y ) ).rgb );",
  "    vec3 e = gsxDisp( texture2D( inputBuffer, uv + vec2( texelSize.x, 0.0 ) ).rgb ), w = gsxDisp( texture2D( inputBuffer, uv - vec2( texelSize.x, 0.0 ) ).rgb );",
  "    vec3 mn = min( c, min( min( n, s ), min( e, w ) ) ), mx = max( c, max( max( n, s ), max( e, w ) ) );",
  "    vec3 amp = sqrt( clamp( min( mn, 1.0 - mx ) / max( mx, vec3( 1e-4 ) ), 0.0, 1.0 ) );",
  "    vec3 wgt = amp * ( - 1.0 / mix( 8.0, 5.0, gsxLens.y ) );",
  "    c = clamp( ( c + ( n + s + e + w ) * wgt ) / ( 1.0 + 4.0 * wgt ), 0.0, 1.0 );",
  "  }",
  "#endif",
  "  vec2 q = uv - 0.5; float vg = smoothstep( 0.16, 0.5, dot( q, q ) );",
  "  c *= 1.0 - gsxLens.z * vg;",
  "  uvec2 gq = uvec2( uv * resolution ) + uvec2( uint( gsxSeed ) * 7919u, uint( gsxSeed ) * 104729u );",
  "  float gr = gsxHash( gq ) + gsxHash( gq + uvec2( 911u, 3571u ) ) - 1.0;",
  "  c += gr * gsxLens.x * ( 1.0 - smoothstep( 0.55, 0.95, dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ) ) );",
  "  outputColor = vec4( gsxEotf( clamp( c, 0.0, 1.0 ) ), inputColor.a );",
  "}"
].join("\n");
var gsxPrLensK = null;
function gsxPrLensC() {
  if (gsxPrLensK) return gsxPrLensK;
  var Fx = class extends qw {
    constructor(o) {
      o = o || {};
      super("GsxLensEffect", GSX_PR_LENS, {
        blendFunction: Ma.SRC, attributes: Cv.CONVOLUTION,
        defines: new Map(o.high ? [["GSX_HI", "1"]] : []),
        uniforms: new Map([["gsxLens", new Sn(new pt.Vector4(GSX_PR.grain, GSX_PR.sharp, GSX_PR.vignette, GSX_PR.glare))], ["gsxSeed", new Sn(0)]])
      });
      this.gsxN = 0;
    }
    update() { this.gsxN = (this.gsxN + 1) % 997; var u = this.uniforms.get("gsxSeed"); if (u) u.value = this.gsxN; }
  };
  gsxPrLensK = jXe(Fx);
  return gsxPrLensK;
}
