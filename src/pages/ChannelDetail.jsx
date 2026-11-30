import React, { useMemo } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import {
  ResponsiveContainer, LineChart, Line, AreaChart, Area, BarChart, Bar, Cell, LabelList, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import { useSelectedDate } from '../lib/selectedDate.js';
import { days, byDate, channelById, CORRELATIONS, COLORS, fmt, fmtShort, fmtMedium, fmtLong, corrWords } from '../lib/data.js';
import { mean } from '../lib/stats.js';
import { Card, KpiTile, DataBadge, Badges, Statement, ChartTooltip } from '../components/ui.jsx';
import { DASH, GRID, AXIS, LEGEND, eventLines, selectedLine, EventTooltipRows } from '../lib/chartKit.jsx';

export default function ChannelDetail() {
  const { id } = useParams();
  const c = channelById(id);
  const { date, setDate } = useSelectedDate();
  if (!c) return <Navigate to="/channels" replace />;
  return <ChannelBody c={c} date={date} setDate={setDate} />;
}

function ChannelBody({ c, date, setDate }) {
  const d = byDate[date];
  const rec = d.channels[c.id];
  const prev = days[d.idx - 1];
  const week = days[d.idx - 7];
  const r = CORRELATIONS.find((x) => x.id === c.id).r;
  const avg = mean(days.filter((x) => !x.partial).map((x) => x.channels[c.id].value));

  const series = useMemo(() => days.map((x) => ({
    date: x.date, value: x.channels[c.id].value,
    pos: +(x.channels[c.id].pos * 100).toFixed(1), neu: +(x.channels[c.id].neu * 100).toFixed(1), neg: +(x.channels[c.id].neg * 100).toFixed(1)
  })), [c.id]);
  const topics = rec.topics.slice(0, 6).map((t) => ({ ...t }));
  const maxDay = series.reduce((a, b) => (b.value > a.value ? b : a));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="h-3 w-3 rounded-full" style={{ background: c.color }} />
        <p className="text-[14px] text-slate-700">{c.desc}</p>
        <DataBadge simulated />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiTile label={`${c.unit[0].toUpperCase() + c.unit.slice(1)} on ${fmtShort(date)}`} color={c.color} value={fmt(rec.value)} badge={<DataBadge simulated />}
          deltas={[{ value: prev ? rec.value / prev.channels[c.id].value - 1 : null, label: 'vs. previous day' },
            { value: week ? rec.value / week.channels[c.id].value - 1 : null, label: 'vs. same weekday last week' }]} />
        <KpiTile label="Average per day" value={fmt(avg)} badge={<DataBadge simulated />} note={`Peak: ${fmt(maxDay.value)} on ${fmtShort(maxDay.date)}`} />
        <KpiTile label="Net sentiment" value={(rec.net > 0 ? '+' : '') + rec.net} unit="pts" badge={<DataBadge simulated />}
          note={`${Math.round(rec.pos * 100)}% positive · ${Math.round(rec.neg * 100)}% negative`} />
        <KpiTile label="Correlation with footfall" value={r.toFixed(2)} badge={<Badges sim />} note={corrWords(r)} />
      </div>

      <Card title={`${c.name}: mentions over time`} subtitle="Daily volume for the whole period. Dashed vertical lines mark events. Click a day to select it." badges={<DataBadge simulated />}>
        <div className="h-[320px]">
          <ResponsiveContainer>
            <LineChart data={series} margin={{ top: 4, right: 16, bottom: 18, left: 0 }} onClick={(e) => e && e.activeLabel && setDate(e.activeLabel)} style={{ cursor: 'pointer' }}>
              <CartesianGrid {...GRID} />
              <XAxis dataKey="date" tickFormatter={fmtShort} interval={6} {...AXIS} label={{ value: 'Date', position: 'insideBottom', offset: -10 }} />
              <YAxis {...AXIS} width={56} label={{ value: c.unit, angle: -90, position: 'insideLeft', offset: 12, style: { textAnchor: 'middle' } }} />
              <Tooltip content={<ChartTooltip labelFormatter={fmtMedium} extra={(row) => <EventTooltipRows date={row.date} />} />} />
              <Legend {...LEGEND} />
              {eventLines()}
              {selectedLine(date)}
              <Line type="linear" dataKey="value" name={`${c.name} (simulated)`} stroke={c.color} strokeWidth={2} strokeDasharray={DASH} dot={false} activeDot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <Card title="Sentiment over time" subtitle="Share of positive, neutral and negative mentions per day" badges={<DataBadge simulated />}>
            <div className="h-[290px]">
              <ResponsiveContainer>
                <AreaChart data={series} margin={{ top: 4, right: 16, bottom: 18, left: 0 }} stackOffset="expand" onClick={(e) => e && e.activeLabel && setDate(e.activeLabel)}>
                  <CartesianGrid {...GRID} />
                  <XAxis dataKey="date" tickFormatter={fmtShort} interval={6} {...AXIS} label={{ value: 'Date', position: 'insideBottom', offset: -10 }} />
                  <YAxis {...AXIS} width={52} tickFormatter={(v) => `${Math.round(v * 100)}%`} label={{ value: 'Share', angle: -90, position: 'insideLeft', offset: 12, style: { textAnchor: 'middle' } }} />
                  <Tooltip content={<ChartTooltip labelFormatter={fmtMedium} valueFormatter={(v) => `${v.toFixed(0)}%`} />} />
                  <Legend {...LEGEND} />
                  {selectedLine(date)}
                  <Area type="linear" dataKey="pos" name="Positive" stackId="1" stroke={COLORS.positive} strokeDasharray={DASH} strokeWidth={1.5} fill={COLORS.positive} fillOpacity={0.35} />
                  <Area type="linear" dataKey="neu" name="Neutral" stackId="1" stroke="#8d96a3" strokeDasharray={DASH} strokeWidth={1.5} fill={COLORS.neutral} fillOpacity={0.35} />
                  <Area type="linear" dataKey="neg" name="Negative" stackId="1" stroke={COLORS.negative} strokeDasharray={DASH} strokeWidth={1.5} fill={COLORS.negative} fillOpacity={0.35} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
        <div className="xl:col-span-5">
          <Card title="Top topics of the day" subtitle={fmtLong(date)} badges={<DataBadge simulated />}>
            <div className="h-[290px]">
              <ResponsiveContainer>
                <BarChart data={topics} layout="vertical" margin={{ top: 0, right: 44, bottom: 16, left: 8 }}>
                  <CartesianGrid horizontal={false} stroke="#e6e9ee" />
                  <XAxis type="number" {...AXIS} label={{ value: 'Mentions', position: 'insideBottom', offset: -10 }} />
                  <YAxis type="category" dataKey="label" width={150} {...AXIS} />
                  <Tooltip cursor={{ fill: '#f1f4f9' }} content={<ChartTooltip labelFormatter={(l) => l} valueFormatter={(v, p, row) => `${fmt(v)} (${Math.round(row.share * 100)}%)`} />} />
                  <Bar dataKey="count" name="Mentions" barSize={16} radius={[0, 4, 4, 0]}>
                    {topics.map((t) => <Cell key={t.id} fill={c.color} fillOpacity={0.5} stroke={c.color} strokeDasharray="4 3" />)}
                    <LabelList dataKey="count" position="right" formatter={fmt} stroke="none" style={{ fontSize: 12, fill: '#334155' }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>
      <Statement>
        On {fmtLong(date)}, {c.name} had {fmt(rec.value)} {c.unit} mentioning Münster, {rec.value >= avg ? `${Math.round((rec.value / avg - 1) * 100)}% above` : `${Math.round((1 - rec.value / avg) * 100)}% below`} the period average.
        {' '}The main topic was "{topics[0].label}" ({Math.round(topics[0].share * 100)}% of mentions). Across the whole period the channel shows {corrWords(r)} with footfall (r = {r.toFixed(2)}). All values on this page are simulated.
      </Statement>
    </div>
  );
}
