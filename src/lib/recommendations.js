// Marketing recommendations derived from the analysed data.
// Numbers are computed from the data layer, so the texts stay consistent with the charts.
import trendsRaw from '../data/trends.json';
import {
  WEEKDAY_PATTERN, HEATMAP, WEATHER_EFFECT, LAGS, byDate, TRENDS_MEAN, fmt, pct, CORRELATIONS
} from './data.js';
import { mean } from './stats.js';

const sat = WEEKDAY_PATTERN.find((w) => w.dow === 6).avg;
const sun = WEEKDAY_PATTERN.find((w) => w.dow === 0);
const monThu = mean(WEEKDAY_PATTERN.filter((w) => w.dow >= 1 && w.dow <= 4).map((w) => w.avg));
const satHeat = HEATMAP.find((h) => h.dow === 6).hours;
const peakHour = satHeat.indexOf(Math.max(...satHeat));
const reviewsLag = LAGS.find((l) => l.id === 'reviews');
const instaR = CORRELATIONS.find((c) => c.id === 'instagram').r;
const q = (name) => trendsRaw.topQueries.find((x) => x.query === name)?.value;
const rising = (name) => trendsRaw.risingQueries.find((x) => x.query === name)?.label;
const sunMentionsShare = sun.mentions / mean(WEEKDAY_PATTERN.filter((w) => w.dow !== 0).map((w) => w.mentions));

export const RECOMMENDATIONS = [
  {
    id: 'r1', priority: 'High', title: 'Focus paid social on Saturdays and Advent weekends',
    basis: `Saturday is the busiest day on Ludgeristraße (Ø ${fmt(sat)} pedestrians, ${Math.round((sat / monThu - 1) * 100)}% more than Mon–Thu). Instagram volume moves closely with footfall (r = ${instaR.toFixed(2)}, simulated).`,
    recommendation: 'Schedule city-centre campaigns (events, shopping, Christmas markets) on Instagram and TikTok from Thursday to Saturday morning, so content reaches people while they plan their weekend visit.',
    effect: 'Higher reach per euro, because content runs when interest in visiting the city centre is highest.',
    channels: ['instagram', 'tiktok']
  },
  {
    id: 'r2', priority: 'High', title: 'Publish Christmas market information early and searchably',
    basis: `"weihnachtsmarkt münster" is among the top Google queries (relative value ${q('weihnachtsmarkt münster')}), and "öffnungszeiten weihnachtsmarkt münster" rose by ${rising('öffnungszeiten weihnachtsmarkt münster')} (real Google Trends data).`,
    recommendation: 'Provide one clear landing page with opening hours, market locations, arrival and parking, live before the opening day, and link it from all channels.',
    effect: 'More visitors find practical information directly, fewer support requests, better arrival planning.',
    channels: ['google-trends', 'news']
  },
  {
    id: 'r3', priority: 'High', title: 'Use Preußen Münster home matches as a city marketing stage',
    basis: `The two highest Google search days were the home matches against Schalke (22 Nov: ${byDate['2025-11-22'].trends}) and Hannover (5 Dec: ${byDate['2025-12-05'].trends}), compared with a period average of ${TRENDS_MEAN.toFixed(0)} (real data).`,
    recommendation: 'Run joint campaigns with the club on match days: city-centre offers for away fans, Christmas market tips in match communication, and posts on X and Instagram around kick-off.',
    effect: 'Converts national attention on match days into city-centre visits and positive coverage.',
    channels: ['x', 'instagram', 'news']
  },
  {
    id: 'r4', priority: 'Medium', title: 'Prepare a rainy-day programme',
    basis: `After adjusting for weekday and season, rainy days (≥ 1 mm) were on average ${pct(WEATHER_EFFECT.rainyResidualPct / 100, 1)} vs. expectation and dry days ${pct(WEATHER_EFFECT.dryResidualPct / 100, 1)} (real footfall and weather). In the model, each mm of rain changes daily footfall by ${pct(WEATHER_EFFECT.perMmRain, 1)}.`,
    recommendation: 'Prepare content for rainy days (museums, cafés, indoor shopping, covered markets) and publish it automatically when the forecast shows rain.',
    effect: 'Cushions the drop in visitors on bad-weather days and keeps sentiment positive.',
    channels: ['instagram', 'facebook']
  },
  {
    id: 'r5', priority: 'Medium', title: 'Collect reviews the day after busy days',
    basis: `Review volume correlates most strongly with footfall ${reviewsLag.best.lag} day${reviewsLag.best.lag === 1 ? '' : 's'} earlier (r = ${reviewsLag.best.r.toFixed(2)}, simulated).`,
    recommendation: 'After peak days (Saturdays, events), actively ask visitors for reviews via QR codes at the markets and in partner shops, and respond to new reviews within 24 hours.',
    effect: 'More and better reviews on portals such as TripAdvisor, which in turn influence future visits.',
    channels: ['reviews']
  },
  {
    id: 'r6', priority: 'Medium', title: 'Steer crowds away from the Saturday peak',
    basis: `The busiest hour is Saturday ${String(peakHour).padStart(2, '0')}:00–${String(peakHour + 1).padStart(2, '0')}:00 with Ø ${fmt(satHeat[peakHour])} pedestrians, while Saturday 10:00–11:00 averages ${fmt(satHeat[10])} (${Math.round((1 - satHeat[10] / satHeat[peakHour]) * 100)}% less, real data).`,
    recommendation: 'Communicate quieter times (weekday evenings, Saturday morning), park-and-ride and cycling routes on Facebook and in local news before Advent weekends.',
    effect: 'Better visitor experience and a more even use of the city centre during the busiest weekends.',
    channels: ['facebook', 'news']
  },
  {
    id: 'r7', priority: 'Medium', title: 'Use the "Tatort" effect for city storytelling',
    basis: `On 7 Dec, when a new Münster "Tatort" was broadcast, search interest reached ${byDate['2025-12-07'].trends}; "münster tatort" is a top query (relative value ${q('münster tatort')}, real data).`,
    recommendation: 'Plan content about filming locations and guided "Tatort" walks around broadcast dates and promote them on X, Instagram and YouTube.',
    effect: 'Turns national TV attention into interest in visiting the city.',
    channels: ['x', 'instagram', 'youtube']
  },
  {
    id: 'r8', priority: 'Low', title: 'Strengthen weekday visits',
    basis: `Mon–Thu average ${fmt(monThu)} pedestrians per day, ${Math.round((1 - monThu / sat) * 100)}% less than Saturday (real data).`,
    recommendation: 'Promote after-work shopping and weekday evening offers at the Christmas markets, for example to students and employees in the city centre.',
    effect: 'Better distribution of visitors across the week and more turnover on weaker days.',
    channels: ['instagram', 'facebook']
  },
  {
    id: 'r9', priority: 'Low', title: 'Keep the conversation going on Sundays',
    basis: `On Sundays, footfall drops to Ø ${fmt(sun.avg)} because shops are closed, while online mentions stay at ${Math.round(sunMentionsShare * 100)}% of the other days (footfall real, mentions simulated).`,
    recommendation: 'Use Sundays for storytelling (city history, Advent impressions, preview of the coming week) instead of shopping promotions.',
    effect: 'Stable visibility and stronger image without competing with closed shops.',
    channels: ['instagram', 'youtube']
  },
  {
    id: 'r10', priority: 'Low', title: 'Address students before the Christmas break',
    basis: `"uni münster" is the second most frequent query related to Münster (relative value ${q('uni münster')}, real data). The university Christmas break starts on 22 Dec.`,
    recommendation: 'Target students with city-centre offers (Christmas markets, gift shopping) in the last two weeks before the break, for example via TikTok and Reddit.',
    effect: 'Activates a large local target group before many students leave the city.',
    channels: ['tiktok', 'reddit']
  }
];
