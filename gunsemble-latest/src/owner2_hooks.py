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
    '  if (panel === "owner") return gsxH(GsxOwner, null);\n  if (panel === "can") return gsxH(GsxCan, null);')
