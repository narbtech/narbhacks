# Owner tools round 2 hooks (2026-12-09): exact-once edits on base/app.js, applied after hooks.py and owner_hooks.py.
# 1) catalog: add the researched records for listed guns (a researched record replaces the listed one with the same id)
#    and add magazine tags the stated capacity calls for (gsxFaFix only adds, never removes)
rep('Xr=lk("firearms",zP,[...ove,...hve,...dve,...Pve,...nve,...Ove,...eve,...zve,...cve,...mve],t=>t.id,(t,e)=>t.status==="researched"&&e.status==="listed"),',
    'Xr=gsxFaFix(lk("firearms",zP,[...ove,...hve,...dve,...Pve,...nve,...Ove,...eve,...zve,...cve,...mve,...GSX_SPEC_RECS,...(typeof GSX_FA_ADD!=="undefined"?GSX_FA_ADD:[])],t=>t.id,(t,e)=>t.status==="researched"&&e.status==="listed")),')
#    (and GSX_FA_ADD, real_home_builds.js: firearms the landing page's builds needed that the catalog did not have)
# 2) balance: also report the build's height and thickness from the same 3D bounds (for the case-fit check)
rep('    return { inches: inches, oal: oal, fromRear: Math.abs(cg - rear) / upi, trigFromRear: Math.abs(trig - rear) / upi };',
    '    return { inches: inches, oal: oal, hgt: (all.max.y - all.min.y) / upi, wid: (all.max.z - all.min.z) / upi, fromRear: Math.abs(cg - rear) / upi, trigFromRear: Math.abs(trig - rear) / upi };')
# 3) build summary: muzzle threads and suppressors, holster or case fit with TSA, controls and handedness
rep('    gsxH(GsxMounting, { def: def, build: build, fa: wt ? wt.fa : cr(build.firearmId) }));',
    '    gsxH(GsxMounting, { def: def, build: build, fa: wt ? wt.fa : cr(build.firearmId) }),\n    gsxH(GsxMuzzle, { def: def, build: build }),\n    gsxH(GsxCarry, { def: def, build: build, wt: wt, bal: bal }),\n    gsxH(GsxControls, { def: def, build: build }));')
# 4) app root: the one-suppressor planner
rep('  if (panel === "owner") return gsxH(GsxOwner, null);',
    '  if (panel === "owner") return gsxH(GsxOwner, null);\n  if (panel === "can") return gsxH(GsxCan, null);')

# 5) top-50 optics in the 3D model (round 10): the catalog add-on registers each added optic with the handgun
#    platforms' option indexes only (plain objects). The long-gun platforms keep theirs in Maps, so an added
#    optic could be picked on an AR-15 and never drawn, and the added 3-9x40 scope was missing on bolt, rimfire
#    and classic rifles. Register the new option in the index of the platform it was made for, and in no other:
#    the same added optic stands in for another shape on another platform (a low-power scope is drawn in rings
#    on a bolt rifle and in a one-piece mount on an AR-15), and the menu and the model must agree on which.
rep('      [typeof Fx !== "undefined" ? Fx : null, typeof EV !== "undefined" ? EV : null, typeof aie !== "undefined" ? aie : null, typeof ooe !== "undefined" ? ooe : null].forEach(function (M) { if (M && M.optic && M.optic[base.id] === base) M.optic[id] = n; });',
    '      [typeof Fx !== "undefined" ? Fx : null, typeof EV !== "undefined" ? EV : null, typeof aie !== "undefined" ? aie : null, typeof ooe !== "undefined" ? ooe : null].forEach(function (M) { if (M && M.optic && M.optic[base.id] === base) M.optic[id] = n; });\n'
    '      gsxOpticIndexes().forEach(function (M) { try { var ix = gsxIndexIsFor(M, def) ? M.get("optic") : null; if (ix) ix.set(id, n); } catch (e) {} });')
#    the long-gun platforms' option indexes (slot id -> option id -> option); each is undefined until its platform loads
rep('function gsxOpticFor(opt) {\n  if (!opt) return null;',
    'function gsxOpticIndexes() {\n  var out = [];\n'
    '  [function () { return fpt; }, function () { return wmt; }, function () { return tgt; }, function () { return Mgt; }, function () { return j0t; }, function () { return cPe; }, function () { return H1t; }, function () { return Bbt; }, function () { return qbt; }, function () { return g2t; }]\n'
    '    .forEach(function (f) { try { var M = f(); if (M && typeof M.get === "function" && typeof M.has === "function") out.push(M); } catch (e) {} });\n'
    '  return out;\n}\n'
    '// True when an index was built from this platform\'s own slots: the same number of slots, and every option of\n'
    '// every slot (other than the ones added here) is the very object the index holds.\n'
    'function gsxIndexIsFor(M, def) {\n'
    '  return M.size === def.slots.length && def.slots.every(function (s) {\n'
    '    var ix = M.get(s.id);\n'
    '    return !!ix && s.options.every(function (x) { return ix.get(x.id) === x || (x.tags || []).indexOf("gsx") >= 0; });\n'
    '  });\n}\n'
    '// An added optic already on a list two platforms share (the carbine and the bullpup both use one optic list): the\n'
    '// platform that loads second finds it there and still registers it in its own index, or its 3D model never draws it.\n'
    'function gsxIndexAdded(def, id, n) {\n'
    '  gsxOpticIndexes().forEach(function (M) { try { var ix = gsxIndexIsFor(M, def) ? M.get("optic") : null; if (ix && !ix.has(id)) ix.set(id, n); } catch (e) {} });\n'
    '}\n'
    'function gsxOpticFor(opt) {\n  if (!opt) return null;')
#    A platform that loads later copies the shared optics as they are by then, the added ones of an earlier platform
#    included, so which stand-in an added optic got depended on which gun type was opened first. Each added option
#    now records the shape it stands in for (gsxBase), and a platform whose own choice differs replaces the copy.
rep('        specs: specs, tags: (base.tags || []).concat(["gsx"]),',
    '        specs: specs, tags: (base.tags || []).concat(["gsx"]), gsxBase: base.id,')
#    (12-21) The carbine and the bullpup share one optic list, so the one that loads second found the added optics
#    already there and skipped them without registering them in its own index: on the landing page a SIG ROMEO5 or a
#    Holosun AEMS on a carbine or a bullpup was priced but never drawn. Now registered there too (gsxIndexAdded).
rep('      if (byId[id]) return;',
    '      if (byId[id] && (byId[id].gsxBase === base.id || (byId[id].tags || []).indexOf("gsx") < 0)) { if (byId[id].gsxBase === base.id) gsxIndexAdded(def, id, byId[id]); return; }')
rep('      slot.options.push(n); byId[id] = n;',
    '      var gsxAt = byId[id] ? slot.options.indexOf(byId[id]) : -1;\n'
    '      if (gsxAt >= 0) slot.options[gsxAt] = n; else slot.options.push(n);\n'
    '      byId[id] = n;')

# 6) saved builds (round 12): the library's Delete question says what is deleted with a saved build (its zero record
#    and owner file records), and the account page's "Open in 3D" names the saved build it opens, so the records
#    shown are that build's even when another saved build is the same.
rep('children:[\'Delete "\',t.name,\'"? This cannot be undone.\']',
    'children:[\'Delete "\',t.name,\'"? This cannot be undone.\',typeof gsxDelNote==="function"?gsxDelNote(t.id):""]')
#    The account page opens the configurator after starting to load the build, and the configurator's start-up then
#    put back the build that was on screen before: "Open in 3D" opened the old build. The build to open is now also
#    the one the start-up puts back (avt keeps it as the build on screen, as the app does for every build).
#    From the landing page too, which holds such writes back for the builds it only shows (gsxAvtOpen, real_home.js).
rep('onOpen:()=>{n(),r.go("configurator",s.code)}',
    'onOpen:()=>{typeof gsxLinkPick==="function"&&gsxLinkPick(s.id),typeof gsxAvtOpen==="function"?gsxAvtOpen(s.code):avt(s.code),n(),r.go("configurator",s.code)}')
#    A share link is put back by the page's first start-up only (gsxShareFirst), not on every return to the configurator.
rep('let c=new URLSearchParams(window.location.search).get("build");c&&s.push(c);',
    'let c=new URLSearchParams(window.location.search).get("build");typeof gsxShareFirst==="function"&&(c=gsxShareFirst(c));c&&s.push(c);')

# 7) rimfire (12-21): Ruger's Precision Rimfire is a bolt action that "Accepts all 10/22 magazines" (Ruger), but the
#    base app's receiver check lets only "bolt"-tagged magazines on a bolt-action, so it refused the 10/22's and its
#    reconcile swapped them for a CZ magazine. gsxRfMagOk (real_fit_parts.js) lets them stay on the rifles that take them.
rep('if(!dPe(e,r,i))return', 'if(!dPe(e,r,i)&&!(typeof gsxRfMagOk==="function"&&gsxRfMagOk(t,e,r)))return')
rep('let y=No(a,m);if(!y||dPe(m,y,i))continue;', 'let y=No(a,m);if(!y||dPe(m,y,i)||typeof gsxRfMagOk==="function"&&gsxRfMagOk(a,m,y))continue;')
#    The reconcile also sets the stock's color from its style (a varmint stock comes in grey laminate or laminate). A
#    factory stock copy can name its own colors (p.gsxFurn): CZ's 457 Varmint MTR has a walnut target stock.
rep('let d=o?.p?.style,f=d?M1t[d]:void 0,', 'let d=o?.p?.style,f=o?.p?.gsxFurn||(d?M1t[d]:void 0),')
