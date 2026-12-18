// Gunsemble model detail pass (2026-12-04): the AR-15 bolt carrier as it looks out of the rifle: the tall
// gas key with its two staked screws, the flat and window on the ejection side, the cam pin track, gas
// vents and cut forward-assist notches. Illustrative shape only; same outline and fit as before.
function gsxBcg(t) {
  var e = new U();
  var body = fe([[-182, 4], [-182, 11.4], [-180.5, 12.6], [-128, 12.6], [-126, 11.7], [-62, 11.7], [-60, 12.6], [-24, 12.6], [-22, 11.6], [-22, 7.2], [-90, 7.2], [-90, 4], [-182, 4]], 0, 0, 64);
  var notches = [];
  for (var r = -172; r <= -134; r += 4.2) notches.push(Ft(X(r, r + 2.1, 11.75, 14.5, -3.1, 3.1), 78));
  var cuts = [
    X(-123, -66, -14, 14, 10.1, 16), // flat on the ejection side
    q(N([[-108, -3.3], [-76, -3.3], [-76, 3.3], [-108, 3.3]], 3.2), 3.6, 16), // window onto the bolt tail
    Tr(Ar(-45.5, -1.2, 15, 8.2, 24), 5.5, 16), // cam pin track, angled the way the bolt turns
    Q(1.5, 5, 16, -56, -1.6, 16), Q(1.5, 5, 16, -50.5, -1.6, 16), // gas vents
    bt(notches) // forward assist notches
  ];
  var carrier;
  try { carrier = Qe(body, ...cuts); } catch (err) { carrier = body; }
  e.add(t, carrier);
  // gas key: a block on top with a nose that runs forward into the gas tube
  e.add(t, z(-113, -71, 11.3, 18.1, -4.7, 4.7, 1.1),
    fe([[-72, 1.5], [-72, 3.35], [-55.5, 3.35], [-52.6, 2.5], [-52.6, 1.5], [-72, 1.5]], 14.6, 0, 28));
  // socket-head screws, staked: the key metal punched into each screw head
  for (var sx of [-102, -82]) {
    e.add("steel", de(2.55, 18.1, 19.25, sx, 0, 24));
    e.add("black", de(1.15, 18.9, 19.3, sx, 0, 6));
    e.add("steelBright", X(sx - 0.8, sx + 0.8, 17.85, 18.3, 2.75, 3.85), X(sx - 0.8, sx + 0.8, 17.85, 18.3, -3.85, -2.75));
  }
  return e.build();
}
