import React, { useState } from 'react';
import {
  ResponsiveContainer, BarChart, Bar, Cell, LabelList, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ScatterChart, Scatter,
  ReferenceLine, LineChart, Line, ZAxis
} from 'recharts';
import {
  CORRELATIONS, LAGS, WEATHER_EFFECT, EVENT_EFFECTS, EVENT_SUMMARY, WEEKDAY_PATTERN, HEATMAP, ANOMALIES, fullDays, days, COLORS,
  CHANNELS, channelById, fmt, fmtShort, fmtMedium, pct, corrWords, MODEL
} from '../lib/data.js';
import { Card, Badges, DataBadge, Statement, ChartTooltip, Select } from '../components/ui.jsx';
import { DASH, GRID, AXIS, LEGEND, eventLines } from '../lib/chartKit.jsx';

const nameOf = (id) => id === 'mentions' ? 'All mentions (total)' : channelById(id).name;

function CorrelationRanking() {
  const data = CORRELATIONS.map((c) => ({ ...c, r: +c.r.toFixed(2) }));
  const top = CORRELATIONS[0], bottom = CORRELATIONS[CORRELATIONS.length - 1];
  return (
    <Card title="Correlation ranking: pedestrians vs. each channel" subtitle="Pearson correlation of daily values over all complete days (−1 to +1)"
      badges={<Badges real="Real: pedestrians, Google Trends" sim="Simulated: other channels" />}>
      <div className="h-[360px]">
        <ResponsiveContainer>
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 48, bottom: 16, left: 8 }}>
            <CartesianGrid horizontal={false} stroke="#e6e9ee" />
            <XAxis type="number" domain={[-1, 1]} ticks={[-1, -0.5, 0, 0.5, 1]} {...AXIS} label={{ value: 'Correlation coefficient r', position: 'insideBottom', offset: -10 }} />
            <YAxis type="category" dataKey="name" width={160} {...AXIS} interval={0} />
            <ReferenceLine x={0} stroke="#94a3b8" />
            <Tooltip cursor={{ fill: '#f1f4f9' }} content={<ChartTooltip labelFormatter={(l) => l} valueFormatter={(v, p, row) => `${v.toFixed(2)} ${row.simulated ? '(simulated)' : '(real)'}`} />} />
            <Bar dataKey="r" name="r" barSize={16}>
              {data.map((c) => <Cell key={c.id} fill={c.color} fillOpacity={c.simulated ? 0.5 : 0.9} stroke={c.color} strokeDasharray={c.simulated ? '4 3' : undefined} />)}
              <LabelList dataKey="r" position="right" stroke="none" style={{ fontSize: 12, fill: '#334155' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <Statement>
        {top.name} moves most closely with footfall ({corrWords(top.r)}, r = {top.r.toFixed(2)}); {bottom.name} the least (r = {bottom.r.toFixed(2)}).
        {' '}The only real online signal, Google Trends, shows {corrWords(CORRELATIONS.find((c) => c.id === 'google-trends').r)}: people search for Münster for many reasons (football, TV, university), not only before a city visit.
        {' '}Note: correlations of simulated channels reflect the assumptions of the simulation, not real behaviour.
      </Statement>
    </Card>
  );
}

function WeatherEffects() {
  const w = WEATHER_EFFECT;
  const tiles = [
    ['Rain', pct(w.perMmRain, 1), 'footfall per mm of rain'],
    ['Sunshine', pct(w.perSunHour, 1), 'footfall per hour of sunshine'],
    ['Temperature', pct(w.perDegree, 1), 'footfall per °C'],
    ['Rainy vs. dry days', `${w.rainyResidualPct.toFixed(1)}% / ${w.dryResidualPct >= 0 ? '+' : ''}${w.dryResidualPct.toFixed(1)}%`, `deviation from expectation (${w.rainyDays.length} rainy, ${w.dryDays.length} dry days)`]
  ];
  const rainHurts = w.rainyResidualPct < w.dryResidualPct;
  return (
    <Card title="Weather effects" subtitle="Footfall after removing weekday, Christmas-market and trend effects, compared with real weather" badges={<DataBadge label="Real data" />}>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="h-[300px]">
          <ResponsiveContainer>
            <ScatterChart margin={{ top: 8, right: 16, bottom: 24, left: 4 }}>
              <CartesianGrid stroke="#e6e9ee" />
              <XAxis type="number" dataKey="precip" name="Rain" unit=" mm" {...AXIS} label={{ value: 'Daily precipitation (mm)', position: 'insideBottom', offset: -12 }} />
              <YAxis type="number" dataKey="residualPct" name="Deviation" tickFormatter={(v) => `${Math.round(v)}%`} {...AXIS} width={56} label={{ value: 'Deviation from expected footfall (%)', angle: -90, position: 'insideLeft', offset: 8, style: { textAnchor: 'middle' } }} />
              <ZAxis range={[60, 60]} />
              <ReferenceLine y={0} stroke="#94a3b8" />
              <Tooltip content={({ active, payload }) => active && payload?.length ? (
                <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12.5px] shadow-lg">
                  <div className="font-semibold">{fmtMedium(payload[0].payload.date)}</div>
                  <div>Rain: {payload[0].payload.precip.toFixed(1)} mm · Sun: {payload[0].payload.sunshine.toFixed(1)} h</div>
                  <div>Deviation: {payload[0].payload.residualPct.toFixed(1)}%</div>
                </div>) : null} />
              <Scatter data={w.points} fill={COLORS.footfall} fillOpacity={0.75} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 content-start gap-3">
          {tiles.map(([l, v, n]) => (
            <div key={l} className="rounded-lg border border-slate-200 p-3">
              <div className="text-[12.5px] text-slate-600">{l}</div>
              <div className="text-[22px] font-semibold tabular">{v}</div>
              <div className="text-[12px] text-slate-500">{n}</div>
            </div>
          ))}
          <div className="col-span-2 text-[12px] text-slate-500">Model fit: R² {MODEL.r2.toFixed(2)} without weather, {w.r2Weather.toFixed(2)} with weather. Effects come from a log-linear regression over {fullDays.length} days and are indicative only.</div>
        </div>
      </div>
      <Statement>
        {rainHurts
          ? `Rain keeps people away: on rainy days footfall was ${Math.abs(w.rainyResidualPct - w.dryResidualPct).toFixed(1)} percentage points lower relative to expectation than on dry days.`
          : `In this period rain did not reduce footfall noticeably: rainy days were not below dry days once weekday and season are taken into account.`}
        {' '}Weather explains only a small part of the variation (R² rises from {MODEL.r2.toFixed(2)} to {w.r2Weather.toFixed(2)}); weekday and the Christmas markets matter far more. With only {fullDays.length} days in late autumn, weather effects should be re-checked with more data.
      </Statement>
    </Card>
  );
}

function LagAnalysis() {
  const [id, setId] = useState('reviews');
  const lag = LAGS.find((l) => l.id === id);
  const options = LAGS.map((l) => ({ value: l.id, label: nameOf(l.id) }));
  const color = id === 'mentions' ? COLORS.mentions : channelById(id).color;
  const sim = id !== 'google-trends';
  const lag7 = lag.rows[7].r;
  return (
    <Card title="Lag analysis" subtitle="Correlation between footfall on day t and the channel on day t + k (k = 0 to 7 days)"
      badges={sim ? <Badges real="Real: pedestrians" sim="Simulated: channel" /> : <DataBadge />}
      actions={<Select label="Channel" value={id} onChange={setId} options={options} />}>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="h-[260px] lg:col-span-7">
          <ResponsiveContainer>
            <BarChart data={lag.rows.map((r) => ({ ...r, r: +r.r.toFixed(2), label: `${r.lag} d` }))} margin={{ top: 8, right: 8, bottom: 18, left: 0 }}>
              <CartesianGrid {...GRID} />
              <XAxis dataKey="label" {...AXIS} label={{ value: 'Lag k (days the channel follows footfall)', position: 'insideBottom', offset: -10 }} />
              <YAxis domain={[-1, 1]} ticks={[-1, -0.5, 0, 0.5, 1]} {...AXIS} width={44} label={{ value: 'r', angle: -90, position: 'insideLeft', offset: 14 }} />
              <ReferenceLine y={0} stroke="#94a3b8" />
              <Tooltip cursor={{ fill: '#f1f4f9' }} content={<ChartTooltip labelFormatter={(l) => `Lag ${l}`} valueFormatter={(v) => v.toFixed(2)} />} />
              <Bar dataKey="r" name="Correlation r" barSize={26}>
                {lag.rows.map((r) => <Cell key={r.lag} fill={color} fillOpacity={r.lag === lag.best.lag ? 0.95 : sim ? 0.4 : 0.6} stroke={color} strokeDasharray={sim ? '4 3' : undefined} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="lg:col-span-5">
          <table className="w-full text-[13px]">
            <thead><tr className="border-b border-slate-200 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500"><th className="py-1.5">Channel</th><th className="py-1.5 text-right">Best lag</th><th className="py-1.5 text-right">r</th></tr></thead>
            <tbody>
              {LAGS.map((l) => (
                <tr key={l.id} onClick={() => setId(l.id)} className={`cursor-pointer border-b border-slate-100 ${l.id === id ? 'bg-navy-50 font-semibold' : 'hover:bg-slate-50'}`}>
                  <td className="py-1.5">{nameOf(l.id)}</td><td className="py-1.5 text-right tabular">{l.best.lag} d</td><td className="py-1.5 text-right tabular">{l.best.r.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Statement>
        {lag.best.lag === 0
          ? `${nameOf(id)}: the strongest correlation is on the same day (lag 0, r = ${lag.best.r.toFixed(2)}), so the channel reacts without delay.`
          : `${nameOf(id)}: the strongest correlation appears ${lag.best.lag} day${lag.best.lag > 1 ? 's' : ''} after footfall (r = ${lag.best.r.toFixed(2)}), so the channel follows footfall with a delay.`}
        {lag7 > 0.5 && ` The high value at lag 7 (r = ${lag7.toFixed(2)}) mostly reflects the weekly rhythm (busy Saturdays, quiet Sundays) rather than a real delay.`}
        {id === 'reviews' && ' For review portals the one-day delay is plausible: visitors usually write reviews the day after their visit.'}
      </Statement>
    </Card>
  );
}

function EventEffect() {
  const data = EVENT_EFFECTS.map((e) => ({
    label: fmtShort(e.date), date: e.date, title: e.events.map((x) => x.title).join(' / '),
    ff: +(e.ffPct * 100).toFixed(1), mentions: +(e.mentionsPct * 100).toFixed(1)
  }));
  const s = EVENT_SUMMARY;
  const bestFf = [...EVENT_EFFECTS].sort((a, b) => b.ffPct - a.ffPct)[0];
  return (
    <Card title="Event effect" subtitle="Event days vs. normal days: pedestrians vs. model expectation (weekday, season, trend); mentions and searches vs. the average of the same weekday"
      badges={<Badges real="Real: pedestrians, events" sim="Simulated: mentions" />}>
      <div className="mb-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ['Pedestrians on event days', pct(s.ffEvent, 1), `${s.nEvent} event days`],
          ['Pedestrians on normal days', pct(s.ffNormal, 1), `${s.nNormal} days without events`],
          ['Mentions on event days', pct(s.mentionsEvent, 0), 'vs. same-weekday average (simulated)'],
          ['Google Trends on event days', pct(s.trendsEvent, 0), 'vs. same-weekday average (real)']
        ].map(([l, v, n]) => (
          <div key={l} className="rounded-lg border border-slate-200 p-3">
            <div className="text-[12.5px] text-slate-600">{l}</div>
            <div className="text-[22px] font-semibold tabular">{v}</div>
            <div className="text-[12px] text-slate-500">{n}</div>
          </div>
        ))}
      </div>
      <div className="h-[300px]">
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 4, right: 8, bottom: 18, left: 0 }}>
            <CartesianGrid {...GRID} />
            <XAxis dataKey="label" {...AXIS} label={{ value: 'Event day', position: 'insideBottom', offset: -10 }} />
            <YAxis {...AXIS} width={52} unit="%" label={{ value: 'Deviation (%)', angle: -90, position: 'insideLeft', offset: 10, style: { textAnchor: 'middle' } }} />
            <ReferenceLine y={0} stroke="#94a3b8" />
            <Tooltip cursor={{ fill: '#f1f4f9' }} content={<ChartTooltip labelFormatter={(l, row) => `${l}: ${row.title}`} valueFormatter={(v) => `${v > 0 ? '+' : ''}${v}%`} />} />
            <Legend {...LEGEND} />
            <Bar dataKey="ff" name="Pedestrians vs. expected (real)" fill={COLORS.footfall} barSize={14} />
            <Bar dataKey="mentions" name="Mentions vs. normal (simulated)" fill={COLORS.mentions} fillOpacity={0.5} stroke={COLORS.mentions} strokeDasharray="4 3" barSize={14} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <Statement>
        Events change online attention more than footfall: on event days, mentions were on average {pct(s.mentionsEvent, 0)} vs. the same weekday (simulated) and Google searches {pct(s.trendsEvent, 0)} (real).
        {' '}Pedestrians on event days were {pct(s.ffEvent, 1)} vs. expectation, compared with {pct(s.ffNormal, 1)} on normal days{Math.abs(s.ffEvent - s.ffNormal) < 0.03 ? ', so on average events did not bring noticeably more people to Ludgeristraße' : ''}.
        {' '}The strongest footfall effect among event days was on {fmtMedium(bestFf.date)} ({bestFf.events.map((e) => e.title).join(' / ')}: {pct(bestFf.ffPct, 0)}).
      </Statement>
    </Card>
  );
}

function WeekdayPattern() {
  const data = WEEKDAY_PATTERN.map((w) => ({ label: w.label, avg: Math.round(w.avg) }));
  const max = WEEKDAY_PATTERN.reduce((a, b) => (b.avg > a.avg ? b : a));
  const min = WEEKDAY_PATTERN.reduce((a, b) => (b.avg < a.avg ? b : a));
  return (
    <Card title="Weekday pattern of pedestrians" subtitle="Average per weekday, complete days" badges={<DataBadge />}>
      <div className="h-[250px]">
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 18, left: 0 }}>
            <CartesianGrid {...GRID} />
            <XAxis dataKey="label" {...AXIS} label={{ value: 'Weekday', position: 'insideBottom', offset: -10 }} />
            <YAxis {...AXIS} width={56} tickFormatter={(v) => `${Math.round(v / 1000)}k`} label={{ value: 'Pedestrians per day', angle: -90, position: 'insideLeft', offset: 8, style: { textAnchor: 'middle' } }} />
            <Tooltip cursor={{ fill: '#f1f4f9' }} content={<ChartTooltip labelFormatter={(l) => `Average ${l}`} />} />
            <Bar dataKey="avg" name="Pedestrians (real)" fill={COLORS.footfall} barSize={34} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <Statement>
        {max.label === 'Sat' ? 'Saturday' : max.label} is the busiest day with Ø {fmt(max.avg)} pedestrians; {min.label === 'Sun' ? 'Sunday' : min.label} is the quietest with Ø {fmt(min.avg)} because shops are closed.
        {' '}Saturday brings {Math.round((max.avg / min.avg))} times as many people as Sunday.
      </Statement>
    </Card>
  );
}

function Heatmap() {
  const max = Math.max(...HEATMAP.flatMap((r) => r.hours));
  let peak = { v: 0 };
  HEATMAP.forEach((r) => r.hours.forEach((v, h) => { if (v > peak.v) peak = { v, h, label: r.label }; }));
  const hours = Array.from({ length: 24 }, (_, h) => h);
  return (
    <Card title="Hourly heatmap" subtitle="Average pedestrians per hour and weekday (darker = busier)" badges={<DataBadge />}>
      <div className="overflow-x-auto">
        <div className="min-w-[720px]">
          <div className="grid gap-[2px]" style={{ gridTemplateColumns: '44px repeat(24, minmax(0, 1fr))' }}>
            <div />
            {hours.map((h) => <div key={h} className="text-center text-[10.5px] text-slate-500">{h % 3 === 0 ? String(h).padStart(2, '0') : ''}</div>)}
            {HEATMAP.map((row) => (
              <React.Fragment key={row.label}>
                <div className="pr-2 text-right text-[12px] leading-7 text-slate-600">{row.label}</div>
                {row.hours.map((v, h) => (
                  <div key={h} title={`${row.label} ${String(h).padStart(2, '0')}:00 – Ø ${fmt(v)} pedestrians`}
                    className="h-7 rounded-[3px]" style={{ background: `rgba(20, 50, 92, ${0.04 + 0.96 * (v / max)})` }} />
                ))}
              </React.Fragment>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-2 text-[11.5px] text-slate-500">
            <span>0</span>
            {[0.1, 0.3, 0.5, 0.7, 0.9].map((a) => <span key={a} className="h-3 w-6 rounded-[2px]" style={{ background: `rgba(20, 50, 92, ${a})` }} />)}
            <span>{fmt(max)} per hour</span>
            <span className="ml-4">Hour of day (x) · weekday (y)</span>
          </div>
        </div>
      </div>
      <Statement>
        The busiest hour is {peak.label === 'Sat' ? 'Saturday' : peak.label} {String(peak.h).padStart(2, '0')}:00–{String(peak.h + 1).padStart(2, '0')}:00 with Ø {fmt(peak.v)} pedestrians.
        {' '}On all shopping days, footfall builds from 10:00, stays high between 12:00 and 18:00 and drops after 19:00.
      </Statement>
    </Card>
  );
}

function Anomalies() {
  const data = fullDays.map((d) => ({ date: d.date, actual: d.total, expected: Math.round(d.expected), anomaly: Math.abs(d.z) > 2 ? d.total : null }));
  return (
    <Card title="Anomaly days" subtitle="Days where footfall deviates more than 2 standard deviations from the expected value (model: weekday + Christmas-market period + trend)" badges={<DataBadge />}>
      <div className="h-[280px]">
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 4, right: 16, bottom: 18, left: 0 }}>
            <CartesianGrid {...GRID} />
            <XAxis dataKey="date" tickFormatter={fmtShort} interval={6} {...AXIS} label={{ value: 'Date', position: 'insideBottom', offset: -10 }} />
            <YAxis {...AXIS} width={56} tickFormatter={(v) => `${Math.round(v / 1000)}k`} label={{ value: 'Pedestrians per day', angle: -90, position: 'insideLeft', offset: 8, style: { textAnchor: 'middle' } }} />
            <Tooltip content={<ChartTooltip labelFormatter={fmtMedium} />} />
            <Legend {...LEGEND} />
            {eventLines()}
            <Line dataKey="expected" name="Expected (model)" stroke={COLORS.forecast} strokeWidth={2} strokeDasharray="2 4" dot={false} />
            <Line dataKey="actual" name="Actual (real)" stroke={COLORS.footfall} strokeWidth={2} dot={false} />
            <Line dataKey="anomaly" name="Anomaly" stroke="none" dot={{ r: 5, fill: COLORS.mentions, stroke: '#fff', strokeWidth: 2 }} legendType="circle" />
          </LineChart>
        </ResponsiveContainer>
      </div>
      {ANOMALIES.length ? (
        <table className="mt-3 w-full text-[13px]">
          <thead><tr className="border-b border-slate-200 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <th className="py-1.5">Date</th><th className="py-1.5 text-right">Actual</th><th className="py-1.5 text-right">Expected</th><th className="py-1.5 text-right">Deviation</th><th className="py-1.5 text-right">z</th><th className="py-1.5 pl-3">Context</th></tr></thead>
          <tbody>
            {ANOMALIES.map((a) => (
              <tr key={a.date} className="border-b border-slate-100">
                <td className="py-1.5">{fmtMedium(a.date)}</td><td className="py-1.5 text-right tabular">{fmt(a.actual)}</td>
                <td className="py-1.5 text-right tabular">{fmt(a.expected)}</td><td className="py-1.5 text-right tabular">{pct(a.diffPct, 0)}</td>
                <td className="py-1.5 text-right tabular">{a.z.toFixed(1)}</td>
                <td className="py-1.5 pl-3 text-slate-600">{[...a.events.map((e) => e.title), `${a.weather.precip.toFixed(1)} mm rain, ${a.weather.tMean.toFixed(1)} °C`].join(' · ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p className="mt-3 text-[13px] text-slate-500">No day deviates by more than 2 standard deviations.</p>}
      <Statement>
        {ANOMALIES.length
          ? `${ANOMALIES.length} day${ANOMALIES.length > 1 ? 's fall' : ' falls'} outside the normal range. ${ANOMALIES.map((a) => `${fmtMedium(a.date)} was ${pct(a.diffPct, 0)} vs. expectation`).join('; ')}. These days are worth checking for causes such as events, weather or data gaps.`
          : 'Footfall stayed within the expected range on all days.'}
      </Statement>
    </Card>
  );
}

export default function Insights() {
  return (
    <div className="space-y-5">
      <CorrelationRanking />
      <WeatherEffects />
      <LagAnalysis />
      <EventEffect />
      <div className="grid grid-cols-1 gap-5 2xl:grid-cols-2">
        <WeekdayPattern />
        <Heatmap />
      </div>
      <Anomalies />
    </div>
  );
}
