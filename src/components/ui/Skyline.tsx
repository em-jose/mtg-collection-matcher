/**
 * Night skyline of setback towers with searchlights — the level I ornament
 * of the home page. Original geometry inspired by 1920s zoning-law
 * silhouettes; no real building is reproduced.
 *
 * Geometry is computed once at module load with a seeded PRNG so the
 * render is deterministic (no hydration or snapshot drift).
 */

const W = 2600;
const H = 320;

type Point = [number, number];

interface Tower {
  outline: string;
  shade: string;
  edge: [number, number, number];
  windows: Array<{ x: number; y: number; o: number }>;
  crown?: { x: number; top: number; spire: number; chevrons: string[] };
  fill: string;
}

function createRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const rnd = createRandom(7);

function tower(
  cx: number,
  w: number,
  h: number,
  fill: string,
  lit = false,
): Tower {
  // Three setbacks: full width, 72% and 48%
  const ys = [H - h * 0.78, H - h * 0.9, H - h];
  const ws = [w, w * 0.72, w * 0.48];
  const left: Point[] = [
    [cx - ws[0] / 2, H],
    [cx - ws[0] / 2, ys[0]],
    [cx - ws[1] / 2, ys[0]],
    [cx - ws[1] / 2, ys[1]],
    [cx - ws[2] / 2, ys[1]],
    [cx - ws[2] / 2, ys[2]],
  ];
  const right = left
    .slice()
    .reverse()
    .map(([x, y]): Point => [2 * cx - x, y]);
  const toPoints = (pts: Point[]) => pts.map((p) => p.join(",")).join(" ");

  const windows: Tower["windows"] = [];
  for (let k = 0; k < Math.floor(w / 9); k++) {
    if (rnd() < 0.28) {
      windows.push({
        x: cx - w / 2 + 6 + k * 9,
        y: H - rnd() * h * 0.7 - 8,
        o: 0.2 + rnd() * 0.35,
      });
    }
  }

  let crown: Tower["crown"];
  if (lit) {
    const half = ws[2] / 2;
    crown = {
      x: cx,
      top: ys[2],
      spire: ys[2] - h * 0.1,
      chevrons: [1, 2, 3].map(
        (r) =>
          `M${cx - (half * r) / 3} ${ys[2]}L${cx} ${ys[2] - (h * 0.05 * r) / 3}L${cx + (half * r) / 3} ${ys[2]}`,
      ),
    };
  }

  return {
    outline: toPoints([...left, ...right]),
    // Right half in shadow: light comes from the left
    shade: toPoints([[cx, H], [cx, ys[2]], ...right]),
    edge: [cx - w / 2 + 2, ys[0], H],
    windows,
    crown,
    fill,
  };
}

const CX = W / 2;

/*
 * The viewBox is very wide (2600 x 320) and rendered with "slice", so on
 * screens up to ~2400px the drawing is scaled by height and only its sides
 * are trimmed — the top is never cut. Heights are capped so the central
 * spire tops out at ~77% of H, leaving an open band of sky above the city.
 */
const FAR: Tower[] = Array.from({ length: 17 }, (_, i) => {
  const t = i / 16;
  const off = Math.abs(t - 0.5) * 2;
  return tower(
    W * (t * 1.04 - 0.02),
    120 + rnd() * 40,
    H * (0.32 + (1 - off) * 0.18 + rnd() * 0.06),
    "var(--color-marble)",
  );
});

const NEAR: Tower[] = [1, 2, 3].flatMap((i) => {
  const dx = 120 + i * 200;
  const w = 200 - i * 15;
  const h = H * (0.65 - 0.07 * i);
  return [
    tower(CX - dx, w, h, "var(--color-jade)"),
    tower(CX + dx, w, h, "var(--color-jade)"),
  ];
});

const CENTRAL = tower(CX, 230, H * 0.7, "var(--color-jade-bright)", true);

// Searchlight beams: [origin x offset, direction]
const BEAMS: Array<[number, number]> = [
  [-0.3, -1],
  [0.3, 1],
  [-0.12, -0.6],
];

function TowerShape({ t }: { t: Tower }) {
  return (
    <g>
      <polygon
        points={t.outline}
        fill={t.fill}
        stroke="var(--color-brass-line)"
        strokeWidth="0.8"
      />
      <polygon
        points={t.shade}
        fill="var(--color-obsidian-deep)"
        opacity="0.35"
      />
      {t.windows.map((w) => (
        <rect
          key={`${w.x}-${w.y}`}
          x={w.x}
          y={w.y}
          width="2"
          height="4"
          fill="var(--color-ivory)"
          opacity={w.o}
        />
      ))}
      <line
        x1={t.edge[0]}
        y1={t.edge[1]}
        x2={t.edge[0]}
        y2={t.edge[2]}
        stroke="var(--color-brass)"
        strokeWidth="0.6"
        opacity="0.6"
      />
      {t.crown && (
        <g stroke="var(--color-brass)" fill="none">
          <line
            x1={t.crown.x}
            y1={t.crown.top}
            x2={t.crown.x}
            y2={t.crown.spire}
            strokeWidth="2"
          />
          {t.crown.chevrons.map((d) => (
            <path key={d} d={d} strokeWidth="0.8" />
          ))}
        </g>
      )}
    </g>
  );
}

interface SkylineProps {
  className?: string;
}

export function Skyline({ className = "" }: SkylineProps) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="skyline-beam" x1="0" y1="1" x2="0" y2="0">
          <stop
            offset="0"
            stopColor="var(--color-brass-bright)"
            stopOpacity="0.2"
          />
          <stop
            offset="1"
            stopColor="var(--color-brass-bright)"
            stopOpacity="0"
          />
        </linearGradient>
        <linearGradient id="skyline-fade" x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0.55"
            stopColor="var(--color-obsidian)"
            stopOpacity="0"
          />
          <stop
            offset="1"
            stopColor="var(--color-obsidian)"
            stopOpacity="0.97"
          />
        </linearGradient>
      </defs>

      {BEAMS.map(([dx, dir], i) => {
        const x = CX + dx * W;
        const tip = x + dir * W * 0.25;
        return (
          <polygon
            key={dx}
            className="skyline-beam"
            style={{
              transformOrigin: `${x}px ${H}px`,
              animationDelay: `${-i * 5}s`,
            }}
            points={`${x - 6},${H} ${x + 6},${H} ${tip + 60},0 ${tip - 60},0`}
            fill="url(#skyline-beam)"
          />
        );
      })}

      <g opacity="0.7">
        {FAR.map((t) => (
          <TowerShape key={t.outline} t={t} />
        ))}
      </g>
      {NEAR.map((t) => (
        <TowerShape key={t.outline} t={t} />
      ))}
      <TowerShape t={CENTRAL} />

      <rect width={W} height={H} fill="url(#skyline-fade)" />
    </svg>
  );
}
