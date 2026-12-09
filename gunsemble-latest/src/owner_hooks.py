# Owner tools hooks (exact-once edits on the add-on block of base/app.js).
# 1) build summary: maker safety notice on top, "Ammo and performance" after weight and balance
rep('  return gsxH(R.Fragment, null,\n    wt ? gsxH(GsxWeight, { def: def, build: build, wt: wt, bal: bal }) : null,',
    '  return gsxH(R.Fragment, null,\n    gsxH(GsxRecallBanner, { def: def, build: build }),\n    wt ? gsxH(GsxWeight, { def: def, build: build, wt: wt, bal: bal }) : null,\n    gsxH(GsxAmmo, { def: def, build: build, wt: wt }),')
# 2) app root: the zero card and owner file panels
rep('  if (panel === "states") return gsxH(GsxStates, null);',
    '  if (panel === "states") return gsxH(GsxStates, null);\n  if (panel === "zero") return gsxH(GsxZero, null);\n  if (panel === "owner") return gsxH(GsxOwner, null);')
