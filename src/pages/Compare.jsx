import React, { useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import {
  days, byDate, WEEKS, weekStats, CHANNELS, COLORS, fmt, fmt1, fmtMedium, fmtLong, weatherLabel, WEEKDAYS_SHORT, LAST_FULL
} from '../lib/data.js';
import { Card, Badges, DataBadge, Segmented, Select, Delta, EventList } from '../components/ui.jsx';
import { GRID, AXIS, LEGEND } from '../lib/chartKit.jsx';

const A_COLOR = COLORS.footfall;
const B_COLOR = COLORS.mentions;

function dayStats(d) {
  return {
    label: fmtMedium(d.date) + (d.partial ? ' (partial)' : ''),
    pedestrians: d.total, mentions: d.mentions, trends: d.trends,
    tMean: d.weather.tMean, precip: d.weather.precip, sunshine: d.weather.sunshine, weatherText: weatherLabel(d.weather),
    channels: Object.fromEntries(CHANNELS.map((c) => [c.id, d.channels[c.id].value])),
    sentiment: d.sentiment, events: d.events
  };
}

// abs = show the absolute difference (for °C, mm, h, points) instead of a percentage
function Row({ label, a, b, fmtFn = fmt, badge, unit = '', abs = false }) {
  const diff = b - a;
  return (
    <tr className="border-b border-slate-100">
      <td className="py-2 pr-3 text-slate-700">{label} {badge}</td>
      <td className="py-2 pr-3 text-right font-semibold tabular">{fmtFn(a)}{unit}</td>
      <td className="py-2 pr-3 text-right font-semibold tabular">{fmtFn(b)}{unit}</td>
      <td className="py-2 text-right tabular">
        {abs ? <span className="font-semibold text-slate-700">{diff > 0 ? '+' : diff < 0 ? '−' : '±'}{fmtFn(Math.abs(diff))}{unit}</span> : <Delta value={a ? b / a - 1 : null} />}
      </td>
    </tr>
  );
}

export default function Compare() {
  const [mode, setMode] = useState('day');
  const [dayA, setDayA] = useState(days[byDate[LAST_FULL].idx - 7].date);
  const [dayB, setDayB] = useState(LAST_FULL);
  const [weekA, setWeekA] = useState(WEEKS[WEEKS.length - 3].key);
  const [weekB, setWeekB] = useState(WEEKS[WEEKS.length - 2].key);

  const isDay = mode === 'day';
  const wA = WEEKS.find((w) => w.key === weekA), wB = WEEKS.find((w) => w.key === weekB);
  const A = isDay ? dayStats(byDate[dayA]) : { label: `Week ${wA.label}`, ...normWeek(weekStats(wA)) };
  const B = isDay ? dayStats(byDate[dayB]) : { label: `Week ${wB.label}`, ...normWeek(weekStats(wB)) };
  const unitLabel = isDay ? '' : ' per day (Ø)';

  // chart: hourly profile (days) or daily profile by weekday (weeks)
  const chart = isDay
    ? Array.from({ length: 24 }, (_, h) => ({ x: `${String(h).padStart(2, '0')}:00`, a: byDate[dayA].hourly[h], b: byDate[dayB].hourly[h] }))
    : [1, 2, 3, 4, 5, 6, 0].map((dow) => ({
      x: WEEKDAYS_SHORT[dow],
      a: wA.days.find((d) => d.dow === dow)?.total ?? null,
      b: wB.days.find((d) => d.dow === dow)?.total ?? null
    }));

  const dayOptions = days.map((d) => ({ value: d.date, label: fmtMedium(d.date) + (d.partial ? ' (partial)' : '') }));
  const weekOptions = WEEKS.map((w) => ({ value: w.key, label: w.label + (w.partial ? ' (incomplete)' : '') }));

  return (
    <div className="space-y-5">
      <Card>
        <div className="flex flex-wrap items-end gap-4">
          <Segmented value={mode} onChange={setMode} options={[{ value: 'day', label: 'Compare two days' }, { value: 'week', label: 'Compare two weeks' }]} />
          {isDay ? (
            <>
              <Select label="Day A" value={dayA} onChange={setDayA} options={dayOptions} />
              <Select label="Day B" value={dayB} onChange={setDayB} options={dayOptions} />
            </>
          ) : (
            <>
              <Select label="Week A" value={weekA} onChange={setWeekA} options={weekOptions} />
              <Select label="Week B" value={weekB} onChange={setWeekB} options={weekOptions} />
            </>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <Card title="Key figures" subtitle={`A = ${A.label} · B = ${B.label}`} badges={<Badges real sim />}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-[13.5px]">
                <thead><tr className="border-b border-slate-200 text-left text-[11.5px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="py-2 pr-3">Metric</th><th className="py-2 pr-3 text-right" style={{ color: A_COLOR }}>A</th><th className="py-2 pr-3 text-right" style={{ color: B_COLOR }}>B</th><th className="py-2 text-right">B vs. A</th></tr></thead>
                <tbody>
                  <Row label={`Pedestrians${unitLabel}`} a={A.pedestrians} b={B.pedestrians} badge={<DataBadge />} />
                  <Row label={`Total mentions${unitLabel}`} a={A.mentions} b={B.mentions} badge={<DataBadge simulated />} />
                  <Row label="Google search interest (Ø)" a={A.trends} b={B.trends} fmtFn={fmt1} badge={<DataBadge />} />
                  <Row label="Net sentiment (pts)" a={Math.round((A.sentiment.pos - A.sentiment.neg) * 100)} b={Math.round((B.sentiment.pos - B.sentiment.neg) * 100)} badge={<DataBadge simulated />} abs />
                  <tr><td colSpan={4} className="pt-4 pb-1 text-[11.5px] font-semibold uppercase tracking-wide text-slate-500">Weather <DataBadge /></td></tr>
                  <Row label="Temperature (Ø)" a={A.tMean} b={B.tMean} fmtFn={fmt1} unit=" °C" abs />
                  <Row label={`Precipitation${isDay ? '' : ' (total)'}`} a={A.precip} b={B.precip} fmtFn={fmt1} unit=" mm" abs />
                  <Row label={`Sunshine${isDay ? '' : ' (total)'}`} a={A.sunshine} b={B.sunshine} fmtFn={fmt1} unit=" h" abs />
                  <tr><td colSpan={4} className="pt-4 pb-1 text-[11.5px] font-semibold uppercase tracking-wide text-slate-500">Channels{unitLabel} <DataBadge simulated /></td></tr>
                  {CHANNELS.map((c) => (
                    <Row key={c.id} label={<span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: c.color }} />{c.name}</span>} a={A.channels[c.id]} b={B.channels[c.id]} />
                  ))}
                </tbody>
              </table>
            </div>
            {isDay && <p className="mt-2 text-[12.5px] text-slate-600">Weather: A {A.weatherText}, B {B.weatherText}.</p>}
          </Card>
        </div>
        <div className="space-y-5 xl:col-span-5">
          <Card title={isDay ? 'Pedestrians per hour' : 'Pedestrians per day'} subtitle={isDay ? 'Hourly profile of both days' : 'Both weeks by weekday'} badges={<DataBadge />}>
            <div className="h-[280px]">
              <ResponsiveContainer>
                <LineChart data={chart} margin={{ top: 4, right: 12, bottom: 18, left: 0 }}>
                  <CartesianGrid {...GRID} />
                  <XAxis dataKey="x" {...AXIS} interval={isDay ? 2 : 0} label={{ value: isDay ? 'Hour' : 'Weekday', position: 'insideBottom', offset: -10 }} />
                  <YAxis {...AXIS} width={52} tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 100) / 10}k` : v)} label={{ value: 'Pedestrians', angle: -90, position: 'insideLeft', offset: 10, style: { textAnchor: 'middle' } }} />
                  <Tooltip content={({ active, payload, label }) => active && payload?.length ? (
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12.5px] shadow-lg">
                      <div className="mb-1 font-semibold">{label}</div>
                      {payload.map((p) => <div key={p.dataKey} className="flex justify-between gap-4"><span style={{ color: p.stroke }}>{p.name}</span><b className="tabular">{fmt(p.value)}</b></div>)}
                    </div>) : null} />
                  <Legend {...LEGEND} />
                  <Line dataKey="a" name={`A: ${A.label}`} stroke={A_COLOR} strokeWidth={2} dot={false} />
                  <Line dataKey="b" name={`B: ${B.label}`} stroke={B_COLOR} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card title="Events" badges={<DataBadge label="Real events" />}>
            <div className="text-[12px] font-semibold uppercase tracking-wide" style={{ color: A_COLOR }}>A · {A.label}</div>
            <EventList events={A.events} empty="No events." />
            <div className="mt-3 text-[12px] font-semibold uppercase tracking-wide" style={{ color: B_COLOR }}>B · {B.label}</div>
            <EventList events={B.events} empty="No events." />
          </Card>
        </div>
      </div>
      {isDay && <p className="text-[12px] text-slate-500">A: {fmtLong(dayA)} · B: {fmtLong(dayB)}</p>}
    </div>
  );
}

// weekly totals → per-day averages so incomplete weeks stay comparable
function normWeek(s) {
  const n = s.mentions / s.mentionsPerDay;
  return {
    pedestrians: s.pedestriansPerDay, mentions: s.mentionsPerDay, trends: s.trends,
    tMean: s.tMean, precip: s.precip, sunshine: s.sunshine,
    channels: Object.fromEntries(Object.entries(s.channels).map(([k, v]) => [k, v / n])),
    sentiment: s.sentiment, events: s.events
  };
}
