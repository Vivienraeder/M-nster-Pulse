// Real events in Münster in the dataset period (10 Nov - 17 Dec 2025) and the 7-day forecast window (18 - 24 Dec 2025).
// type: "home-match" | "away-match" | "city" | "culture" | "media" | "holiday" | "retail" | "season" | "tradition" | "school"
// source: where the date was verified. "Calendar" = fixed calendar date.
export const EVENTS = [
  { date: '2025-11-11', title: "St. Martin's Day / start of carnival season", type: 'tradition', source: 'Calendar' },
  { date: '2025-11-16', title: 'Volkstrauertag (quiet public day in NRW)', type: 'holiday', source: 'NRW public holiday law (Feiertagsgesetz NRW)' },
  { date: '2025-11-22', title: 'Preußen Münster vs. FC Schalke 04 (home)', type: 'home-match', source: '2. Bundesliga fixture list / ESPN match page' },
  { date: '2025-11-22', title: 'New exhibitions open at Kunstmuseum Pablo Picasso', type: 'culture', source: 'Kunstmuseum Pablo Picasso / ms-aktuell.de' },
  { date: '2025-11-23', title: 'Totensonntag (quiet public day in NRW)', type: 'holiday', source: 'NRW public holiday law (Feiertagsgesetz NRW)' },
  { date: '2025-11-24', title: 'Christmas markets open (until 23 Dec)', type: 'city', source: 'City of Münster press release' },
  { date: '2025-11-25', title: 'Orange Day: Historic Town Hall illuminated', type: 'city', source: 'City of Münster event list for 25 Nov 2025' },
  { date: '2025-11-28', title: 'Black Friday', type: 'retail', source: 'Calendar' },
  { date: '2025-11-30', title: '1st Sunday of Advent', type: 'season', source: 'Calendar' },
  { date: '2025-11-30', title: 'Arminia Bielefeld vs. Preußen Münster (away, 1:2)', type: 'away-match', source: '2. Bundesliga matchday 14 / ESPN match page' },
  { date: '2025-12-05', title: 'Preußen Münster vs. Hannover 96 (home, 2:2)', type: 'home-match', source: '2. Bundesliga matchday 15 / Sportschau, ESPN' },
  { date: '2025-12-06', title: 'St. Nicholas Day', type: 'tradition', source: 'Calendar' },
  { date: '2025-12-07', title: '2nd Sunday of Advent', type: 'season', source: 'Calendar' },
  { date: '2025-12-07', title: 'Münster "Tatort" premiere on ARD: "Die Erfindung des Rades"', type: 'media', source: 'ms-aktuell.de' },
  { date: '2025-12-14', title: '3rd Sunday of Advent', type: 'season', source: 'Calendar' },
  // forecast window
  { date: '2025-12-21', title: '4th Sunday of Advent', type: 'season', source: 'Calendar' },
  { date: '2025-12-22', title: 'NRW school Christmas holidays and university Christmas break begin (until 6 Jan)', type: 'school', source: 'NRW school holiday calendar; University of Münster calendar WS 2025/26' },
  { date: '2025-12-22', title: 'Lichtermarkt closes', type: 'city', source: 'City of Münster' },
  { date: '2025-12-23', title: 'Last day of the Christmas markets', type: 'city', source: 'City of Münster press release' },
  { date: '2025-12-24', title: 'Christmas Eve (shops close early)', type: 'holiday', source: 'Calendar' }
];

export const EVENT_TYPE_LABEL = {
  'home-match': 'Football (home)', 'away-match': 'Football (away)', city: 'City event', culture: 'Culture',
  media: 'Media', holiday: 'Public holiday', retail: 'Retail', season: 'Season', tradition: 'Tradition', school: 'School & university'
};

// Context that is relevant for the period but has no single date inside it
export const CONTEXT_NOTES = [
  'University of Münster lecture period WS 2025/26 runs from 13 Oct 2025 to 6 Feb 2026, so students are in town for the whole dataset period.',
  'No public holidays (non-working days) in NRW fall within 10 Nov - 17 Dec 2025.',
  'No shop-opening Sunday (verkaufsoffener Sonntag) took place in Münster city centre in this period.',
  'Other recurring events such as the Münster Marathon (September) and the semester start (October) lie outside the dataset period.'
];

export const EVENT_SOURCES = [
  { label: 'City of Münster: Christmas markets start on 24 November', url: 'https://www.stadt-muenster.de/aktuelles/newsdetail/muensters-weihnachtsmaerkte-starten-am-24-november' },
  { label: 'City of Münster: events for 25 November 2025', url: 'https://www.stadt-muenster.de/fileadmin/user_upload/stadt-muenster/17_gleichstellung/pdf/ab_Otober_2023/Veranstaltungen_zum_25._November_2025_barrierefreie_Version.pdf' },
  { label: 'ESPN: Preußen Münster vs. Schalke (22 Nov 2025)', url: 'https://global.espn.com/football/match/_/gameId/747134/schalke-04-preußen-munster' },
  { label: 'ESPN: Arminia Bielefeld vs. Preußen Münster (30 Nov 2025)', url: 'https://global.espn.com/football/match/_/gameId/747141/preußen-munster-arminia-bielefeld' },
  { label: 'Bundesliga.com: Preußen Münster vs. Hannover 96, matchday 15', url: 'https://www.bundesliga.com/de/2bundesliga/spieltag/2025-2026/15/sc-preusen-muenster-vs-hannover-96/liveticker' },
  { label: 'ms-aktuell.de: Münster Tatort broadcast date', url: 'https://ms-aktuell.de/muenster/muenster-tatort-sendetermin-fuer-die/' },
  { label: 'ms-aktuell.de: Advent in Münster (markets, culture)', url: 'https://ms-aktuell.de/?p=86044' },
  { label: 'ms-aktuell.de: shop-opening Sundays NRW 2025', url: 'https://ms-aktuell.de/muenster/verkaufsoffene-sonntage-nrw-2025/' },
  { label: 'Kalenderpedia: school holidays NRW 2025/26', url: 'https://www.kalenderpedia.de/ferien/ferien-nrw-schuljahr-2025-2026.html' }
];
