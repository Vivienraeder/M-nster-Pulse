import React, { useMemo } from 'react';
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, LabelList, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import trendsRaw from '../data/trends.json';
import { useSelectedDate } from '../lib/selectedDate.js';
import { days, byDate, fullDays, CORRELATIONS, COLORS, TRENDS_MEAN, WEEKDAYS_SHORT, fmtShort, fmtMedium, fmtLong, corrWords } from '../lib/data.js';
import { mean } from '../lib/stats.js';
import { Card, KpiTile, DataBadge, Statement, ChartTooltip } from '../components/ui.jsx';
import { GRID, AXIS, LEGEND, eventLines, selectedLine, EventTooltipRows } from '../lib/chartKit.jsx';

export default function TrendsDetail() {
  const { date, setDate } = useSelectedDate();
  const d = byDate[date];
  const prev = days[d.idx - 1];
  const week = days[d.idx - 7];
  const r = CORRELATIONS.find((x) => x.id === 'google-trends').r;
  const series = useMemo(() => days.map((x) => ({ date: x.date, trends: x.trends })), []);
  const peaks = [...days].sort((a, b) => b.trends - a.trends).slice(0, 3);
  const byWeekday = [1, 2, 3, 4, 5, 6, 0].map((dow) => ({ label: WEEKDAYS_SHORT[dow], value: +mean(fullDays.filter((x) => x.dow === dow).map((x) => x.trends)).toFixed(1) }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="h-3 w-3 rounded-full" style={{ background: COLORS.trends }} />
        <p className="text-[14px] text-slate-700">Daily Google search interest for the term "Münster" in Germany. 100 = the day with the most searches in this period.</p>
        <DataBadge />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiTile label={`Search interest on ${fmtShort(date)}`} color={COLORS.trends} value={d.trends} unit="/ 100" badge={<DataBadge />}
          deltas={[{ value: prev ? d.trends / prev.trends - 1 : null, label: 'vs. previous day' },
            { value: week ? d.trends / week.trends - 1 : null, label: 'vs. same weekday last week' }]} />
        <KpiTile label="Period average" value={TRENDS_MEAN.toFixed(0)} unit="/ 100" badge={<DataBadge />} note={`${days.length} days`} />
        <KpiTile label="Highest day" value={peaks[0].trends} unit="/ 100" badge={<DataBadge />} note={fmtMedium(peaks[0].date)} />
        <KpiTile label="Correlation with footfall" value={r.toFixed(2)} badge={<DataBadge />} note={corrWords(r)} />
      </div>

      <Card title="Search interest over time" subtitle="Dashed vertical lines mark events. Click a day to select it." badges={<DataBadge />}>
        <div className="h-[330px]">
          <ResponsiveContainer>
            <LineChart data={series} margin={{ top: 4, right: 16, bottom: 18, left: 0 }} onClick={(e) => e && e.activeLabel && setDate(e.activeLabel)} style={{ cursor: 'pointer' }}>
              <CartesianGrid {...GRID} />
              <XAxis dataKey="date" tickFormatter={fmtShort} interval={6} {...AXIS} label={{ value: 'Date', position: 'insideBottom', offset: -10 }} />
              <YAxis {...AXIS} width={52} domain={[0, 100]} label={{ value: 'Search interest', angle: -90, position: 'insideLeft', offset: 12, style: { textAnchor: 'middle' } }} />
              <Tooltip content={<ChartTooltip labelFormatter={fmtMedium} extra={(row) => <EventTooltipRows date={row.date} />} />} />
              <Legend {...LEGEND} />
              {eventLines()}
              {selectedLine(date)}
              <Line type="linear" dataKey="trends" name="Google search interest (real)" stroke={COLORS.trends} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <Statement>
          The three highest days were {peaks.map((p) => `${fmtMedium(p.date)} (${p.trends}${p.events.length ? `, ${p.events.map((e) => e.title).join(' / ')}` : ''})`).join('; ')}.
          {' '}Searches for Münster peak with football matches and the "Tatort" broadcast, not with the busiest shopping days. Across the whole period there is {corrWords(r)} with footfall (r = {r.toFixed(2)}).
        </Statement>
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <Card title="Top related queries" subtitle="Whole period, relative value (100 = most searched query)" badges={<DataBadge />}>
            <div className="h-[420px]">
              <ResponsiveContainer>
                <BarChart data={trendsRaw.topQueries} layout="vertical" margin={{ top: 0, right: 40, bottom: 16, left: 8 }}>
                  <CartesianGrid horizontal={false} stroke="#e6e9ee" />
                  <XAxis type="number" domain={[0, 100]} {...AXIS} label={{ value: 'Relative search volume', position: 'insideBottom', offset: -10 }} />
                  <YAxis type="category" dataKey="query" width={190} {...AXIS} interval={0} />
                  <Tooltip cursor={{ fill: '#f1f4f9' }} content={<ChartTooltip labelFormatter={(l) => l} />} />
                  <Bar dataKey="value" name="Relative volume" fill={COLORS.trends} barSize={14} radius={[0, 4, 4, 0]}>
                    <LabelList dataKey="value" position="right" stroke="none" style={{ fontSize: 12, fill: '#334155' }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
        <div className="space-y-5 xl:col-span-7">
          <Card title="Rising queries" subtitle="Strongest growth compared with the previous period" badges={<DataBadge />}>
            <table className="w-full text-[13.5px]">
              <thead><tr className="border-b border-slate-200 text-left text-[11.5px] font-semibold uppercase tracking-wide text-slate-500"><th className="py-2">Query</th><th className="py-2 text-right">Growth</th></tr></thead>
              <tbody>
                {trendsRaw.risingQueries.map((q) => (
                  <tr key={q.query} className="border-b border-slate-100"><td className="py-2">{q.query}</td><td className="py-2 text-right font-semibold tabular text-leaf-700">{q.label}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-[12px] text-slate-500">{trendsRaw.risingNote}</p>
          </Card>
          <Card title="Average search interest by weekday" subtitle="Complete days only" badges={<DataBadge />}>
            <div className="h-[200px]">
              <ResponsiveContainer>
                <BarChart data={byWeekday} margin={{ top: 8, right: 8, bottom: 18, left: 0 }}>
                  <CartesianGrid {...GRID} />
                  <XAxis dataKey="label" {...AXIS} label={{ value: 'Weekday', position: 'insideBottom', offset: -10 }} />
                  <YAxis {...AXIS} width={44} domain={[0, 100]} label={{ value: 'Interest', angle: -90, position: 'insideLeft', offset: 12, style: { textAnchor: 'middle' } }} />
                  <Tooltip cursor={{ fill: '#f1f4f9' }} content={<ChartTooltip labelFormatter={(l) => l} valueFormatter={(v) => v.toFixed(1)} />} />
                  <Bar dataKey="value" name="Avg. search interest" fill={COLORS.trends} barSize={28} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>
      <p className="text-[12px] text-slate-500">Source: {trendsRaw.source}. Selected day: {fmtLong(date)}.</p>
    </div>
  );
}
