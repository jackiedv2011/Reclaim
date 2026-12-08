// Home's Mercury balance area chart, drawn in the enclosing .hue-* colour (falling back to the chart tokens) so it follows dark mode:
// a flat --chart-1 line over a pale fill of the same colour, month axis under a hairline.
import { useId } from 'react';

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
