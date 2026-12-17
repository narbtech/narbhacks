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
  fillTall: 0.74, // the same on a tall (phone) screen, where the housing fills the frame
  floor: -1450,   // the floor below the bore line, mm (a standing shooter holds the bore about 1.45 m up)
  yd: 15,         // starting target distance, yards
  ret: 300        // the reticle is drawn this far out (scene units), so it sits at infinity like a real one
};
var gsxAimS = { on: false, yd: GSX_AIM.yd, irons: GSX_AIM.irons, prev: null, ctl: null, pose: null, poseKey: "" };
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
  var key = parts.length + ":" + parts.map(function (p) { return p.key + (p.product ? p.product.id : ""); }).join(",") + "|" + gsxAimS.yd + "|" + gsxAimS.irons + "|" + org.x + "," + org.y + "," + org.z;
  if (gsxAimS.pose && gsxAimS.poseKey === key) return gsxAimS.pose;
  var op = parts.filter(function (p) { return p.slot === "optic" && p.at; })[0] || null;
  var glassy = function (m) { return /glass|lens/i.test(m || ""); };
  var hb = op ? gsxAimBox(op) : null, gb = op ? gsxAimBox(op, glassy) : null;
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
  return g;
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
  var paint = new pt.MeshStandardMaterial({ color: new pt.Color("#d9d6ce"), roughness: 0.66, metalness: 0 });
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
  G.add(T);
  G.userData = { floor: floor, target: T };
  return G;
}
// the stand reaches from the plate down to the floor (the plate's centre sits on the line of sight)
function gsxAimPlace(G, pose) {
  var T = G.userData.target, f = G.userData.floor;
  var aimY = 300; // the plate's aim point (upper chest), mm above its bottom edge
  T.position.copy(pose.target);
  T.position.y -= aimY * xf;
  var drop = (pose.cyMm - aimY) - GSX_AIM.floor; // plate bottom above the floor, mm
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
    gsxAimPlace(gsxAimG, pose);
    if (!gsxAimS.prev) gsxAimS.prev = { fov: cam.fov, near: cam.near, far: cam.far };
    cam.position.copy(pose.eye);
    cam.up.set(0, 1, 0);
    cam.lookAt(pose.eye.x + 10, pose.eye.y, pose.eye.z);
    // frame the window: its angular width takes GSX_AIM.fill of the view's width, and the line of sight sits in the
    // middle of the part of the view the page leaves free (header above, the aim bar below)
    var asp = Math.max(0.3, cam.aspect || 1), hx = Math.tan(pose.winRad / 2) / (asp < 0.9 ? GSX_AIM.fillTall : GSX_AIM.fill);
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
    var hPx = H || 800;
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
    setTimeout(function () { try { var S = ue.getState(); S.setView(S.view && S.view.name ? S.view.name : "hero"); } catch (e) {} }, 30);
  } catch (e) { gsxRErr && gsxRErr("gsxAimClose", e); }
}
function gsxAimSetYd(yd) { gsxAimS.yd = yd; gsxAimS.pose = null; gsxAimSync(); gsxAimWake(); }
function gsxAimIrons(up) { gsxAimS.irons = !!up; gsxAimS.pose = null; gsxAimSync(); gsxAimWake(); }
// the panel's controls read the aim state from the add-ons' store
function gsxAimSync() { try { gsxStore().setState({ aim: { on: gsxAimS.on, yd: gsxAimS.yd, irons: gsxAimS.irons } }); } catch (e) {} }
// from the co-witness panel: minimise it and aim at its target distance
function gsxAimFromCw(cw) {
  try {
    gsxStore().setState({ cwMin: true });
    try { ue.getState().setView("shooter"); } catch (e) {}
    gsxAimOpen(cw && cw.dist ? cw.dist : GSX_AIM.yd);
  } catch (e) { gsxRErr && gsxRErr("gsxAimFromCw", e); }
}
// the bar under the 3D aim view: distance, irons, back to the drawn sight picture, close
var GSX_AIM_CSS = ".gsx-aimbar{flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 16px);row-gap:6px}.gsx-aimbar .gsx-chips{flex-wrap:nowrap}.gsx-aimbar .gsx-chip{white-space:nowrap}" +
  "@media (max-width:640px){.gsx-aimbar{bottom:76px;padding:6px 8px;gap:6px}.gsx-aimbar>.gsx-k{display:none}.gsx-aimbar .gsx-chip{padding:0 9px;min-height:30px}.gsx-aimbar .gsx-chips{width:100%;justify-content:center}.gsx-aimbar .gsx-aimx{display:none}}";
function GsxAimBar(props) {
  var st = gsxStore(), a = st(function (x) { return x.aim; }) || {};
  var R = gsxR();
  R.useEffect(function () {
    if (document.getElementById("gsx-aim-css")) return;
    var el = document.createElement("style"); el.id = "gsx-aim-css"; el.textContent = GSX_AIM_CSS; document.head.appendChild(el);
  }, []);
  var dists = props.pistol ? [5, 7, 15, 25] : [7, 15, 25, 50, 100];
  return gsxH("div", { className: "gsx-mini gsx-aimbar", role: "region", "aria-label": "3D aim view" },
    gsxH("span", { className: "gsx-k", style: { color: "#e6ebf2" } }, "Aim view"),
    gsxH("div", { className: "gsx-chips", role: "group", "aria-label": "Target distance" }, dists.map(function (d) {
      return gsxH("button", { key: d, type: "button", className: "gsx-chip", "aria-pressed": a.yd === d, onClick: function () { gsxAimSetYd(d); } }, d + " yd");
    })),
    props.pistol ? null : gsxH("button", { type: "button", className: "gsx-chip", "aria-pressed": !!a.irons, onClick: function () { gsxAimIrons(!a.irons); } }, "Irons up"),
    gsxH("button", { type: "button", className: "gsx-btn ghost", onClick: function () { gsxAimClose(); st.setState({ cwMin: false }); } }, gsxIcon("cw", 15), "Sight picture"),
    gsxH("button", { type: "button", className: "gsx-btn ghost gsx-aimx", "aria-label": "Close aim view", onClick: function () { gsxAimClose(); st.getState().close(); } }, gsxIcon("x", 16)));
}
// the 3D view sleeps when nothing moves (it renders on demand after a while): wake it for a change made here
function gsxAimWake() { try { lu(); } catch (e) {} }
try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxAim = { openCw: function () { gsxOpenCw(); }, G: function () { return gsxAimG; }, irons: gsxAimIrons, fromCw: gsxAimFromCw, S: gsxAimS, A: GSX_AIM, open: gsxAimOpen, close: gsxAimClose, yd: gsxAimSetYd, rig: gsxAimRig, pose: gsxAimPose }; } catch (e) {}
