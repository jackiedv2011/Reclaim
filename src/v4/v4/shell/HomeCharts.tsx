// Home's two Mercury charts, drawn in the enclosing .hue-* colour (falling back to the chart tokens) so they follow dark mode: 24's balance area chart (flat
// --chart-1 line over a pale fill of the same colour, month axis under a hairline) and 48's three-bar "Last 3 months"
// mini chart (earlier months are history in --chart-2, the latest is --chart-1; an empty month is a baseline).
import { useId } from 'react';
import { money } from '../../format';

/** Points sit at the centre of each month's axis column; the line runs flat to both card edges, as Mercury's does. */
export function AreaChart({ values, labels, title }: { values: number[]; labels: string[]; title: string }) {
  const id = useId();
  const W = 472, H = 236, n = values.length;
  const max = Math.max(...values) * 1.12 || 1;
  const pts = values.map((v, i) => [((i + 0.5) / n) * W, H - (v / max) * H] as const);
  const line = `M0 ${pts[0][1]} ${pts.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')} L${W} ${pts[n - 1][1]}`;
  return (
    <div className="h-chart">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={title}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--hue, var(--chart-1))', stopOpacity: 0.14 }} />
            <stop offset="1" style={{ stopColor: 'var(--hue, var(--chart-1))', stopOpacity: 0.02 }} />
          </linearGradient>
        </defs>
        <path className="h-area" d={`${line} L${W} ${H} L0 ${H}z`} fill={`url(#${id})`} />
        <path className="h-line" pathLength={1} d={line} fill="none" style={{ stroke: 'var(--hue, var(--chart-1))' }} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="h-axis" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
        {labels.map((l, i) => <span key={i}>{l}</span>)}
      </div>
    </div>
  );
}

export function MiniBars({ values, labels, title, currency }: { values: number[]; labels: string[]; title: string; currency: string }) {
  const W = 126, H = 52, w = W / values.length, max = Math.max(...values) || 1;
  return (
    <svg className="h-bars" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: ${labels.map((l, i) => `${l} ${money(values[i], currency)}`).join(', ')}`}>
      {values.map((v, i) => {
        const h = v ? Math.max(4, (v / max) * (H - 1)) : 0;
        const last = i === values.length - 1; // ledger ink: a pale bar with an ink cap, never a solid block
        return (
          <g key={i}>
            <title>{labels[i]}</title>
            {h > 0
              ? <>
                  <rect x={i * w + 0.5} y={H - h} width={w - 1} height={h} style={{ fill: last ? 'var(--hue-tint, var(--chart-2))' : 'var(--chart-2)' }} />
                  {last && <rect x={i * w + 0.5} y={H - h} width={w - 1} height={2} style={{ fill: 'var(--hue, var(--chart-1))' }} />}
                </>
              : <path d={`M${i * w + 0.5} ${H - 0.75}H${(i + 1) * w - 0.5}`} style={{ stroke: 'var(--chart-2)' }} strokeWidth="1.5" />}
          </g>
        );
      })}
    </svg>
  );
}
