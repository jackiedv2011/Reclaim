// Home's two Mercury charts: 24's balance area chart (flat indigo line, pale gradient fill, month axis under a hairline)
// and 48's three-bar "Last 3 months" mini chart (pale gradient bars with an indigo top line; an empty month is a baseline).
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
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e3e6fb" /><stop offset="1" stopColor="#fbfbff" /></linearGradient></defs>
        <path d={`${line} L${W} ${H} L0 ${H}z`} fill={`url(#${id})`} />
        <path d={line} fill="none" stroke="#7083ee" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="h-axis" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
        {labels.map((l, i) => <span key={i}>{l}</span>)}
      </div>
    </div>
  );
}

export function MiniBars({ values, labels, title }: { values: number[]; labels: string[]; title: string }) {
  const id = useId();
  const W = 126, H = 52, w = W / values.length, max = Math.max(...values) || 1;
  return (
    <svg className="h-bars" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: ${labels.map((l, i) => `${l} ${values[i] / 100}`).join(', ')}`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#eceefb" /><stop offset="1" stopColor="#fbfbff" /></linearGradient></defs>
      {values.map((v, i) => {
        const h = v ? Math.max(4, (v / max) * (H - 1)) : 0;
        return (
          <g key={i}>
            <title>{labels[i]}</title>
            {h > 0 && <rect x={i * w} y={H - h} width={w} height={h} fill={`url(#${id})`} />}
            <path d={`M${i * w + 0.5} ${h ? H - h + 0.75 : H - 0.75}H${(i + 1) * w - 0.5}`} stroke={h ? '#b9b7d3' : '#9aa5f0'} strokeWidth="1.5" />
          </g>
        );
      })}
    </svg>
  );
}
