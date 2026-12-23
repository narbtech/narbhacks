// Hammer-fired pistol small parts in the gun's own finish (2026-12-23). The base drew the slide stop, takedown
// lever, decocker / safety, magazine catch and hammer in a fixed dark phosphate that reads olive grey against the
// frame. On CZ's own photos of the CZ 75 SP-01 (and on the Beretta 92) these parts are finished like the frame:
// black on a black pistol, stainless on a stainless one; the extractor like the slide. Shape and size unchanged.
function gsxHfFin(o, to) {
  if (!Array.isArray(o)) return null;
  return o.map(function (it) { return it && it.mat === "steel" ? Object.assign({}, it, { mat: to }) : it; });
}
function gsxHfFinMetal(o) { return gsxHfFin(o, "metal"); }
function gsxHfFinSlide(o) { return gsxHfFin(o, "slide"); }
