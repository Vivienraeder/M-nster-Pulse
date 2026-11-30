// =============================================================================
// Data layer
//   REAL:      footfall (Ludgeristraße sensor), Google Trends, weather (Open-Meteo), events
//   SIMULATED: all media / social / review channels (seeded, deterministic)
// Everything the pages need is computed once here.
// =============================================================================
import footfallRaw from '../data/footfall.json';
import weatherRaw from '../data/weather.json';
import trendsRaw from '../data/trends.json';
import { EVENTS } from '../data/events.js';
import { mean, sd, pearson, ols, seeded, clamp } from './stats.js';

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const XMAS_START = '2025-11-24';
const XMAS_END = '2025-12-23';

// Fixed series colours (muted), identical on every page
export const COLORS = {
  footfall: '#14325c',
  mentions: '#c8641e',
  trends: '#2f7a53',
  forecast: '#6b7a90',
  positive: '#3d8a5c',
  neutral: '#b9c0ca',
  negative: '#c0533a'
};

// ---------------------------------------------------------------------------
// Channels. Only google-trends is real; the eight others are simulated.
// ffw = how strongly volume follows footfall, dow = weekday rhythm (Sun..Sat),
// rain = change per mm precipitation, sun = change per sunshine hour (vs. period average),
// sent = [base positive share, base negative share]
// ---------------------------------------------------------------------------
export const CHANNELS = [
  { id: 'news', name: 'News & online media', short: 'News', color: '#33658a', unit: 'articles', simulated: true,
    base: 68, ffw: 0.3, dow: [0.55, 1.05, 1.08, 1.06, 1.05, 1.1, 0.95], rain: 0, sun: 0, sent: [0.3, 0.16],
    desc: 'Articles in newspapers, online news portals and city magazines mentioning Münster.' },
  { id: 'instagram', name: 'Instagram', short: 'Instagram', color: '#a3566f', unit: 'posts', simulated: true,
    base: 410, ffw: 0.75, dow: [0.95, 0.88, 0.9, 0.93, 0.98, 1.08, 1.22], rain: -0.03, sun: 0.025, sent: [0.56, 0.07],
    desc: 'Posts and reels geotagged in Münster or using Münster hashtags.' },
  { id: 'facebook', name: 'Facebook', short: 'Facebook', color: '#5a5f9a', unit: 'posts', simulated: true,
    base: 245, ffw: 0.5, dow: [1.05, 0.97, 0.97, 0.98, 1, 1, 1.04], rain: 0, sun: 0.01, sent: [0.4, 0.17],
    desc: 'Public posts in pages and local groups mentioning Münster.' },
  { id: 'x', name: 'X (Twitter)', short: 'X', color: '#4a4f57', unit: 'posts', simulated: true,
    base: 165, ffw: 0.3, dow: [1.12, 1, 0.98, 0.98, 1, 1, 1.05], rain: 0.012, sun: 0, sent: [0.27, 0.24],
    desc: 'Public posts mentioning Münster or local hashtags.' },
  { id: 'tiktok', name: 'TikTok', short: 'TikTok', color: '#2b8a80', unit: 'videos', simulated: true,
    base: 128, ffw: 0.65, dow: [1.15, 0.88, 0.9, 0.92, 1, 1.08, 1.17], rain: -0.02, sun: 0.02, sent: [0.52, 0.09],
    desc: 'Short videos tagged with Münster locations or hashtags.' },
  { id: 'youtube', name: 'YouTube', short: 'YouTube', color: '#9b3d44', unit: 'videos', simulated: true,
    base: 21, ffw: 0.3, dow: [1.3, 0.94, 0.9, 0.9, 0.95, 1, 1.15], rain: 0, sun: 0, sent: [0.47, 0.09],
    desc: 'Uploaded videos referencing Münster in title or description.' },
  { id: 'reddit', name: 'Reddit', short: 'Reddit', color: '#b8862f', unit: 'threads & comments', simulated: true,
    base: 35, ffw: 0.3, dow: [1.2, 1, 0.95, 0.95, 0.96, 1, 1.1], rain: 0.012, sun: 0, sent: [0.29, 0.22],
    desc: 'Threads and comments in city and Germany-related communities.' },
  { id: 'reviews', name: 'Review portals', short: 'Reviews', color: '#6a8a3a', unit: 'reviews', simulated: true,
    base: 46, ffw: 0.7, lagged: true, dow: [1.25, 0.86, 0.86, 0.9, 0.95, 1.04, 1.18], rain: 0.004, sun: 0, sent: [0.62, 0.14],
    desc: 'New reviews on TripAdvisor, Google Maps and similar portals for places in Münster. Reviews are usually written the day after a visit.' }
];
export const TRENDS_CHANNEL = { id: 'google-trends', name: 'Google Trends', short: 'Google Trends', color: COLORS.trends, unit: 'index', simulated: false,
  desc: 'Daily Google search interest for "Münster" in Germany (100 = highest day in the period).' };
export const ALL_CHANNELS = [...CHANNELS, TRENDS_CHANNEL];
export const channelById = (id) => ALL_CHANNELS.find((c) => c.id === id);

// ---------------------------------------------------------------------------
// Topics (for "top topics of the day"), with channel affinities
// ---------------------------------------------------------------------------
export const TOPICS = {
  christmas: 'Christmas markets', shopping: 'Shopping & retail', football: 'Preußen Münster', tatort: 'Tatort (TV)',
  weather: 'Weather', mobility: 'Mobility & parking', culture: 'Culture & museums', university: 'University & students',
  food: 'Food & cafés', civic: 'City & civic life', traditions: 'Traditions', tourism: 'Hotels & tourism'
};
const AFFINITY = {
  news: { civic: 1.8, football: 1.3, culture: 1.4, mobility: 1.3, food: 0.6, tourism: 0.6 },
  instagram: { christmas: 1.5, food: 1.6, shopping: 1.3, culture: 1.1, mobility: 0.4, civic: 0.5, tatort: 0.4 },
  facebook: { civic: 1.4, mobility: 1.3, traditions: 1.5, christmas: 1.2 },
  x: { football: 2.2, tatort: 2.2, mobility: 1.4, civic: 1.2, food: 0.4, shopping: 0.6 },
  tiktok: { christmas: 1.5, food: 1.5, shopping: 1.2, university: 1.4, civic: 0.3, mobility: 0.4 },
  youtube: { christmas: 1.6, football: 1.4, tourism: 1.5, culture: 1.2, civic: 0.3, mobility: 0.3 },
  reddit: { university: 1.8, mobility: 1.6, football: 1.3, tatort: 1.3, civic: 1.2, shopping: 0.6 },
  reviews: { food: 2.4, tourism: 2.4, christmas: 1.6, culture: 1.3, shopping: 1.1, football: 0.2, tatort: 0, university: 0.2, civic: 0.2, weather: 0.3, traditions: 0.3 }
};

// ---------------------------------------------------------------------------
// Event uplift on simulated channels (share added on that day)
// ---------------------------------------------------------------------------
const BOOST_BY_TYPE = {
  'home-match': { news: 0.45, instagram: 0.25, facebook: 0.3, x: 0.9, tiktok: 0.3, youtube: 0.45, reddit: 0.6 },
  'away-match': { news: 0.25, facebook: 0.15, x: 0.6, youtube: 0.25, reddit: 0.4 },
  culture: { news: 0.2, instagram: 0.1, facebook: 0.05 },
  city: { news: 0.25, facebook: 0.2, instagram: 0.1 },
  retail: { instagram: 0.15, facebook: 0.1, tiktok: 0.1 },
  season: { instagram: 0.2, facebook: 0.15, tiktok: 0.2, reviews: 0.1 },
  media: { news: 0.4, facebook: 0.35, x: 1.2, youtube: 0.2, reddit: 0.5, instagram: 0.1 },
  tradition: { facebook: 0.2, instagram: 0.15 },
  holiday: { news: 0.05, facebook: 0.05 },
  school: {}
};
const BOOST_BY_DATE = {
  [XMAS_START]: { news: 0.9, instagram: 1.0, facebook: 0.7, x: 0.35, tiktok: 1.1, youtube: 0.5, reddit: 0.3, reviews: 0.3 }
};
const SEASON_UPLIFT = { news: 0.1, instagram: 0.3, facebook: 0.2, x: 0.05, tiktok: 0.35, youtube: 0.25, reddit: 0.1, reviews: 0.45 };

// ---------------------------------------------------------------------------
// Assemble the real daily base
// ---------------------------------------------------------------------------
const weatherByDate = Object.fromEntries(weatherRaw.days.map((w) => [w.date, w]));
const trendsByDate = Object.fromEntries(trendsRaw.daily.map((t) => [t.date, t.value]));
const eventsByDate = EVENTS.reduce((acc, e) => { (acc[e.date] = acc[e.date] || []).push(e); return acc; }, {});

const rawDays = footfallRaw.days;
export const days = rawDays.map((d, idx) => {
  const dt = new Date(d.date + 'T12:00:00');
  const lastHour = d.hourly.reduce((acc, v, h) => (v > 0 ? h : acc), 0);
  return {
    idx, date: d.date, dow: dt.getDay(), weekday: WEEKDAYS[dt.getDay()],
    total: d.total, hourly: d.hourly,
    partial: idx === rawDays.length - 1 && lastHour < 18, lastHour,
    weather: weatherByDate[d.date], trends: trendsByDate[d.date] ?? null,
    events: eventsByDate[d.date] || [], xmas: d.date >= XMAS_START && d.date <= XMAS_END
  };
});
export const byDate = Object.fromEntries(days.map((d) => [d.date, d]));
export const fullDays = days.filter((d) => !d.partial);
export const FIRST = days[0].date;
export const LAST = days[days.length - 1].date;
export const LAST_FULL = fullDays[fullDays.length - 1].date;

// Partial last day: project a full-day value from the same weekday one week earlier
days.forEach((d) => {
  d.ff = d.total;
  if (d.partial) {
    const ref = days[d.idx - 7];
    const cut = Math.max(1, d.lastHour);
    const a = d.hourly.slice(0, cut).reduce((s, v) => s + v, 0);
    const b = ref.hourly.slice(0, cut).reduce((s, v) => s + v, 0);
    d.ff = Math.round(ref.total * (a / b));
  }
});
export const FF_MEAN = mean(fullDays.map((d) => d.total));
const SUN_MEAN = mean(days.map((d) => d.weather.sunshine));
days.forEach((d) => { d.fi = d.ff / FF_MEAN; });

// ---------------------------------------------------------------------------
// Topic weights per day
// ---------------------------------------------------------------------------
function topicWeights(d) {
  const has = (type) => d.events.some((e) => e.type === type);
  const prev = days[d.idx - 1];
  const w = {};
  w.christmas = d.date >= XMAS_START ? (d.date === XMAS_START ? 2.4 : 1.6) : d.date >= '2025-11-17' ? 0.45 : 0.1;
  w.shopping = d.dow === 0 ? 0.3 : 1 + (d.dow === 6 ? 0.5 : 0) + (has('retail') ? 1.2 : 0) + (d.date >= '2025-12-01' ? 0.3 : 0);
  w.football = has('home-match') ? 2.2 : has('away-match') ? 1.4 : prev && prev.events.some((e) => e.type.includes('match')) ? 0.5 : 0.15;
  w.tatort = has('media') ? 2.0 : prev && prev.events.some((e) => e.type === 'media') ? 0.8 : 0.05;
  w.weather = 0.25 + d.weather.precip * 0.12 + (d.weather.tMin < 0 ? 0.4 : 0);
  w.mobility = 0.2 + Math.max(0, d.fi - 1) * 1.4;
  w.culture = has('culture') ? 1.0 : d.date > '2025-11-22' ? 0.5 : 0.3;
  w.university = d.dow === 0 || d.dow === 6 ? 0.15 : 0.45;
  w.food = 0.6;
  w.civic = d.date === '2025-11-25' ? 1.3 : 0.2;
  w.traditions = has('tradition') ? 1.2 : 0.05;
  w.tourism = 0.3 + (d.date >= XMAS_START ? 0.5 : 0);
  return w;
}

// ---------------------------------------------------------------------------
// Simulation of the eight channels
// ---------------------------------------------------------------------------
days.forEach((d) => {
  const tw = topicWeights(d);
  d.topicWeights = tw;
  d.channels = {};
  let total = 0, pos = 0, neg = 0;
  CHANNELS.forEach((c) => {
    const r = seeded(c.id + '|' + d.date);
    const driverDay = c.lagged && days[d.idx - 1] ? days[d.idx - 1] : d;
    const ffPart = (1 - c.ffw) + c.ffw * driverDay.fi;
    const w = d.weather;
    const weatherF = clamp(1 + c.rain * Math.min(w.precip, 8) + c.sun * (w.sunshine - SUN_MEAN), 0.7, 1.3);
    let boost = BOOST_BY_DATE[d.date]?.[c.id] ?? 0;
    if (!BOOST_BY_DATE[d.date]) d.events.forEach((e) => { boost += BOOST_BY_TYPE[e.type]?.[c.id] ?? 0; });
    const season = d.date >= XMAS_START ? SEASON_UPLIFT[c.id] : 0;
    const noise = 0.9 + r() * 0.2;
    const value = Math.round(c.base * c.dow[d.dow] * ffPart * weatherF * (1 + boost + season) * noise);

    // sentiment
    let p = c.sent[0] + (d.date >= XMAS_START ? 0.04 : 0) + (d.events.some((e) => ['culture', 'city', 'tradition'].includes(e.type)) ? 0.02 : 0)
      - Math.min(w.precip, 8) * 0.004 + (w.sunshine - SUN_MEAN) * 0.004;
    let n = c.sent[1] + Math.max(0, d.fi - 1.4) * 0.08 + Math.min(w.precip, 8) * 0.005;
    if (d.events.some((e) => e.type === 'home-match') && (c.id === 'x' || c.id === 'reddit')) { p += 0.03; n += 0.04; }
    p = clamp(p + (r() - 0.5) * 0.06, 0.05, 0.85);
    n = clamp(n + (r() - 0.5) * 0.04, 0.02, 0.5);
    if (p + n > 0.95) p = 0.95 - n;
    const neu = 1 - p - n;

    // topics
    const aff = AFFINITY[c.id] || {};
    const scores = Object.keys(tw).map((k) => ({ id: k, s: tw[k] * (aff[k] ?? 1) * (0.85 + r() * 0.3) }));
    const sum = scores.reduce((s, x) => s + x.s, 0);
    const topics = scores.map((x) => ({ id: x.id, label: TOPICS[x.id], share: x.s / sum, count: Math.round((value * x.s) / sum) }))
      .sort((a, b) => b.share - a.share);

    d.channels[c.id] = { value, pos: p, neu, neg: n, net: Math.round((p - n) * 100), topics };
    total += value; pos += p * value; neg += n * value;
  });
  d.mentions = total;
  d.sentiment = { pos: pos / total, neg: neg / total, neu: 1 - pos / total - neg / total };
  // topics across all channels
  const agg = {};
  CHANNELS.forEach((c) => d.channels[c.id].topics.forEach((t) => { agg[t.id] = (agg[t.id] || 0) + t.count; }));
  d.topics = Object.keys(agg).map((k) => ({ id: k, label: TOPICS[k], count: agg[k], share: agg[k] / total })).sort((a, b) => b.count - a.count);
});

export const MENTIONS_MEAN = mean(fullDays.map((d) => d.mentions));
export const TRENDS_MEAN = mean(days.map((d) => d.trends));

// value accessor for any channel id (incl. Google Trends)
export function channelValue(d, id) {
  if (id === 'google-trends') return d.trends;
  if (id === 'mentions') return d.mentions;
  return d.channels[id].value;
}

// ---------------------------------------------------------------------------
// Footfall model: weekday + Christmas-market period + linear trend (complete days)
// Used for expected values, anomalies, event effects and the forecast.
// ---------------------------------------------------------------------------
const t0 = new Date(FIRST + 'T12:00:00').getTime();
const dayNo = (date) => Math.round((new Date(date + 'T12:00:00').getTime() - t0) / 864e5);
function features(date, xmas) {
  const dow = new Date(date + 'T12:00:00').getDay();
  const row = [1];
  for (let k = 1; k <= 6; k++) row.push(dow === k ? 1 : 0); // Sunday = base
  row.push(xmas ? 1 : 0);
  row.push(dayNo(date) / 7);
  return row;
}
// Multiplicative model: fitted on log(pedestrians), so effects are percentage changes
// (Sundays are ~5x lower than Saturdays, which an additive model cannot capture well).
const baseModel = ols(fullDays.map((d) => features(d.date, d.xmas)), fullDays.map((d) => Math.log(d.total)));
export const MODEL = baseModel; // sigma is on the log scale (≈ relative error)
days.forEach((d) => {
  const lp = baseModel.predict(features(d.date, d.xmas));
  d.expected = Math.exp(lp);
  d.residual = d.ff - d.expected;
  d.z = (Math.log(d.ff) - lp) / baseModel.sigma;
});
export const ANOMALIES = fullDays.filter((d) => Math.abs(d.z) > 2).map((d) => ({
  date: d.date, weekday: d.weekday, actual: d.total, expected: Math.round(d.expected), z: d.z,
  diffPct: (d.total - d.expected) / d.expected, events: d.events, weather: d.weather
}));

// ---------------------------------------------------------------------------
// Weekday-average helpers
// ---------------------------------------------------------------------------
export function weekdayAvg(dow, fn = (d) => d.total) {
  return mean(fullDays.filter((d) => d.dow === dow).map(fn));
}
export const WEEKDAY_PATTERN = [1, 2, 3, 4, 5, 6, 0].map((dow) => ({
  dow, label: WEEKDAYS_SHORT[dow], avg: weekdayAvg(dow), mentions: weekdayAvg(dow, (d) => d.mentions)
}));
export const HEATMAP = [1, 2, 3, 4, 5, 6, 0].map((dow) => {
  const ds = fullDays.filter((d) => d.dow === dow);
  return { dow, label: WEEKDAYS_SHORT[dow], hours: Array.from({ length: 24 }, (_, h) => mean(ds.map((d) => d.hourly[h]))) };
});

// ---------------------------------------------------------------------------
// Insights
// ---------------------------------------------------------------------------
const ffSeries = fullDays.map((d) => d.total);
export const CORRELATIONS = [...ALL_CHANNELS, { id: 'mentions', name: 'All mentions (total)', color: COLORS.mentions, simulated: true }]
  .map((c) => ({ id: c.id, name: c.name, color: c.color, simulated: c.simulated, r: pearson(ffSeries, fullDays.map((d) => channelValue(d, c.id))) }))
  .sort((a, b) => b.r - a.r);

// Lag analysis: correlation between footfall on day t and channel on day t+k
export function lagCorrelation(id) {
  return Array.from({ length: 8 }, (_, k) => {
    const x = [], y = [];
    for (let i = 0; i + k < days.length; i++) {
      const a = days[i], b = days[i + k];
      if (a.partial || b.partial) continue;
      x.push(a.total); y.push(channelValue(b, id));
    }
    return { lag: k, r: pearson(x, y) };
  });
}
export const LAGS = ['mentions', 'google-trends', ...CHANNELS.map((c) => c.id)].map((id) => {
  const rows = lagCorrelation(id);
  const best = rows.reduce((a, b) => (Math.abs(b.r) > Math.abs(a.r) ? b : a));
  return { id, rows, best };
});

// Weather effects: add weather to the footfall model
const wModel = ols(
  fullDays.map((d) => [...features(d.date, d.xmas), d.weather.precip, d.weather.sunshine, d.weather.tMean]),
  fullDays.map((d) => Math.log(d.total))
);
const wb = wModel.beta.length;
export const WEATHER_EFFECT = {
  // percentage change in daily footfall per unit, holding weekday, season and trend constant
  perMmRain: Math.exp(wModel.beta[wb - 3]) - 1,
  perSunHour: Math.exp(wModel.beta[wb - 2]) - 1,
  perDegree: Math.exp(wModel.beta[wb - 1]) - 1,
  r2Base: baseModel.r2,
  r2Weather: wModel.r2,
  rRainResidual: pearson(fullDays.map((d) => d.residual), fullDays.map((d) => d.weather.precip)),
  rSunResidual: pearson(fullDays.map((d) => d.residual), fullDays.map((d) => d.weather.sunshine)),
  rTempResidual: pearson(fullDays.map((d) => d.residual), fullDays.map((d) => d.weather.tMean)),
  rainyDays: fullDays.filter((d) => d.weather.precip >= 1),
  dryDays: fullDays.filter((d) => d.weather.precip < 1),
  points: fullDays.map((d) => ({ date: d.date, precip: d.weather.precip, sunshine: d.weather.sunshine, tMean: d.weather.tMean, residualPct: (d.residual / d.expected) * 100 }))
};
WEATHER_EFFECT.rainyResidualPct = mean(WEATHER_EFFECT.rainyDays.map((d) => d.residual / d.expected)) * 100;
WEATHER_EFFECT.dryResidualPct = mean(WEATHER_EFFECT.dryDays.map((d) => d.residual / d.expected)) * 100;

// Event effects: footfall vs. model expectation; mentions and search interest vs. the average
// of the same weekday on the other days (every Sunday in the period has an event, so an
// "event-free" baseline does not exist for Sundays).
const sameWeekdayOthers = (d, fn) => mean(fullDays.filter((x) => x.dow === d.dow && x.date !== d.date).map(fn));
export const EVENT_EFFECTS = fullDays.filter((d) => d.events.length).map((d) => ({
  date: d.date, weekday: d.weekday, events: d.events,
  ffPct: (d.total - d.expected) / d.expected,
  mentionsPct: d.mentions / sameWeekdayOthers(d, (x) => x.mentions) - 1,
  trendsPct: d.trends / sameWeekdayOthers(d, (x) => x.trends) - 1
}));
const normal = fullDays.filter((d) => d.events.length === 0);
const eventful = fullDays.filter((d) => d.events.length > 0);
export const EVENT_SUMMARY = {
  nEvent: eventful.length, nNormal: normal.length,
  ffEvent: mean(eventful.map((d) => (d.total - d.expected) / d.expected)),
  ffNormal: mean(normal.map((d) => (d.total - d.expected) / d.expected)),
  mentionsEvent: mean(EVENT_EFFECTS.map((e) => e.mentionsPct)),
  trendsEvent: mean(EVENT_EFFECTS.map((e) => e.trendsPct))
};

// ---------------------------------------------------------------------------
// Forecast: 7 days after the end of the dataset (18-24 Dec 2025)
// ---------------------------------------------------------------------------
export const FORECAST = Array.from({ length: 7 }, (_, i) => {
  const dt = new Date(LAST + 'T12:00:00');
  dt.setDate(dt.getDate() + i + 1);
  const date = dt.toISOString().slice(0, 10);
  const xmas = date <= XMAS_END;
  const lp = baseModel.predict(features(date, xmas));
  const half = 1.28 * baseModel.sigma; // ~80% interval on the log scale
  return {
    date, dow: dt.getDay(), weekday: WEEKDAYS[dt.getDay()], forecast: Math.round(Math.exp(lp)),
    low: Math.round(Math.exp(lp - half)), high: Math.round(Math.exp(lp + half)),
    events: EVENTS.filter((e) => e.date === date)
  };
});

// ---------------------------------------------------------------------------
// Weeks (Mon-Sun)
// ---------------------------------------------------------------------------
export const WEEKS = (() => {
  const out = [];
  days.forEach((d) => {
    const dt = new Date(d.date + 'T12:00:00');
    const monday = new Date(dt); monday.setDate(dt.getDate() - ((dt.getDay() + 6) % 7));
    const key = monday.toISOString().slice(0, 10);
    let w = out.find((x) => x.key === key);
    if (!w) { w = { key, days: [] }; out.push(w); }
    w.days.push(d);
  });
  return out.map((w, i) => ({
    ...w, index: i,
    label: `${fmtShort(w.days[0].date)} – ${fmtShort(w.days[w.days.length - 1].date)}`,
    partial: w.days.length < 7 || w.days.some((d) => d.partial)
  }));
})();
export function weekStats(w) {
  const ds = w.days;
  const per = (fn) => ds.reduce((s, d) => s + fn(d), 0);
  return {
    pedestrians: per((d) => d.total),
    pedestriansPerDay: mean(ds.map((d) => d.ff)),
    mentions: per((d) => d.mentions),
    mentionsPerDay: mean(ds.map((d) => d.mentions)),
    trends: mean(ds.map((d) => d.trends)),
    tMean: mean(ds.map((d) => d.weather.tMean)),
    precip: per((d) => d.weather.precip),
    sunshine: per((d) => d.weather.sunshine),
    rainyDays: ds.filter((d) => d.weather.precip >= 1).length,
    channels: Object.fromEntries(CHANNELS.map((c) => [c.id, per((d) => d.channels[c.id].value)])),
    sentiment: {
      pos: per((d) => d.sentiment.pos * d.mentions) / per((d) => d.mentions),
      neg: per((d) => d.sentiment.neg * d.mentions) / per((d) => d.mentions)
    },
    events: ds.flatMap((d) => d.events),
    anomalies: ANOMALIES.filter((a) => ds.some((d) => d.date === a.date))
  };
}

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------
const nf = new Intl.NumberFormat('en-GB');
export const fmt = (v) => (v == null || Number.isNaN(v) ? '–' : nf.format(Math.round(v)));
export const fmt1 = (v) => (v == null || Number.isNaN(v) ? '–' : v.toFixed(1));
export function fmtShort(date) {
  return new Date(date + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
export function fmtLong(date) {
  return new Date(date + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}
export function fmtMedium(date) {
  return new Date(date + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}
export const pct = (v, digits = 0) => (v == null || Number.isNaN(v) ? '–' : `${v > 0 ? '+' : v < 0 ? '−' : '±'}${Math.abs(v * 100).toFixed(digits)}%`);
export const signedR = (r) => (Number.isNaN(r) ? '–' : (r >= 0 ? '+' : '−') + Math.abs(r).toFixed(2));

export function weatherLabel(w) {
  if (w.precip >= 1) return 'rainy';
  if (w.sunshine >= 5) return 'sunny';
  if (w.sunshine >= 2) return 'partly sunny';
  return 'overcast';
}

export function corrWords(r) {
  const a = Math.abs(r);
  const s = a >= 0.7 ? 'strong' : a >= 0.4 ? 'moderate' : 'weak';
  return a < 0.2 ? 'no clear relationship' : `a ${s} ${r > 0 ? 'positive' : 'negative'} relationship`;
}

// Automatic one-paragraph description of a day
export function dayText(d) {
  const wdAvg = weekdayAvg(d.dow);
  const diff = (d.ff - wdAvg) / wdAvg;
  const mAvg = weekdayAvg(d.dow, (x) => x.mentions);
  const mDiff = (d.mentions - mAvg) / mAvg;
  const w = d.weather;
  const parts = [];
  parts.push(`${d.weekday}, ${weatherLabel(w)}, ${w.tMean.toFixed(1)} °C${w.precip >= 1 ? ` with ${w.precip.toFixed(1)} mm of rain` : ''}.`);
  if (d.partial) {
    parts.push(`Footfall data for this day is incomplete (recording ends around ${String(d.lastHour).padStart(2, '0')}:00); the projected full-day value is ${fmt(d.ff)} pedestrians.`);
  }
  parts.push(`${Math.abs(diff * 100).toFixed(0)}% ${diff >= 0 ? 'more' : 'fewer'} pedestrians than an average ${d.weekday}${d.partial ? ' (projected)' : ''}.`);
  parts.push(`Mentions were ${Math.abs(mDiff * 100).toFixed(0)}% ${mDiff >= 0 ? 'above' : 'below'} the ${d.weekday} average (simulated), Google search interest was ${d.trends} (period average ${TRENDS_MEAN.toFixed(0)}).`);
  if (d.events.length) parts.push(`Events: ${d.events.map((e) => e.title).join('; ')}.`);
  return parts.join(' ');
}
