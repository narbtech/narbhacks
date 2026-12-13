# Owner tools round 2 hooks (2026-12-09): exact-once edits on base/app.js, applied after hooks.py and owner_hooks.py.
# 1) catalog: add the researched records for listed guns (a researched record replaces the listed one with the same id)
#    and add magazine tags the stated capacity calls for (gsxFaFix only adds, never removes)
rep('Xr=lk("firearms",zP,[...ove,...hve,...dve,...Pve,...nve,...Ove,...eve,...zve,...cve,...mve],t=>t.id,(t,e)=>t.status==="researched"&&e.status==="listed"),',
    'Xr=gsxFaFix(lk("firearms",zP,[...ove,...hve,...dve,...Pve,...nve,...Ove,...eve,...zve,...cve,...mve,...GSX_SPEC_RECS],t=>t.id,(t,e)=>t.status==="researched"&&e.status==="listed")),')
# 2) balance: also report the build's height and thickness from the same 3D bounds (for the case-fit check)
rep('    return { inches: inches, oal: oal, fromRear: Math.abs(cg - rear) / upi, trigFromRear: Math.abs(trig - rear) / upi };',
    '    return { inches: inches, oal: oal, hgt: (all.max.y - all.min.y) / upi, wid: (all.max.z - all.min.z) / upi, fromRear: Math.abs(cg - rear) / upi, trigFromRear: Math.abs(trig - rear) / upi };')
# 3) build summary: muzzle threads and suppressors, holster or case fit with TSA, controls and handedness
rep('    gsxH(GsxMounting, { def: def, build: build, fa: wt ? wt.fa : cr(build.firearmId) }));',
    '    gsxH(GsxMounting, { def: def, build: build, fa: wt ? wt.fa : cr(build.firearmId) }),\n    gsxH(GsxMuzzle, { def: def, build: build }),\n    gsxH(GsxCarry, { def: def, build: build, wt: wt, bal: bal }),\n    gsxH(GsxControls, { def: def, build: build }));')
# 4) app root: the one-suppressor planner
rep('  if (panel === "owner") return gsxH(GsxOwner, null);',
    '  if (panel === "owner") return gsxH(GsxOwner, null);\n  if (panel === "can") return gsxH(GsxCan, null);\n  if (panel === "backup") return gsxH(GsxBackup, null);')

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
    'function gsxOpticFor(opt) {\n  if (!opt) return null;')
#    A platform that loads later copies the shared optics as they are by then, the added ones of an earlier platform
#    included, so which stand-in an added optic got depended on which gun type was opened first. Each added option
#    now records the shape it stands in for (gsxBase), and a platform whose own choice differs replaces the copy.
rep('        specs: specs, tags: (base.tags || []).concat(["gsx"]),',
    '        specs: specs, tags: (base.tags || []).concat(["gsx"]), gsxBase: base.id,')
rep('      if (byId[id]) return;',
    '      if (byId[id] && (byId[id].gsxBase === base.id || (byId[id].tags || []).indexOf("gsx") < 0)) return;')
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
rep('onOpen:()=>{n(),r.go("configurator",s.code)}',
    'onOpen:()=>{typeof gsxLinkPick==="function"&&gsxLinkPick(s.id),avt(s.code),n(),r.go("configurator",s.code)}')
#    A share link is put back by the page's first start-up only (gsxShareFirst), not on every return to the configurator.
rep('let c=new URLSearchParams(window.location.search).get("build");c&&s.push(c);',
    'let c=new URLSearchParams(window.location.search).get("build");typeof gsxShareFirst==="function"&&(c=gsxShareFirst(c));c&&s.push(c);')

# 7) backup file of the owner's records (round 14): the app's own Export and import says its file keeps a copy, and it
#    leaves every owner record out on purpose, so it now says so and opens the backup dialog; the profile Delete
#    question says what happens to the records kept with the profile's saved builds.
rep('children:"Profiles and saved builds live in this browser on this device. Nothing is backed up, and nothing follows you to another device. To keep a copy or move to another device, export a file here and import it there."}),',
    'children:"Profiles and saved builds live in this browser on this device. Nothing is backed up, and nothing follows you to another device. To keep a copy or move to another device, export a file here and import it there."}),typeof GsxBakX==="function"?gsxH(GsxBakX,null):null,')
rep('" from this device. Nothing else is touched, and there is no copy anywhere else. Export the profile first if you may want it back."]',
    '" from this device. Nothing else is touched now, and there is no copy anywhere else. Export the profile first if you may want it back.",typeof gsxBakDelNote==="function"?gsxBakDelNote():""]')
