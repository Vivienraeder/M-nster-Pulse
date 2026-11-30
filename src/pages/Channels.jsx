import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelectedDate } from '../lib/selectedDate.js';
import { byDate, days, CHANNELS, TRENDS_CHANNEL, CORRELATIONS, fmt, fmtLong, corrWords } from '../lib/data.js';
import { Card, DataBadge, Badges, SentimentBar, SentimentLegend, Delta, Statement } from '../components/ui.jsx';

export default function Channels() {
  const { date } = useSelectedDate();
  const navigate = useNavigate();
  const d = byDate[date];
  const week = days[d.idx - 7];
  const r = (id) => CORRELATIONS.find((c) => c.id === id).r;

  const rows = [
    ...CHANNELS.map((c) => ({
      c, value: d.channels[c.id].value, prev: week ? week.channels[c.id].value : null, sent: d.channels[c.id], r: r(c.id)
    })),
    { c: TRENDS_CHANNEL, value: d.trends, prev: week ? week.trends : null, sent: null, r: r('google-trends') }
  ];
  const best = [...rows].sort((a, b) => b.r - a.r)[0];
  const total = CHANNELS.reduce((s, c) => s + d.channels[c.id].value, 0);

  return (
    <div className="space-y-5">
      <Card title="All channels" subtitle={`${fmtLong(date)} · click a row to open the channel deep dive`} badges={<Badges real="Real: Google Trends" sim="Simulated: 8 channels" />}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-[13.5px]">
            <thead>
              <tr className="border-b border-slate-200 text-left text-[11.5px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-3">Channel</th>
                <th className="py-2 pr-3">Data</th>
                <th className="py-2 pr-3 text-right">Mentions today</th>
                <th className="py-2 pr-3 text-right">Change vs. last week</th>
                <th className="w-[220px] py-2 pr-3">Sentiment distribution</th>
                <th className="py-2 pr-3 text-right">Correlation with footfall (r)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ c, value, prev, sent, r: rr }) => (
                <tr key={c.id} onClick={() => navigate(`/channels/${c.id}`)} className="cursor-pointer border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-2.5 font-medium text-slate-900">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />{c.name}
                    </div>
                  </td>
                  <td className="py-2.5 pr-3"><DataBadge simulated={c.simulated} /></td>
                  <td className="py-2.5 pr-3 text-right font-semibold tabular">
                    {c.simulated ? fmt(value) : <>{value}<span className="font-normal text-slate-500"> / 100 index</span></>}
                  </td>
                  <td className="py-2.5 pr-3 text-right"><Delta value={prev ? value / prev - 1 : null} /></td>
                  <td className="py-2.5 pr-3">
                    {sent ? (
                      <div>
                        <SentimentBar pos={sent.pos} neu={sent.neu} neg={sent.neg} />
                        <div className="mt-1 text-[11.5px] text-slate-500 tabular">{Math.round(sent.pos * 100)}% pos · {Math.round(sent.neu * 100)}% neu · {Math.round(sent.neg * 100)}% neg</div>
                      </div>
                    ) : <span className="text-[12px] text-slate-500">Not applicable (search data)</span>}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-semibold tabular">{rr.toFixed(2)}</td>
                </tr>
              ))}
              <tr className="text-slate-600">
                <td className="py-2.5 pr-3 font-medium">Total (simulated channels)</td><td />
                <td className="py-2.5 pr-3 text-right font-semibold tabular">{fmt(total)}</td>
                <td className="py-2.5 pr-3 text-right"><Delta value={week ? d.mentions / week.mentions - 1 : null} /></td>
                <td className="py-2.5 pr-3"><SentimentBar pos={d.sentiment.pos} neu={d.sentiment.neu} neg={d.sentiment.neg} /></td>
                <td className="py-2.5 pr-3 text-right font-semibold tabular">{r('mentions').toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <SentimentLegend />
        <Statement>
          Change compares with the same weekday one week earlier. The correlation r is calculated over all {days.length - 1} complete days.
          {' '}{best.c.name} follows footfall most closely ({corrWords(best.r)}, r = {best.r.toFixed(2)}).
          {' '}Google Trends shows {corrWords(r('google-trends'))} with footfall (r = {r('google-trends').toFixed(2)}): search peaks are driven by football and TV, not by shopping days.
        </Statement>
      </Card>
    </div>
  );
}
