interface VaultDoorProps {
  className?: string;
}

// Locking-bolt angles around the door rim (degrees)
const BOLTS = Array.from({ length: 12 }, (_, i) => i * 30);
// Handle spokes
const SPOKES = [0, 60, 120, 180, 240, 300];

/**
 * Closed vault door for empty states: stepped jamb, round door with
 * locking bolts and a six-spoke wheel. Original geometry, decorative.
 */
export function VaultDoor({ className = "" }: VaultDoorProps) {
  const cx = 100;
  const cy = 100;

  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      {/* Stepped jamb */}
      <path
        d="M14 196V40h12V26h12V14h124v12h12v14h12v156"
        fill="none"
        stroke="var(--color-brass-aged)"
        strokeWidth="1.5"
      />
      <path
        d="M24 196V48h12V34h12V24h104v10h12v14h12v148"
        fill="none"
        stroke="var(--color-brass-line)"
      />
      <path d="M6 196h188" stroke="var(--color-brass-aged)" strokeWidth="1.5" />

      {/* Door */}
      <circle
        cx={cx}
        cy={cy}
        r="62"
        fill="var(--color-marble)"
        stroke="var(--color-brass)"
        strokeWidth="2"
      />
      <circle
        cx={cx}
        cy={cy}
        r="54"
        fill="none"
        stroke="var(--color-brass-aged)"
      />
      {BOLTS.map((a) => {
        const rad = (a * Math.PI) / 180;
        return (
          <circle
            key={a}
            cx={cx + Math.cos(rad) * 58}
            cy={cy + Math.sin(rad) * 58}
            r="2.2"
            fill="var(--color-brass-aged)"
          />
        );
      })}

      {/* Wheel */}
      <g stroke="var(--color-brass)" strokeWidth="2.5">
        {SPOKES.map((a) => {
          const rad = (a * Math.PI) / 180;
          return (
            <line
              key={a}
              x1={cx}
              y1={cy}
              x2={cx + Math.cos(rad) * 30}
              y2={cy + Math.sin(rad) * 30}
            />
          );
        })}
      </g>
      <circle
        cx={cx}
        cy={cy}
        r="30"
        fill="none"
        stroke="var(--color-brass-aged)"
        strokeDasharray="2 4"
      />
      <circle cx={cx} cy={cy} r="9" fill="var(--color-brass)" />
      <circle cx={cx} cy={cy} r="4" fill="var(--color-obsidian-deep)" />
    </svg>
  );
}
