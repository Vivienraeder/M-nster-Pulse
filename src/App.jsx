import React, { useEffect, useState } from 'react';
import { DateCtx, useSelectedDate } from './lib/selectedDate.js';
import { NavLink, Route, Routes, useLocation, Navigate } from 'react-router-dom';
import { Icon } from './components/ui.jsx';
import { ALL_CHANNELS, byDate, days, FIRST, LAST, LAST_FULL, channelById } from './lib/data.js';
import Overview from './pages/Overview.jsx';
import Channels from './pages/Channels.jsx';
import ChannelDetail from './pages/ChannelDetail.jsx';
import TrendsDetail from './pages/TrendsDetail.jsx';
import Insights from './pages/Insights.jsx';
import Compare from './pages/Compare.jsx';
import Forecast from './pages/Forecast.jsx';
import Recommendations from './pages/Recommendations.jsx';
import WeeklyReport from './pages/WeeklyReport.jsx';
import Methodology from './pages/Methodology.jsx';

function readStoredDate() {
  try { const d = sessionStorage.getItem('mp-date'); return d && byDate[d] ? d : LAST_FULL; } catch { return LAST_FULL; }
}

const NAV = [
  { to: '/', label: 'Overview', icon: 'overview', end: true },
  { to: '/channels', label: 'Channels', icon: 'channels', children: ALL_CHANNELS },
  { to: '/insights', label: 'Insights', icon: 'insights' },
  { to: '/compare', label: 'Comparison', icon: 'compare' },
  { to: '/forecast', label: 'Forecast', icon: 'forecast' },
  { to: '/recommendations', label: 'Recommendations', icon: 'recommendations' },
  { to: '/report', label: 'Weekly Report', icon: 'report' }
];

const linkCls = ({ isActive }) =>
  `relative flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] transition-colors ${isActive
    ? 'bg-navy-50 font-semibold text-navy-800 before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[3px] before:rounded-full before:bg-navy-800'
    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`;

function Sidebar({ open, onClose }) {
  const loc = useLocation();
  const inChannels = loc.pathname.startsWith('/channels');
  const [expanded, setExpanded] = useState(inChannels);
  useEffect(() => { if (inChannels) setExpanded(true); }, [inChannels]);

  return (
    <aside className={`no-print fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex items-center justify-between px-5 pb-6 pt-6">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">Münster</div>
          <div className="text-[22px] font-semibold leading-none tracking-tight text-navy-800">Puls</div>
        </div>
        <button className="rounded-md p-1 text-slate-500 hover:bg-slate-100 lg:hidden" onClick={onClose} aria-label="Close menu"><Icon name="close" className="h-5 w-5" /></button>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3" aria-label="Main navigation">
        {NAV.map((item) => item.children ? (
          <div key={item.to}>
            <div className="flex items-center">
              <NavLink to={item.to} end className={(s) => linkCls(s) + ' flex-1'} onClick={onClose}>
                <Icon name={item.icon} />{item.label}
              </NavLink>
              <button onClick={() => setExpanded((v) => !v)} aria-expanded={expanded} aria-label="Toggle channel list"
                className="ml-1 rounded-md p-2 text-slate-500 hover:bg-slate-100">
                <Icon name="chevron" className={`h-4 w-4 transition-transform ${expanded ? 'rotate-90' : ''}`} />
              </button>
            </div>
            {expanded && (
              <div className="mb-1 ml-5 mt-0.5 space-y-0.5 border-l border-slate-200 pl-3">
                {item.children.map((c) => (
                  <NavLink key={c.id} to={`/channels/${c.id}`} onClick={onClose}
                    className={({ isActive }) => `flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13.5px] ${isActive ? 'bg-navy-50 font-semibold text-navy-800' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}>
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: c.color }} />
                    <span className="truncate">{c.name}</span>
                    {!c.simulated && <span className="ml-auto text-[10px] font-semibold uppercase text-leaf-700">real</span>}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        ) : (
          <NavLink key={item.to} to={item.to} end={item.end} className={linkCls} onClick={onClose}>
            <Icon name={item.icon} />{item.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-slate-200 px-3 py-3">
        <NavLink to="/methodology" className={linkCls} onClick={onClose}>
          <Icon name="methodology" />Data Source &amp; Methodology
        </NavLink>
        <p className="px-3 pt-2 text-[11.5px] leading-snug text-slate-500">Demo for the City of Münster. Not an official city website.</p>
      </div>
    </aside>
  );
}

const TITLES = {
  '/': ['Overview', 'Footfall, search interest and mentions for the selected day'],
  '/channels': ['Channels', 'All channels compared for the selected day'],
  '/insights': ['Insights', 'What drives footfall in the city centre'],
  '/compare': ['Comparison', 'Two days or two weeks side by side'],
  '/forecast': ['Forecast', 'Expected footfall for the 7 days after the dataset'],
  '/recommendations': ['Recommendations', 'Marketing actions derived from the data'],
  '/report': ['Weekly Report', 'Summary for one week, exportable as PDF'],
  '/methodology': ['Data Source & Methodology', 'Which data is real, which is simulated, and how it was analysed']
};
const DATE_PAGES = (p) => p === '/' || p.startsWith('/channels');

function DatePicker() {
  const { date, setDate } = useSelectedDate();
  const i = byDate[date].idx;
  const btn = 'grid h-9 w-9 place-items-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40';
  return (
    <div className="flex items-end gap-1.5">
      <button className={btn} disabled={i === 0} onClick={() => setDate(days[i - 1].date)} aria-label="Previous day"><Icon name="left" /></button>
      <label className="flex flex-col text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        Date
        <input type="date" min={FIRST} max={LAST} value={date} required
          onChange={(e) => { if (byDate[e.target.value]) setDate(e.target.value); }}
          className="mt-1 h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-[13.5px] font-medium normal-case tracking-normal text-slate-900 focus:border-navy-700 focus:outline-none" />
      </label>
      <button className={btn} disabled={i === days.length - 1} onClick={() => setDate(days[i + 1].date)} aria-label="Next day"><Icon name="right" /></button>
    </div>
  );
}

function Header({ onMenu }) {
  const { pathname } = useLocation();
  let [title, sub] = TITLES[pathname] || ['', ''];
  const m = pathname.match(/^\/channels\/(.+)$/);
  if (m) { const c = channelById(m[1]); title = c ? c.name : 'Channel'; sub = c ? 'Channel deep dive' : ''; }
  useEffect(() => { document.title = `${title} · Münster Puls`; }, [title]);
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex flex-wrap items-end justify-between gap-4 px-5 py-4 lg:px-8">
        <div className="flex items-center gap-3">
          <button className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={onMenu} aria-label="Open menu"><Icon name="menu" className="h-5 w-5" /></button>
          <div>
            <h1 className="text-[20px] font-semibold tracking-tight text-slate-900">{title}</h1>
            <p className="text-[13px] text-slate-500">{sub}</p>
          </div>
        </div>
        {DATE_PAGES(pathname) && <DatePicker />}
      </div>
    </header>
  );
}

export default function App() {
  const [date, setDateState] = useState(readStoredDate);
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();
  const setDate = (d) => { setDateState(d); try { sessionStorage.setItem('mp-date', d); } catch { /* ignore */ } };
  useEffect(() => { window.scrollTo(0, 0); setMenu(false); }, [pathname]);

  return (
    <DateCtx.Provider value={{ date, setDate }}>
      <Sidebar open={menu} onClose={() => setMenu(false)} />
      {menu && <div className="no-print fixed inset-0 z-30 bg-slate-900/30 lg:hidden" onClick={() => setMenu(false)} />}
      <div className="print-full lg:pl-64">
        <Header onMenu={() => setMenu(true)} />
        <main className="print-full mx-auto max-w-[1440px] px-5 py-6 lg:px-8">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/channels" element={<Channels />} />
            <Route path="/channels/google-trends" element={<TrendsDetail />} />
            <Route path="/channels/:id" element={<ChannelDetail />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/forecast" element={<Forecast />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/report" element={<WeeklyReport />} />
            <Route path="/methodology" element={<Methodology />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </DateCtx.Provider>
  );
}
