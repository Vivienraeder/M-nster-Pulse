import React from 'react';
import { Link } from 'react-router-dom';
import { RECOMMENDATIONS } from '../lib/recommendations.js';
import { channelById } from '../lib/data.js';
import { Card, PriorityTag, DataBadge } from '../components/ui.jsx';

export function ChannelChips({ ids }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {ids.map((id) => {
        const c = channelById(id);
        return (
          <Link key={id} to={`/channels/${id}`} className="no-print-link inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-2.5 py-0.5 text-[12.5px] text-slate-700 hover:border-navy-700 hover:text-navy-800">
            <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />{c.name}
          </Link>
        );
      })}
    </div>
  );
}

export function RecommendationCard({ r, index }) {
  return (
    <article className="print-avoid rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="text-[15.5px] font-semibold text-slate-900"><span className="mr-2 text-slate-400 tabular">{String(index + 1).padStart(2, '0')}</span>{r.title}</h2>
        <PriorityTag p={r.priority} />
      </div>
      <dl className="mt-3 grid grid-cols-1 gap-3 text-[13.5px] md:grid-cols-[150px_1fr]">
        <dt className="font-semibold text-slate-500">Data basis</dt><dd className="text-slate-800">{r.basis}</dd>
        <dt className="font-semibold text-slate-500">Recommendation</dt><dd className="text-slate-800">{r.recommendation}</dd>
        <dt className="font-semibold text-slate-500">Expected effect</dt><dd className="text-slate-800">{r.effect}</dd>
        <dt className="font-semibold text-slate-500">Channels</dt><dd><ChannelChips ids={r.channels} /></dd>
      </dl>
    </article>
  );
}

export default function Recommendations() {
  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[14px] text-slate-700">{RECOMMENDATIONS.length} recommendations, sorted by priority. Each one names its data basis; figures are calculated from the dashboard data.</p>
          <div className="flex gap-1.5"><DataBadge /><DataBadge simulated /></div>
        </div>
      </Card>
      {RECOMMENDATIONS.map((r, i) => <RecommendationCard key={r.id} r={r} index={i} />)}
    </div>
  );
}
