import React from 'react';
import { fmtMedium, fmt, COLORS } from '../lib/data.js';
import { EVENT_TYPE_LABEL } from '../data/events.js';

// ---------- monochrome icons ----------
const PATHS = {
  overview: 'M4 4h7v8H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 14h7v6H4z',
  channels: 'M4 6h16M4 12h16M4 18h10',
  insights: 'M4 19V5M4 19h16M8 15l3-4 3 2 5-6',
  compare: 'M8 4v16M16 4v16M4 8h8M12 16h8',
  forecast: 'M4 18l5-6 4 3 7-9M15 6h5v5',
  recommendations: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z',
  report: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  methodology: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v6M12 7.5v.5',
  chevron: 'M9 6l6 6-6 6',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14'
};
export function Icon({ name, className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

// ---------- badges ----------
export function DataBadge({ simulated, label }) {
  return simulated ? (
    <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-dashed border-accent-600 bg-accent-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-accent-700">
      {label || 'Simulated'}
    </span>
  ) : (
    <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-leaf-700/40 bg-leaf-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-leaf-700">
      {label || 'Real data'}
    </span>
  );
}
export function Badges({ real, sim }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {real && <DataBadge simulated={false} label={typeof real === 'string' ? real : undefined} />}
      {sim && <DataBadge simulated label={typeof sim === 'string' ? sim : undefined} />}
    </div>
  );
}

// ---------- card ----------
export function Card({ title, subtitle, badges, actions, children, className = '' }) {
  return (
    <section className={`print-avoid rounded-xl border border-slate-200 bg-white p-5 ${className}`}>
      {(title || badges || actions) && (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h2 className="text-[15px] font-semibold text-slate-900">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-[13px] text-slate-500">{subtitle}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">{badges}{actions}</div>
        </header>
      )}
      {children}
    </section>
  );
}

// ---------- KPI tile ----------
export function Delta({ value, label }) {
  if (value == null || Number.isNaN(value)) return <span className="text-slate-500">–</span>;
  const up = value > 0.005, down = value < -0.005;
  const cls = up ? 'text-leaf-700' : down ? 'text-[#b2412b]' : 'text-slate-500';
  const arrow = up ? '▲' : down ? '▼' : '■';
  return (
    <span className="tabular">
      <span className={`font-semibold ${cls}`}>{arrow} {Math.abs(value * 100).toFixed(Math.abs(value) < 0.1 ? 1 : 0)}%</span>
      {label && <span className="text-slate-500"> {label}</span>}
    </span>
  );
}
export function KpiTile({ label, value, unit, deltas = [], badge, note, color }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 text-[13px] font-medium text-slate-600">
          {color && <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />}
          {label}
        </div>
        {badge}
      </div>
      <div className="mt-2 text-[30px] font-semibold leading-tight tracking-tight text-slate-900 tabular">
        {value}{unit && <span className="ml-1 text-base font-medium text-slate-500">{unit}</span>}
      </div>
      <div className="mt-1 space-y-0.5 text-[12.5px]">
        {deltas.map((d, i) => <div key={i}><Delta value={d.value} label={d.label} /></div>)}
        {note && <div className="text-slate-500">{note}</div>}
      </div>
    </div>
  );
}

// ---------- statement / insight text ----------
export function Statement({ children, tone = 'neutral' }) {
  const border = tone === 'warn' ? 'border-accent-600' : 'border-navy-700';
  return <p className={`mt-4 border-l-2 ${border} bg-slate-50 px-3 py-2 text-[13.5px] leading-relaxed text-slate-700`}>{children}</p>;
}

// ---------- sentiment bar ----------
export function SentimentBar({ pos, neu, neg, height = 'h-2.5' }) {
  return (
    <div className={`flex ${height} w-full gap-[2px] overflow-hidden rounded`} role="img" aria-label={`Positive ${Math.round(pos * 100)}%, neutral ${Math.round(neu * 100)}%, negative ${Math.round(neg * 100)}%`}>
      <span style={{ width: `${pos * 100}%`, background: COLORS.positive }} />
      <span style={{ width: `${neu * 100}%`, background: COLORS.neutral }} />
      <span style={{ width: `${neg * 100}%`, background: COLORS.negative }} />
    </div>
  );
}
export function SentimentLegend() {
  return (
    <div className="mt-2 flex gap-4 text-[12px] text-slate-600">
      {[['Positive', COLORS.positive], ['Neutral', COLORS.neutral], ['Negative', COLORS.negative]].map(([l, c]) => (
        <span key={l} className="inline-flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: c }} />{l}</span>
      ))}
    </div>
  );
}

// ---------- events ----------
export function EventList({ events, selected, empty = 'No events.' }) {
  if (!events.length) return <p className="text-[13px] text-slate-500">{empty}</p>;
  return (
    <ul className="divide-y divide-slate-100">
      {events.map((e, i) => (
        <li key={e.date + i} className="flex gap-3 py-2.5">
          <div className={`w-[86px] shrink-0 text-[12.5px] tabular ${e.date === selected ? 'font-semibold text-navy-800' : 'text-slate-500'}`}>{fmtMedium(e.date)}</div>
          <div className="min-w-0">
            <div className="text-[13.5px] font-medium text-slate-900">{e.title}</div>
            <div className="text-[12px] text-slate-500">{EVENT_TYPE_LABEL[e.type]} · Source: {e.source}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}

// ---------- chart tooltip ----------
export function ChartTooltip({ active, payload, label, labelFormatter, valueFormatter, extra }) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0].payload;
  return (
    <div className="min-w-[180px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12.5px] shadow-lg">
      <div className="mb-1 font-semibold text-slate-900">{labelFormatter ? labelFormatter(label, row) : label}</div>
      {payload.filter((p) => p.value != null).map((p) => (
        <div key={p.dataKey} className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <i className="inline-block h-[3px] w-3 rounded" style={{ background: p.color || p.stroke || p.fill }} />{p.name}
          </span>
          <b className="tabular text-slate-900">{valueFormatter ? valueFormatter(p.value, p, row) : fmt(p.value)}</b>
        </div>
      ))}
      {extra && extra(row)}
    </div>
  );
}

// ---------- small select ----------
export function Select({ value, onChange, options, label }) {
  return (
    <label className="inline-flex flex-col text-[11px] font-semibold uppercase tracking-wide text-slate-500">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="mt-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[13.5px] font-medium normal-case tracking-normal text-slate-900 focus:border-navy-700 focus:outline-none">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

export function Segmented({ value, onChange, options }) {
  return (
    <div className="inline-flex overflow-hidden rounded-lg border border-slate-300">
      {options.map((o) => (
        <button key={o.value} onClick={() => onChange(o.value)}
          className={`px-3 py-1.5 text-[13px] ${value === o.value ? 'bg-navy-800 font-semibold text-white' : 'bg-white text-slate-700 hover:bg-slate-50'}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function PriorityTag({ p }) {
  const cls = p === 'High' ? 'bg-navy-800 text-white' : p === 'Medium' ? 'bg-navy-100 text-navy-800' : 'bg-slate-100 text-slate-700';
  return <span className={`rounded px-2 py-0.5 text-[11.5px] font-semibold ${cls}`}>{p} priority</span>;
}
