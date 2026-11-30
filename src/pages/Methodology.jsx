import React from 'react';
import footfallRaw from '../data/footfall.json';
import weatherRaw from '../data/weather.json';
import trendsRaw from '../data/trends.json';
import { EVENT_SOURCES, CONTEXT_NOTES } from '../data/events.js';
import { CHANNELS, FIRST, LAST, days, fmt, fmtLong, MODEL } from '../lib/data.js';
import { Card, DataBadge } from '../components/ui.jsx';

const H = ({ children }) => <h3 className="mb-1.5 mt-5 text-[14.5px] font-semibold text-slate-900 first:mt-0">{children}</h3>;
const P = ({ children }) => <p className="text-[13.5px] leading-relaxed text-slate-700">{children}</p>;

export default function Methodology() {
  const last = days[days.length - 1];
  return (
    <div className="space-y-5">
      <Card title="Overview: real vs. simulated data">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-[13.5px]">
            <thead><tr className="border-b border-slate-200 text-left text-[11.5px] font-semibold uppercase tracking-wide text-slate-500">
              <th className="py-2 pr-3">Data</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Source</th><th className="py-2">Resolution</th></tr></thead>
            <tbody className="align-top">
              <tr className="border-b border-slate-100"><td className="py-2 pr-3 font-medium">Pedestrian footfall</td><td className="py-2 pr-3"><DataBadge /></td><td className="py-2 pr-3">{footfallRaw.source}. {fmt(footfallRaw.detections)} detections.</td><td className="py-2">Hourly / daily</td></tr>
              <tr className="border-b border-slate-100"><td className="py-2 pr-3 font-medium">Google search interest</td><td className="py-2 pr-3"><DataBadge /></td><td className="py-2 pr-3">{trendsRaw.source}</td><td className="py-2">Daily</td></tr>
              <tr className="border-b border-slate-100"><td className="py-2 pr-3 font-medium">Weather</td><td className="py-2 pr-3"><DataBadge /></td><td className="py-2 pr-3">{weatherRaw.source}, {weatherRaw.location}: daily mean/max/min temperature, precipitation, sunshine duration.</td><td className="py-2">Daily</td></tr>
              <tr className="border-b border-slate-100"><td className="py-2 pr-3 font-medium">Events</td><td className="py-2 pr-3"><DataBadge /></td><td className="py-2 pr-3">Public sources (see list below) and fixed calendar dates.</td><td className="py-2">Date</td></tr>
              {CHANNELS.map((c) => (
                <tr key={c.id} className="border-b border-slate-100"><td className="py-2 pr-3 font-medium">{c.name}</td><td className="py-2 pr-3"><DataBadge simulated /></td><td className="py-2 pr-3">{c.desc} Volume, sentiment and topics are simulated.</td><td className="py-2">Daily</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <P><span className="mt-3 block">In all charts, <b>real data is drawn as solid lines</b> and <b>simulated data as dashed lines</b> (bars: dashed outline, lighter fill). Every card carries a "Real data" or "Simulated" badge.</span></P>
      </Card>

      <Card title="Data period">
        <P>The dashboard covers {fmtLong(FIRST)} to {fmtLong(LAST)} ({days.length} days), exactly the range of the footfall dataset. Only these days can be selected.</P>
        <P>The source Excel file stops at the maximum of 1,048,576 rows. The last day ({fmtLong(LAST)}) therefore only contains data until about {String(last.lastHour).padStart(2, '0')}:00 and is marked as partial. It is excluded from averages, correlations and models; where needed, a full-day value is projected from the same weekday one week earlier.</P>
      </Card>

      <Card title="How the simulated channels are generated">
        <P>Each simulated channel has a base volume and reacts to the real data in a fixed, documented way. The generator is deterministic (seeded), so every visitor sees the same numbers.</P>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[13.5px] text-slate-700">
          <li><b>Weekday:</b> each channel has its own weekly rhythm (e.g. fewer news articles on Sundays, more Instagram posts on Saturdays).</li>
          <li><b>Footfall:</b> part of the daily volume moves with real footfall (strong for Instagram, TikTok and review portals, weak for news and X). Review portals follow footfall with one day delay.</li>
          <li><b>Weather:</b> real rain reduces Instagram and TikTok posts and slightly increases X and Reddit activity; sunshine increases photo-based channels. Rain and very crowded days raise the share of negative sentiment.</li>
          <li><b>Events:</b> real events add uplifts depending on their type (football matches mainly on X, Reddit and news; the Christmas market opening on all channels; the Tatort broadcast on X and Facebook). During the Christmas-market period volumes are higher.</li>
          <li><b>Random variation:</b> ±10% daily noise.</li>
        </ul>
      </Card>

      <Card title="Analysis methods">
        <ul className="list-disc space-y-1 pl-5 text-[13.5px] text-slate-700">
          <li><b>Correlation:</b> Pearson correlation of daily values over complete days.</li>
          <li><b>Expected footfall and anomalies:</b> linear regression on weekday, Christmas-market period (24 Nov – 23 Dec) and a weekly trend (R² = {MODEL.r2.toFixed(2)}). Days deviating more than 2 residual standard deviations are flagged as anomalies.</li>
          <li><b>Weather effects:</b> the same model extended by precipitation, sunshine and mean temperature.</li>
          <li><b>Lag analysis:</b> correlation between footfall on day t and the channel on day t + k for k = 0 to 7.</li>
          <li><b>Event effect:</b> footfall on event days vs. model expectation; mentions and search interest vs. the same-weekday average on days without events.</li>
          <li><b>Forecast:</b> the regression model projected 7 days ahead with an 80% range (±1.28 residual standard deviations).</li>
          <li><b>Recommendations:</b> derived from the analyses above; numbers in the texts are calculated live from the data.</li>
        </ul>
        <p className="mt-3 text-[12.5px] text-slate-500">With 37 complete days in late autumn, all statistical results are indicative. Correlations involving simulated channels reflect the simulation assumptions.</p>
      </Card>

      <Card title="Events: sources and context">
        <ul className="list-disc space-y-1 pl-5 text-[13.5px] text-slate-700">
          {CONTEXT_NOTES.map((n) => <li key={n}>{n}</li>)}
        </ul>
        <div className="mt-3 text-[12.5px] font-semibold uppercase tracking-wide text-slate-500">Sources</div>
        <ul className="mt-1 space-y-1 text-[13px]">
          {EVENT_SOURCES.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-navy-700 underline-offset-2 hover:underline">{s.label}</a></li>)}
        </ul>
      </Card>
    </div>
  );
}
