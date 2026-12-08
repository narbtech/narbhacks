import type { ReactElement } from "react";

/**
 * The range: sky, tree line, berm, floor and a cardboard silhouette target on
 * stakes, with plain targets in the neighbouring lanes, in perspective.
 * C = aim point on screen, a = pixels per radian, Dt = target distance
 * (inches). idp + tag keeps gradient ids unique when the range is drawn twice.
 */
export function rangeScene(
  C: [number, number],
  a: number,
  Dt: number,
  idp: string,
  tag?: string
): ReactElement[] {
  const gid = idp + (tag || "r");
  const url = (n: string) => `url(#${gid}${n})`;
  const eye = 60;
  const hz = C[1] - (8 / Dt) * a; // the aim point on the target is 8 in below eye level
  const gy = (D: number) => hz + (eye / D) * a;
  const X0 = -8000;
  const X1 = 9000;
  const Db = Dt + 1080;
  const bermTop = hz - ((108 - eye) / Db) * a;
  const bermToe = gy(Db);
  const wave = (y0: number, amp: number, per: number, ph: number) => {
    const p = [`M${X0} ${y0 + 4000}`];
    for (let x = X0; x <= X1; x += 60)
      p.push(
        `L${x} ${(
          y0 +
            Math.sin(x / per + ph) * amp +
            Math.sin(x / (per * 0.37) + ph * 2.3) * amp * 0.45 +
            Math.sin(x / (per * 0.11) + ph) * amp * 0.15
        ).toFixed(1)}`
      );
    p.push(`L${X1} ${y0 + 4000} Z`);
    return p.join(" ");
  };
  const ppi = a / Dt;
  const T = (ix: number, iy: number): [number, number] => [
    C[0] + ix * ppi,
    C[1] + (iy - 6.5) * ppi,
  ];
  const pt = (pts: [number, number][], dx?: number) =>
    pts
      .map((p) => {
        const q = T(p[0] + (dx || 0), p[1]);
        return `${q[0].toFixed(1)},${q[1].toFixed(1)}`;
      })
      .join(" ");
  const torso: [number, number][] = [
    [-9, 0],
    [9, 0],
    [9, 17],
    [6, 24],
    [-6, 24],
    [-9, 17],
  ];
  const head: [number, number][] = [
    [-3, -6.5],
    [3, -6.5],
    [3, 0],
    [-3, 0],
  ];
  const aT: [number, number][] = [
    [-3, 1],
    [3, 1],
    [3, 12],
    [-3, 12],
  ];
  const aH: [number, number][] = [
    [-1.5, -5],
    [1.5, -5],
    [1.5, -2.5],
    [-1.5, -2.5],
  ];
  const cz: [number, number][] = [
    [-6, 1],
    [6, 1],
    [6, 15],
    [4, 20],
    [-4, 20],
    [-6, 15],
  ];
  const sw = Math.max(0.5, ppi * 0.12);
  const groundIy = (gy(Dt) - C[1]) / ppi + 6.5;
  const stake = (key: string, x: number) => {
    const p0 = T(x - 0.75, 22);
    const p1 = T(x + 0.75, groundIy);
    return (
      <rect
        key={key}
        x={p0[0]}
        y={p0[1]}
        width={Math.max(1, p1[0] - p0[0])}
        height={Math.max(1, p1[1] - p0[1])}
        fill="#8a6a43"
      />
    );
  };
  const shade = Math.max(1, (3 / Db) * a);
  const out: ReactElement[] = [
    <rect
      key="sky"
      x={X0}
      y={-6000}
      width={X1 - X0}
      height={6000 + hz + 40}
      fill={url("sky")}
    />,
    <path
      key="trees"
      d={wave(bermTop - 0.03 * a - 6, 0.008 * a + 3, 140, 0.7)}
      fill="#3a4a2f"
    />,
    <path
      key="trees2"
      d={wave(bermTop - 0.017 * a - 3, 0.006 * a + 2, 70, 2.1)}
      fill="#2f3d27"
    />,
    <rect
      key="floor"
      x={X0}
      y={Math.min(bermToe, hz + 2) - 2}
      width={X1 - X0}
      height={8000}
      fill={url("grd")}
    />,
    <path
      key="berm"
      d={wave(bermTop, (4 / Db) * a + 1, 190, 1.3)}
      fill={url("berm")}
    />,
    <path
      key="bermgrass"
      d={wave(bermTop - shade * 0.5, (4 / Db) * a + 1, 190, 1.3)}
      fill="none"
      stroke="#56643a"
      strokeWidth={shade * 2}
    />,
    <rect
      key="toe"
      x={X0}
      y={bermToe - shade}
      width={X1 - X0}
      height={shade * 3}
      fill="#4f4634"
      opacity={0.55}
    />,
    <rect
      key="grain"
      x={-500}
      y={bermTop + (4 / Db) * a + 2}
      width={2000}
      height={3000}
      fill="#000"
      opacity={0.22}
      filter={url("grain")}
    />,
  ];
  const stop = (o: string, c: string) => <stop offset={o} stopColor={c} />;
  out.unshift(
    <defs key="defs">
      <linearGradient
        id={`${gid}sky`}
        gradientUnits="userSpaceOnUse"
        x1={0}
        y1={hz - 0.35 * a}
        x2={0}
        y2={hz}
      >
        {stop("0", "#6f9fd0")}
        {stop("0.7", "#b4cde2")}
        {stop("1", "#dbe6ee")}
      </linearGradient>
      <linearGradient
        id={`${gid}berm`}
        gradientUnits="userSpaceOnUse"
        x1={0}
        y1={bermTop}
        x2={0}
        y2={bermToe}
      >
        {stop("0", "#655a40")}
        {stop("0.15", "#7a6b4d")}
        {stop("0.75", "#6e6046")}
        {stop("1", "#5a4f3b")}
      </linearGradient>
      <linearGradient
        id={`${gid}grd`}
        gradientUnits="userSpaceOnUse"
        x1={0}
        y1={bermToe}
        x2={0}
        y2={bermToe + 0.3 * a}
      >
        {stop("0", "#93886a")}
        {stop("0.35", "#857b5e")}
        {stop("1", "#6a624a")}
      </linearGradient>
      <filter
        id={`${gid}grain`}
        filterUnits="userSpaceOnUse"
        x={-500}
        y={-2000}
        width={2000}
        height={6000}
      >
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.55 0.9"
          numOctaves={2}
          seed={7}
          result="n"
        />
        <feColorMatrix
          in="n"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 2.2 -0.95"
          result="m"
        />
        <feComposite in="SourceGraphic" in2="m" operator="in" />
      </filter>
    </defs>
  );
  // neighbouring lanes: plain target stands either side
  for (const lx of [-66, 66])
    out.push(
      stake(`ns${lx}a`, lx - 6),
      stake(`ns${lx}b`, lx + 6),
      <polygon
        key={`nt${lx}`}
        points={pt(torso, lx)}
        fill="#bf9a66"
        stroke="#8f6f43"
        strokeWidth={sw}
      />,
      <polygon
        key={`nh${lx}`}
        points={pt(head, lx)}
        fill="#bf9a66"
        stroke="#8f6f43"
        strokeWidth={sw}
      />
    );
  out.push(
    stake("st1", -6),
    stake("st2", 6),
    <polygon
      key="torso"
      points={pt(torso)}
      fill="#c9a26b"
      stroke="#8f6f43"
      strokeWidth={sw}
    />,
    <polygon
      key="head"
      points={pt(head)}
      fill="#c9a26b"
      stroke="#8f6f43"
      strokeWidth={sw}
    />,
    <polygon
      key="cz"
      points={pt(cz)}
      fill="none"
      stroke="#a3804f"
      strokeWidth={sw}
      strokeDasharray={`${ppi * 0.8} ${ppi * 0.5}`}
    />,
    <polygon
      key="aT"
      points={pt(aT)}
      fill="none"
      stroke="#a3804f"
      strokeWidth={sw}
    />,
    <polygon
      key="aH"
      points={pt(aH)}
      fill="none"
      stroke="#a3804f"
      strokeWidth={sw}
    />
  );
  return out;
}
