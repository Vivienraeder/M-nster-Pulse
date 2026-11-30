import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar, Cell, LabelList
} from 'recharts';
import { useSelectedDate } from '../lib/selectedDate.js';
import {
  days, byDate, CHANNELS, COLORS, FF_MEAN, MENTIONS_MEAN, TRENDS_MEAN, fmt, fmtShort, fmtMedium, fmtLong, dayText, weatherLabel
} from '../lib/data.js';
import { EVENTS } from '../data/events.js';
import { Card, KpiTile, DataBadge, Badges, EventList, ChartTooltip } from '../components/ui.jsx';
import { DASH, GRID, AXIS, LEGEND, eventLines, selectedLine, EventTooltipRows } from '../lib/chartKit.jsx';

const rel = (a, b) => (a == null || b == null || !b ? null : a / b - 1);

export default function Overview() {
  const { date, setDate } = useSelectedDate();
  const navigate = useNavigate();
  const d = byDate[date];
  const prev = days[d.idx - 1];
  const week = days[d.idx - 7];

  const lineData = useMemo(() => days.map((x) => ({
    date: x.date,
    pedestrians: x.partial ? null : Math.round((x.total / FF_MEAN) * 100),
    mentions: Math.round((x.mentions / MENTIONS_MEAN) * 100),
    trends: Math.round((x.trends / TRENDS_MEAN) * 100),
    rawPed: x.total, rawMentions: x.mentions, rawTrends: x.trends, partial: x.partial
  })), []);

  const barData = CHANNELS.map((c) => ({ id: c.id, name: c.name, value: d.channels[c.id].value, color: c.color }))
    .sort((a, b) => b.value - a.value);

  const nearEvents = EVENTS.filter((e) => Math.abs((new Date(e.date) - new Date(date)) / 864e5) <= 3);
  const w = d.weather;

  return (
    <div className="space-y-5">
      {/* KPI tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiTile label="Pedestrians · Ludgeristraße" color={COLORS.footfall} value={fmt(d.total)}
          badge={<DataBadge />}
          deltas={d.partial ? [] : [
            { value: rel(d.total, prev && !prev.partial ? prev.total : null), label: 'vs. previous day' },
            { value: rel(d.total, week?.total), label: 'vs. same weekday last week' }
          ]}
          note={d.partial ? `Partial day, recording ends ~${String(d.lastHour).padStart(2, '0')}:00` : undefined} />
        <KpiTile label="Total mentions" color={COLORS.mentions} value={fmt(d.mentions)}
          badge={<DataBadge simulated />}
          deltas={[
            { value: rel(d.mentions, prev?.mentions), label: 'vs. previous day' },
            { value: rel(d.mentions, week?.mentions), label: 'vs. same weekday last week' }
          ]} />
        <KpiTile label="Google search interest" color={COLORS.trends} value={d.trends} unit="/ 100"
          badge={<DataBadge />}
          deltas={[
            { value: rel(d.trends, prev?.trends), label: 'vs. previous day' },
            { value: rel(d.trends, week?.trends), label: 'vs. same weekday last week' }
          ]} />
        <KpiTile label="Weather" value={w.tMean.toFixed(1)} unit="°C"
          badge={<DataBadge />}
          note={<>
            <span className="capitalize">{weatherLabel(w)}</span> · {w.precip.toFixed(1)} mm rain · {w.sunshine.toFixed(1)} h sun
            {prev && <div>{(w.tMean - prev.weather.tMean >= 0 ? '+' : '−') + Math.abs(w.tMean - prev.weather.tMean).toFixed(1)} °C vs. previous day</div>}
          </>} />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Mentions by channel */}
        <div className="xl:col-span-5">
          <Card title="Mentions by channel" subtitle={`${fmtLong(date)} · click a bar to open the channel`} badges={<DataBadge simulated />}>
            <div className="h-[330px]">
              <ResponsiveContainer>
                <BarChart data={barData} layout="vertical" margin={{ top: 0, right: 48, bottom: 16, left: 8 }}>
                  <CartesianGrid horizontal={false} stroke="#e6e9ee" />
                  <XAxis type="number" {...AXIS} label={{ value: 'Mentions on selected day', position: 'insideBottom', offset: -10 }} />
                  <YAxis type="category" dataKey="name" width={140} {...AXIS} />
                  <Tooltip cursor={{ fill: '#f1f4f9' }} content={<ChartTooltip labelFormatter={(l) => l} valueFormatter={(v) => `${fmt(v)} (simulated)`} />} />
                  <Bar dataKey="value" name="Mentions" radius={[0, 4, 4, 0]} barSize={18} cursor="pointer"
                    onClick={(row) => navigate(`/channels/${row.id}`)}>
                    {barData.map((b) => <Cell key={b.id} fill={b.color} fillOpacity={0.55} stroke={b.color} strokeWidth={1.5} strokeDasharray="4 3" />)}
                    <LabelList dataKey="value" position="right" formatter={fmt} stroke="none" style={{ fontSize: 12, fill: '#334155' }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <button onClick={() => navigate('/channels/google-trends')}
              className="mt-2 flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-left text-[13px] hover:bg-slate-50">
              <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: COLORS.trends }} />Google Trends: search interest {d.trends} / 100</span>
              <span className="font-medium text-navy-700">Open deep dive →</span>
            </button>
          </Card>
        </div>

        {/* Big line chart */}
        <div className="xl:col-span-7">
          <Card title="Pedestrians vs. mentions vs. Google Trends"
            subtitle="Whole period, each series indexed to its own average (= 100). Dashed vertical lines mark events. Click a day to select it."
            badges={<Badges real="Real: pedestrians, trends" sim="Simulated: mentions" />}>
            <div className="h-[380px]">
              <ResponsiveContainer>
                <LineChart data={lineData} margin={{ top: 4, right: 16, bottom: 18, left: 0 }}
                  onClick={(e) => e && e.activeLabel && setDate(e.activeLabel)} style={{ cursor: 'pointer' }}>
                  <CartesianGrid {...GRID} />
                  <XAxis dataKey="date" tickFormatter={fmtShort} interval={6} {...AXIS} label={{ value: 'Date', position: 'insideBottom', offset: -10 }} />
                  <YAxis {...AXIS} width={52} domain={[0, 'auto']} label={{ value: 'Index (Ø = 100)', angle: -90, position: 'insideLeft', offset: 12, style: { textAnchor: 'middle' } }} />
                  <Tooltip content={<ChartTooltip labelFormatter={(l) => fmtMedium(l)}
                    valueFormatter={(v, p, row) => p.dataKey === 'pedestrians' ? `${fmt(row.rawPed)} (${v})` : p.dataKey === 'mentions' ? `${fmt(row.rawMentions)} (${v})` : `${row.rawTrends} (${v})`}
                    extra={(row) => <EventTooltipRows date={row.date} />} />} />
                  <Legend {...LEGEND} />
                  {eventLines()}
                  {selectedLine(date)}
                  <Line type="linear" dataKey="pedestrians" name="Pedestrians (real)" stroke={COLORS.footfall} strokeWidth={2} dot={false} activeDot={{ r: 4 }} connectNulls={false} />
                  <Line type="linear" dataKey="trends" name="Google Trends (real)" stroke={COLORS.trends} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                  <Line type="linear" dataKey="mentions" name="Mentions (simulated)" stroke={COLORS.mentions} strokeWidth={2} strokeDasharray={DASH} dot={false} activeDot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-1 text-[12px] text-slate-500">Hover shows actual values with the index in brackets. 17 Dec is a partial day and not shown for pedestrians.</p>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <Card title="Daily summary" subtitle={fmtLong(date)} badges={<Badges real sim />}>
            <p className="text-[14.5px] leading-relaxed text-slate-800">{dayText(d)}</p>
          </Card>
        </div>
        <div className="xl:col-span-7">
          <Card title="Events on this day" subtitle={`Selected day and 3 days before and after (${fmtShort(days[Math.max(0, d.idx - 3)].date)} – ${fmtShort(new Date(new Date(date).getTime() + 3 * 864e5).toISOString().slice(0, 10))})`} badges={<DataBadge label="Real events" />}>
            <EventList events={nearEvents} selected={date} empty="No events listed within 3 days of the selected date." />
          </Card>
        </div>
      </div>
    </div>
  );
}
