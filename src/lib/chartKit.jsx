// Shared chart settings and helpers (Recharts)
import React from 'react';
import { ReferenceLine } from 'recharts';
import { EVENTS } from '../data/events.js';
import { fmtShort, FIRST, LAST } from './data.js';

export const DASH = '6 4';          // simulated series
export const DOT = '2 4';           // forecast
export const GRID = { stroke: '#e6e9ee', vertical: false };
export const AXIS = { tickLine: false, axisLine: { stroke: '#cbd2db' } };
export const LEGEND = { verticalAlign: 'top', align: 'left', height: 34, iconType: 'plainline', wrapperStyle: { fontSize: 12.5 } };

export const PERIOD_EVENTS = EVENTS.filter((e) => e.date >= FIRST && e.date <= LAST);
const EVENT_DATES = [...new Set(PERIOD_EVENTS.map((e) => e.date))];

// Vertical dashed event markers (optionally limited to the dates shown on the x-axis)
export function eventLines(xKey = 'date', onlyDates = null) {
  return EVENT_DATES.filter((d) => !onlyDates || onlyDates.includes(d)).map((d) => (
    <ReferenceLine key={'ev' + d} x={xKey === 'label' ? fmtShort(d) : d} stroke="#8a93a3" strokeDasharray="3 3" strokeWidth={1} ifOverflow="extendDomain" />
  ));
}
export function selectedLine(date, xKey = 'date') {
  if (!date) return null;
  return <ReferenceLine x={xKey === 'label' ? fmtShort(date) : date} stroke="#14325c" strokeWidth={1.5}
    label={{ value: 'Selected', position: 'insideTopRight', fill: '#14325c', fontSize: 11 }} />;
}
export const eventsOn = (date) => PERIOD_EVENTS.filter((e) => e.date === date);

export function EventTooltipRows({ date }) {
  const ev = eventsOn(date);
  if (!ev.length) return null;
  return (
    <div className="mt-1.5 border-t border-slate-100 pt-1.5">
      {ev.map((e) => <div key={e.title} className="text-[12px] text-slate-700">Event: {e.title}</div>)}
    </div>
  );
}
