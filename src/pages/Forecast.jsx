import React from 'react';
import { ResponsiveContainer, ComposedChart, Line, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine } from 'recharts';
import { days, FORECAST, MODEL, COLORS, LAST, fmt, fmtShort, fmtMedium, byDate } from '../lib/data.js';
import { mean } from '../lib/stats.js';
import { Card, DataBadge, Statement, EventList } from '../components/ui.jsx';
import { DOT, GRID, AXIS, LEGEND } from '../lib/chartKit.jsx';

export default function Forecast() {
  const history = days.slice(-21).map((d) => ({ date: d.date, actual: d.partial ? null : d.total, partial: d.partial ? d.total : null }));
  const lastFull = days.filter((d) => !d.partial).slice(-1)[0];
  const data = [
    ...history.map((h) => (h.date === lastFull.date ? { ...h, forecast: h.actual, low: h.actual, high: h.actual } : h)),
    ...FORECAST.map((f) => ({ date: f.date, forecast: f.forecast, band: [f.low, f.high], low: f.low, high: f.high }))
  ];
  const total = FORECAST.reduce((s, f) => s + f.forecast, 0);
  const prevWeek = days.filter((d) => !d.partial).slice(-7).reduce((s, d) => s + d.total, 0);
  const peak = FORECAST.reduce((a, b) => (b.forecast > a.forecast ? b : a));
  const events = FORECAST.flatMap((f) => f.events);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          ['Forecast 18–24 Dec', fmt(total), 'pedestrians in total', 'Model estimate'],
          ['Last 7 complete days', fmt(prevWeek), `${fmtShort(days.filter((d) => !d.partial).slice(-7)[0].date)} – ${fmtShort(lastFull.date)}`, 'Real data'],
          ['Busiest forecast day', fmt(peak.forecast), `${fmtMedium(peak.date)} (range ${fmt(peak.low)}–${fmt(peak.high)})`, 'Model estimate']
        ].map(([l, v, n, b]) => (
          <div key={l} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-start justify-between"><div className="text-[13px] font-medium text-slate-600">{l}</div><DataBadge label={b} simulated={false} /></div>
            <div className="mt-2 text-[30px] font-semibold tabular">{v}</div>
            <div className="text-[12.5px] text-slate-500">{n}</div>
          </div>
        ))}
      </div>

      <Card title="Footfall forecast for the 7 days after the dataset" subtitle="Last three weeks of real data and forecast with 80% range. Dotted = model estimate." badges={<DataBadge label="Based on real footfall" />}>
        <div className="h-[360px]">
          <ResponsiveContainer>
            <ComposedChart data={data} margin={{ top: 4, right: 16, bottom: 18, left: 0 }}>
              <CartesianGrid {...GRID} />
              <XAxis dataKey="date" tickFormatter={fmtShort} interval={2} {...AXIS} label={{ value: 'Date', position: 'insideBottom', offset: -10 }} />
              <YAxis {...AXIS} width={56} tickFormatter={(v) => `${Math.round(v / 1000)}k`} label={{ value: 'Pedestrians per day', angle: -90, position: 'insideLeft', offset: 8, style: { textAnchor: 'middle' } }} />
              <Tooltip content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0].payload;
                return (
                  <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12.5px] shadow-lg">
                    <div className="mb-1 font-semibold">{fmtMedium(label)}</div>
                    {row.actual != null && <div>Actual: <b className="tabular">{fmt(row.actual)}</b></div>}
                    {row.partial != null && <div>Measured (partial day): <b className="tabular">{fmt(row.partial)}</b></div>}
                    {row.band && <div>Forecast: <b className="tabular">{fmt(row.forecast)}</b> (range {fmt(row.low)}–{fmt(row.high)})</div>}
                    {FORECAST.find((f) => f.date === label)?.events.map((e) => <div key={e.title} className="text-slate-700">Event: {e.title}</div>)}
                  </div>
                );
              }} />
              <Legend {...LEGEND} />
              <ReferenceLine x={LAST} stroke="#8a93a3" strokeDasharray="3 3" label={{ value: 'End of dataset', position: 'insideTopLeft', fontSize: 11, fill: '#5b6576' }} />
              <Area dataKey="band" name="80% range" stroke="none" fill={COLORS.forecast} fillOpacity={0.15} />
              <Line dataKey="actual" name="Actual (real)" stroke={COLORS.footfall} strokeWidth={2} dot={false} />
              <Line dataKey="forecast" name="Forecast (model)" stroke={COLORS.forecast} strokeWidth={2} strokeDasharray={DOT} dot={{ r: 3 }} connectNulls />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <Card title="Forecast by day">
            <table className="w-full text-[13.5px]">
              <thead><tr className="border-b border-slate-200 text-left text-[11.5px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="py-2">Date</th><th className="py-2 text-right">Forecast</th><th className="py-2 text-right">80% range</th><th className="py-2 text-right">Same weekday last week</th></tr></thead>
              <tbody>
                {FORECAST.map((f) => {
                  const ref = days.filter((d) => !d.partial && d.dow === f.dow).slice(-1)[0];
                  return (
                    <tr key={f.date} className="border-b border-slate-100">
                      <td className="py-2">{fmtMedium(f.date)}</td>
                      <td className="py-2 text-right font-semibold tabular">{fmt(f.forecast)}</td>
                      <td className="py-2 text-right tabular text-slate-600">{fmt(f.low)} – {fmt(f.high)}</td>
                      <td className="py-2 text-right tabular text-slate-600">{ref ? `${fmt(ref.total)} (${fmtShort(ref.date)})` : '–'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </div>
        <div className="xl:col-span-5">
          <Card title="Events in the forecast window" badges={<DataBadge label="Real events" />}>
            <EventList events={events} />
          </Card>
        </div>
      </div>

      <Statement tone="warn">
        Method: regression of log(daily pedestrians) on weekday, Christmas-market period and a weekly trend, fitted on {days.filter((d) => !d.partial).length} complete days (R² = {MODEL.r2.toFixed(2)}, typical error about ±{Math.round((Math.exp(MODEL.sigma) - 1) * 100)}%).
        {' '}The model expects about {fmt(total)} pedestrians from 18 to 24 Dec ({total >= prevWeek ? '+' : '−'}{Math.abs(Math.round((total / prevWeek - 1) * 100))}% compared with the last 7 complete days), with the peak on {fmtMedium(peak.date)}.
        {' '}Limits: early closing on Christmas Eve, the end of the Christmas markets and the start of the school holidays on 22 Dec are not part of the model, so 23 and 24 Dec are likely overestimated. Weather is not forecast.
      </Statement>
    </div>
  );
}
