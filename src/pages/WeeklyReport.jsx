import React, { useState } from 'react';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, Cell, LabelList, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { WEEKS, weekStats, CHANNELS, COLORS, FF_MEAN, MENTIONS_MEAN, TRENDS_MEAN, fmt, fmt1, fmtShort, fmtMedium, pct } from '../lib/data.js';
import { RECOMMENDATIONS } from '../lib/recommendations.js';
import { Card, KpiTile, DataBadge, Badges, Select, EventList, ChartTooltip, Icon } from '../components/ui.jsx';
import { RecommendationCard } from './Recommendations.jsx';
import { DASH, GRID, AXIS, LEGEND, eventLines } from '../lib/chartKit.jsx';

export default function WeeklyReport() {
  const complete = WEEKS.filter((w) => !w.partial);
  const [key, setKey] = useState(complete[complete.length - 1].key);
  const w = WEEKS.find((x) => x.key === key);
  const prevW = WEEKS[w.index - 1];
  const s = weekStats(w);
  const p = prevW ? weekStats(prevW) : null;
  const rel = (a, b) => (b ? a / b - 1 : null);

  const daily = w.days.map((d) => ({
    date: d.date,
    pedestrians: d.partial ? null : Math.round((d.total / FF_MEAN) * 100),
    mentions: Math.round((d.mentions / MENTIONS_MEAN) * 100),
    trends: Math.round((d.trends / TRENDS_MEAN) * 100),
    rawPed: d.total, rawMentions: d.mentions, rawTrends: d.trends
  }));
  const channelBars = CHANNELS.map((c) => ({ id: c.id, name: c.name, value: s.channels[c.id], color: c.color })).sort((a, b) => b.value - a.value);
  const top3 = RECOMMENDATIONS.filter((r) => r.priority === 'High').slice(0, 3);
  const busiest = w.days.filter((d) => !d.partial).reduce((a, b) => (b.total > a.total ? b : a));

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-end justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <Select label="Week" value={key} onChange={setKey} options={WEEKS.map((x) => ({ value: x.key, label: `${x.label}${x.partial ? ' (incomplete)' : ''}` }))} />
        <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg bg-navy-800 px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-navy-900">
          <Icon name="download" />Export as PDF
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">Münster Puls · Weekly Report</div>
        <h2 className="mt-1 text-[22px] font-semibold tracking-tight">Week {w.label}{w.partial ? ' (incomplete)' : ''}</h2>
        <p className="mt-1 text-[13.5px] text-slate-600">
          {fmt(s.pedestrians)} pedestrians on Ludgeristraße ({pct(rel(s.pedestriansPerDay, p?.pedestriansPerDay), 0)} per day vs. previous week), busiest day {fmtMedium(busiest.date)} with {fmt(busiest.total)}.
          {' '}{fmt(s.mentions)} mentions (simulated) and an average search interest of {s.trends.toFixed(0)}. Weather: Ø {fmt1(s.tMean)} °C, {fmt1(s.precip)} mm rain on {s.rainyDays} days, {fmt1(s.sunshine)} h of sunshine.
        </p>
        <div className="mt-2"><Badges real="Real: pedestrians, trends, weather, events" sim="Simulated: mentions, sentiment" /></div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiTile label="Pedestrians" color={COLORS.footfall} value={fmt(s.pedestrians)} badge={<DataBadge />}
          deltas={[{ value: rel(s.pedestriansPerDay, p?.pedestriansPerDay), label: 'per day vs. previous week' }]} />
        <KpiTile label="Total mentions" color={COLORS.mentions} value={fmt(s.mentions)} badge={<DataBadge simulated />}
          deltas={[{ value: rel(s.mentionsPerDay, p?.mentionsPerDay), label: 'per day vs. previous week' }]} />
        <KpiTile label="Google search interest (Ø)" color={COLORS.trends} value={s.trends.toFixed(0)} unit="/ 100" badge={<DataBadge />}
          deltas={[{ value: rel(s.trends, p?.trends), label: 'vs. previous week' }]} />
        <KpiTile label="Weather (Ø)" value={fmt1(s.tMean)} unit="°C" badge={<DataBadge />} note={`${fmt1(s.precip)} mm rain · ${fmt1(s.sunshine)} h sun`} />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <Card title="Daily development" subtitle="Indexed to the period average (= 100)" badges={<Badges real="Real" sim="Simulated: mentions" />}>
            <div className="h-[290px]">
              <ResponsiveContainer>
                <LineChart data={daily} margin={{ top: 4, right: 16, bottom: 18, left: 0 }}>
                  <CartesianGrid {...GRID} />
                  <XAxis dataKey="date" tickFormatter={fmtShort} interval={0} {...AXIS} label={{ value: 'Date', position: 'insideBottom', offset: -10 }} />
                  <YAxis {...AXIS} width={48} label={{ value: 'Index (Ø = 100)', angle: -90, position: 'insideLeft', offset: 10, style: { textAnchor: 'middle' } }} />
                  <Tooltip content={<ChartTooltip labelFormatter={fmtMedium}
                    valueFormatter={(v, pp, row) => pp.dataKey === 'pedestrians' ? `${fmt(row.rawPed)} (${v})` : pp.dataKey === 'mentions' ? `${fmt(row.rawMentions)} (${v})` : `${row.rawTrends} (${v})`} />} />
                  <Legend {...LEGEND} />
                  {eventLines('date', w.days.map((d) => d.date))}
                  <Line dataKey="pedestrians" name="Pedestrians (real)" stroke={COLORS.footfall} strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
                  <Line dataKey="trends" name="Google Trends (real)" stroke={COLORS.trends} strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
                  <Line dataKey="mentions" name="Mentions (simulated)" stroke={COLORS.mentions} strokeWidth={2} strokeDasharray={DASH} dot={{ r: 3 }} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
        <div className="xl:col-span-5">
          <Card title="Mentions by channel" subtitle="Week total" badges={<DataBadge simulated />}>
            <div className="h-[290px]">
              <ResponsiveContainer>
                <BarChart data={channelBars} layout="vertical" margin={{ top: 0, right: 52, bottom: 16, left: 8 }}>
                  <CartesianGrid horizontal={false} stroke="#e6e9ee" />
                  <XAxis type="number" {...AXIS} label={{ value: 'Mentions', position: 'insideBottom', offset: -10 }} />
                  <YAxis type="category" dataKey="name" width={130} {...AXIS} interval={0} />
                  <Bar dataKey="value" barSize={14} radius={[0, 4, 4, 0]} isAnimationActive={false}>
                    {channelBars.map((b) => <Cell key={b.id} fill={b.color} fillOpacity={0.55} stroke={b.color} strokeDasharray="4 3" />)}
                    <LabelList dataKey="value" position="right" formatter={fmt} stroke="none" style={{ fontSize: 12, fill: '#334155' }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card title="Anomalies this week" subtitle="More than 2 standard deviations from the expected footfall" badges={<DataBadge />}>
          {s.anomalies.length ? (
            <ul className="divide-y divide-slate-100 text-[13.5px]">
              {s.anomalies.map((a) => (
                <li key={a.date} className="py-2"><b>{fmtMedium(a.date)}</b>: {fmt(a.actual)} pedestrians vs. {fmt(a.expected)} expected ({pct(a.diffPct, 0)}, z = {a.z.toFixed(1)})</li>
              ))}
            </ul>
          ) : <p className="text-[13.5px] text-slate-600">No anomalies: footfall stayed within the expected range every day.</p>}
        </Card>
        <Card title="Events this week" badges={<DataBadge label="Real events" />}>
          <EventList events={s.events} empty="No events this week." />
        </Card>
      </div>

      <div className="print-break space-y-3">
        <h2 className="text-[16px] font-semibold">Top 3 recommendations</h2>
        {top3.map((r, i) => <RecommendationCard key={r.id} r={r} index={i} />)}
      </div>
    </div>
  );
}
