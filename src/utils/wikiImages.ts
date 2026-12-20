import { slugify } from '../data/gameData';

const WIKI_CACHE_KEY = 'hcw_wiki_cache_v1';
const WIKI_API = 'https://thehuntercotw.fandom.com/api.php';

/**
 * Exact wiki article titles for reserves and weapons whose display names differ
 * slightly from their Fandom Wiki page title.
 */
const WIKI_TITLE_OVERRIDES: Record<string, string> = {
  // Reserves
  hirschfelden: 'Hirschfelden Hunting Reserve',
  laytonlake: 'Layton Lake District',
  medvedtaiga: 'Medved-Taiga National Park',
  vurhongasavanna: 'Vurhonga Savanna',
  parquefernando: 'Parque Fernando',
  yukonvalley: 'Yukon Valley',
  cuatrocolinas: 'Cuatro Colinas Game Reserve',
  silverridgepeaks: 'Silver Ridge Peaks',
  teawaroa: 'Te Awaroa National Park',
  ranchodelarroyo: 'Rancho del Arroyo',
  mississippiacres: 'Mississippi Acres Preserve',
  revontulicoast: 'Revontuli Coast',
  newenglandmountains: 'New England Mountains',
  emeraldcoastaustralia: 'Emerald Coast',
  sundarpatannepal: 'Sundarpatan',
  // Weapons with parenthetical hints or abbreviations
  whitlockmodel863030: 'Whitlock Model 86',
  coachmatelever4570: 'Coachmate Lever .45-70',
  davani4010mm: '10mm Davani',
  rcuomo243: '.243 R. Cuomo',
  rolleston45colt: '.45 Rolleston',
  virant22lr: 'Virant .22LR',
  houyirecurve: 'Houyi Recurve Bow',
  crosspointcb165: 'Crosspoint CB-165',
  mangiafico41045colt: 'Mangiafico 410/45 Colt',
  grelckdrilling: 'Grelck Drilling Rifle',
  andersson22lr: 'Andersson .22LR',
  eckers3006: 'Eckers .30-06',
  vasquezcyclone45luft: 'Vasquez Cyclone .45',
  millermodel189110g: 'Miller Model 1891',
  m1iwaniec: 'M1 Iwaniec',
  hudzik50caplock: 'Hudzik .50 Caplock',
  strandberg10sa: 'Strandberg 10SA Executive',
  arzyna300mag: 'Arzyna .300 Mag Tactical',
  jernberg4570contender: '.45-70 Jernberg Superior',
  zarza10308: 'Zarza-10 .308',
  zarza15223: 'Zarza-15 .223',
  zarza1522lr: 'Zarza-15 .22LR',
  perry308: 'Perry .308',
  quistreaper762x39: 'Quist Reaper 7.62x39',
  hansson3006: 'Hansson .30-06',
  vallgarda375: 'Vallgarda .375',
  forselite300: 'Fors Elite .300',
  johansson450: 'Johansson .450',
  olssonmodel23: 'Olsson Model 23',
  malmer7mmmagnum: 'Malmer 7mm Magnum',
  tsurugilrr338: 'Tsurugi LRR .338',
  kotercb65: 'Koter CB-65 Bow',
  bearclawcb60: 'Bearclaw Lite CB-60',
  razorbackcb60: 'Razorback Lite CB-60',
  hawkedgecb70: 'Hawk Edge CB-70',
  rangemaster338: 'Rangemaster 338',
  '270huntsman': '.270 Huntsman',
  '223docent': '.223 Docent',
  '300canningmagnum': '.300 Canning Magnum',
  focoso357: 'Focoso 357',
  panther44magnum: 'Panther .44 Magnum',
  rhino454: 'Rhino 454',
  cavershamsteward12g: 'Caversham Steward 12G',
  cacciatore12g: 'Cacciatore 12G',
  nordin20sa: 'Nordin 20SA',
  streckersxs20g: 'Strecker SxS 20G',
  martensson65mm: 'Mårtensson 6.5mm',
  flsporter303: 'F.L. Sporter .303',
  cousomodel1897: 'Couso Model 1897',
  kullman22h: 'Kullman .22H',
  curman50inline: 'Curman .50 Inline',
  zaganvarminter22250: 'Zagan Varminter .22-250',
  gandhare577450: 'Gandhare Rifle',
  king470db: 'King 470DB',
  alexanderlongbow: 'Alexander Longbow',
  moradimodel1894: 'Moradi Model 1894',
  solokhinmn1890: 'Solokhin MN1890',
  salzwiesenpark: 'Salzwiesen Park',
  askiyridgepreserve: 'Askiy Ridge Preserve',
  torrnansithean: 'Tòrr nan Sithean',
  intisuyuperu: 'Intisuyu',
  goodnightranchtexas: 'Goodnight Ranch',
  stenbergtakedownrecurve: 'Stenberg Takedown Recurve',
  gopi10ggrand: 'GOPI 10G Grand',
  hween4590buffalo: 'HWEEN .45-90 Buffalo',
  humphrey10gcoachgun: 'Humphrey 10G Coach Gun',
  maijo4440special: 'Maijo .44-40 Special',
  dahlercb150: 'Dahler CB-150',
};

/**
 * Alternative wiki page titles & spellings checked in stage 2 when the primary title misses.
 */
const WIKI_TITLE_ALIASES: Record<string, string[]> = {
  jernberg4570contender: ['.45-70 Jernberg Superior', 'Jernberg Superior', 'Jernberg .45-70'],
  davani4010mm: ['10mm Davani', 'Davani 40'],
  rcuomo243: ['.243 R. Cuomo', 'R. Cuomo .243', 'R.Cuomo .243'],
  rolleston45colt: ['.45 Rolleston', 'Rolleston .45'],
  coachmatelever4570: ['Coachmate Lever .45-70', 'Coachmate Lever 45-70'],
  whitlockmodel863030: ['Whitlock Model 86', 'Whitlock Model 86 .30-30'],
  vasquezcyclone45luft: ['Vasquez Cyclone .45', 'Vasquez Cyclone'],
  millermodel189110g: ['Miller Model 1891', 'Miller 1891'],
  strandberg10sa: ['Strandberg 10SA Executive', 'Strandberg 10SA'],
  arzyna300mag: ['Arzyna .300 Mag Tactical', 'Arzyna .300 Mag'],
  kotercb65: ['Koter CB-65 Bow', 'Koter CB-65'],
  crosspointcb165: ['Crosspoint CB-165', 'CrossPoint CB-165'],
  houyirecurve: ['Houyi Recurve Bow', 'Houyi Recurve'],
  razorbackcb60: ['Razorback Lite CB-60', 'Razorback CB-60'],
  hawkedgecb70: ['Hawk Edge CB-70', 'Hawk Edge CB 70'],
  bearclawcb60: ['Bearclaw Lite CB-60', 'Bearclaw CB-60'],
  focoso357: ['Focoso 357', 'Focoso .357'],
  gandhare577450: ['Gandhare Rifle', 'Gandhare .577/450'],
  mangiafico41045colt: ['Mangiafico 410/45 Colt', 'Mangiafico .410/.45 Colt'],
  grelckdrilling: ['Grelck Drilling Rifle', 'Grelck Drilling'],
  martensson65mm: ['Mårtensson 6.5mm', 'Martensson 6.5mm', 'Mårtensson 6.5mm Thunder'],
  flsporter303: ['F.L. Sporter .303', 'FL Sporter .303'],
  quistreaper762x39: ['Quist Reaper 7.62x39', 'Quist Reaper 7.62×39'],
  vallgarda375: ['Vallgarda .375', 'Vallgarda 375'],
  forselite300: ['Fors Elite .300', 'Fors Elite 300'],
  johansson450: ['Johansson .450', 'Johansson 450'],
  perry308: ['Perry .308', 'Perry 308'],
  hansson3006: ['Hansson .30-06', 'Hansson 30-06'],
  zarza10308: ['Zarza-10 .308', 'ZARZA-10 .308'],
  zarza15223: ['Zarza-15 .223', 'ZARZA-15 .223'],
  zarza1522lr: ['Zarza-15 .22LR', 'ZARZA-15 .22LR'],
  zaganvarminter22250: ['Zagan Varminter .22-250', 'Zagan Varminter'],
  curman50inline: ['Curman .50 Inline', 'Curman 50 Inline'],
  kullman22h: ['Kullman .22H', 'Kullman 22H'],
  hudzik50caplock: ['Hudzik .50 Caplock', 'Hudzik 50 Caplock'],
  panther44magnum: ['Panther .44 Magnum', 'Sundberg 454'],
  emeraldcoastaustralia: ['Emerald Coast', 'Emerald Coast Australia'],
  sundarpatannepal: ['Sundarpatan', 'Sundarpatan Nepal'],
  salzwiesenpark: ['Salzwiesen Park', 'Salzwiesen'],
  askiyridgepreserve: ['Askiy Ridge Preserve', 'Askiy Ridge'],
  torrnansithean: ['Tòrr nan Sithean', 'Torr nan Sithean'],
  intisuyuperu: ['Intisuyu (Peru)', 'Intisuyu'],
  goodnightranchtexas: ['Goodnight Ranch (Texas)', 'Goodnight Ranch'],
  hween4590buffalo: ['HWEEN .45-90 Buffalo', 'HWEEN 45-90 Buffalo', 'HWEEN .45-90'],
  humphrey10gcoachgun: ['Humphrey 10G Coach Gun', 'Humphrey 10G'],
  maijo4440special: ['Maijo .44-40 Special', 'Maijo .44-40'],
  gopi10ggrand: ['GOPI 10G Grand', 'GOPI 10G'],
  stenbergtakedownrecurve: ['Stenberg Takedown Recurve', 'Stenberg Recurve'],
  dahlercb150: ['Dahler CB-150', 'Dahler CB 150'],
};

export interface WikiCacheEntry {
  url: string | null; // null means checked & not found / unavailable
  ts: number;
}

export function loadWikiCache(): Record<string, WikiCacheEntry> {
  try {
    const raw = localStorage.getItem(WIKI_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed ? parsed : {};
  } catch {
    return {};
  }
}

export function saveWikiCache(cache: Record<string, WikiCacheEntry>) {
  try {
    localStorage.setItem(WIKI_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore quota errors
  }
}

export function clearWikiCache() {
  try {
    localStorage.removeItem(WIKI_CACHE_KEY);
  } catch {
    // ignore
  }
}

export function getWikiTitle(name: string): string {
  const s = slugify(name);
  return WIKI_TITLE_OVERRIDES[s] || name;
}

interface MediaWikiPage {
  title?: string;
  index?: number;
  missing?: boolean;
  thumbnail?: { source?: string; width?: number; height?: number };
  original?: { source?: string; width?: number; height?: number };
}

interface MediaWikiQueryResponse {
  query?: {
    normalized?: Array<{ from: string; to: string }>;
    redirects?: Array<{ from: string; to: string }>;
    pages?: Record<string, MediaWikiPage>;
  };
}

/**
 * Strips Fandom revision query suffix to keep image URL clean & high-res
 * while staying within thumbnail bounds (~400-600px wide for fast wheel scrolling).
 */
function normalizeWikiImageUrl(raw: string): string {
  return raw;
}

function pickPageImage(page?: MediaWikiPage): string | null {
  if (!page || page.missing) return null;
  const thumb = page.thumbnail;
  if (thumb?.source && (!thumb.width || thumb.width >= 100)) {
    return normalizeWikiImageUrl(thumb.source);
  }
  const orig = page.original;
  if (orig?.source && (!orig.width || orig.width >= 100)) {
    return normalizeWikiImageUrl(orig.source);
  }
  return null;
}

async function queryWikiTitles(titles: string[]): Promise<Map<string, string>> {
  const found = new Map<string, string>();
  if (titles.length === 0) return found;
  const params = new URLSearchParams({
    action: 'query',
    origin: '*',
    format: 'json',
    redirects: '1',
    prop: 'pageimages',
    piprop: 'thumbnail|original',
    pithumbsize: '560',
    titles: titles.join('|'),
  });
  const res = await fetch(`${WIKI_API}?${params.toString()}`, {
    method: 'GET',
    mode: 'cors',
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = (await res.json()) as MediaWikiQueryResponse;

  const reverseMap = new Map<string, string>();
  json.query?.normalized?.forEach((n) => reverseMap.set(n.to, n.from));
  json.query?.redirects?.forEach((r) => {
    const orig = reverseMap.get(r.from) || r.from;
    reverseMap.set(r.to, orig);
  });

  const pages = json.query?.pages || {};
  Object.values(pages).forEach((page) => {
    if (!page?.title) return;
    const imgUrl = pickPageImage(page);
    if (!imgUrl) return;
    let lookup = page.title;
    found.set(lookup, imgUrl);
    let guard = 0;
    while (reverseMap.has(lookup) && guard < 5) {
      lookup = reverseMap.get(lookup)!;
      found.set(lookup, imgUrl);
      guard++;
    }
  });
  return found;
}

/**
 * Stage 3 fallback: uses MediaWiki generator=search to locate pages even when
 * punctuation, caliber order, or parenthetical tags differ from our catalog name.
 */
async function searchWikiImage(queryText: string): Promise<string | null> {
  const cleanQuery = queryText.replace(/\([^)]*\)/g, '').trim();
  if (!cleanQuery) return null;
  try {
    const params = new URLSearchParams({
      action: 'query',
      origin: '*',
      format: 'json',
      redirects: '1',
      generator: 'search',
      gsrsearch: cleanQuery,
      gsrlimit: '4',
      prop: 'pageimages',
      piprop: 'thumbnail|original',
      pithumbsize: '560',
    });
    const res = await fetch(`${WIKI_API}?${params.toString()}`, {
      method: 'GET',
      mode: 'cors',
    });
    if (!res.ok) return null;
    const json = (await res.json()) as MediaWikiQueryResponse;
    const pages = Object.values(json.query?.pages || {}).sort(
      (a, b) => (a.index ?? 99) - (b.index ?? 99)
    );
    for (const page of pages) {
      const url = pickPageImage(page);
      if (url) return url;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * 3-stage MediaWiki batch fetcher:
 * 1) Exact override / canonical title batch with redirect resolution
 * 2) Alternative title aliases for misses
 * 3) generator=search fallback for any stubborn weapons/reserves
 */
export async function fetchWikiImagesBatch(
  names: string[],
  existingCache: Record<string, WikiCacheEntry>,
  onProgress?: (updated: Record<string, WikiCacheEntry>, done: number, total: number) => void,
  opts?: { forceMissingOnly?: boolean }
): Promise<Record<string, WikiCacheEntry>> {
  const cache: Record<string, WikiCacheEntry> = { ...existingCache };
  const uniqueNames = Array.from(new Set(names));
  const toFetch = uniqueNames.filter((n) => {
    const k = slugify(n);
    const entry = cache[k];
    if (opts?.forceMissingOnly) {
      return !entry?.url;
    }
    if (!entry) return true;
    const age = Date.now() - entry.ts;
    return entry.url ? age > 14 * 864e5 : age > 3 * 864e5;
  });

  if (toFetch.length === 0) {
    onProgress?.(cache, uniqueNames.length, uniqueNames.length);
    return cache;
  }

  const chunkSize = 18;
  let processed = uniqueNames.length - toFetch.length;

  // Stage 1: Primary title lookup
  const unresolved: string[] = [];
  for (let i = 0; i < toFetch.length; i += chunkSize) {
    const chunk = toFetch.slice(i, i + chunkSize);
    const titleToSlugs = new Map<string, string[]>();
    const titles: string[] = [];

    chunk.forEach((name) => {
      const t = getWikiTitle(name);
      const s = slugify(name);
      if (!titleToSlugs.has(t)) {
        titleToSlugs.set(t, []);
        titles.push(t);
      }
      titleToSlugs.get(t)!.push(s);
    });

    try {
      const hits = await queryWikiTitles(titles);
      chunk.forEach((name) => {
        const sl = slugify(name);
        const primary = getWikiTitle(name);
        const imgUrl = hits.get(primary) || null;
        if (imgUrl) {
          cache[sl] = { url: imgUrl, ts: Date.now() };
        } else {
          unresolved.push(name);
        }
      });
    } catch {
      chunk.forEach((name) => {
        if (!cache[slugify(name)]?.url) unresolved.push(name);
      });
    }

    processed += chunk.length;
    saveWikiCache(cache);
    onProgress?.({ ...cache }, processed, uniqueNames.length);
  }

  // Stage 2: Alias title batch lookup for unresolved entries
  const stillMissing: string[] = [];
  if (unresolved.length > 0) {
    const aliasTitles: string[] = [];
    const nameAliases = new Map<string, string[]>();
    unresolved.forEach((name) => {
      const sl = slugify(name);
      const baseClean = name.replace(/\([^)]*\)/g, '').trim();
      const extras = Array.from(
        new Set([...(WIKI_TITLE_ALIASES[sl] || []), baseClean, name])
      ).filter((t) => t && t !== getWikiTitle(name));
      nameAliases.set(name, extras);
      extras.forEach((t) => {
        if (!aliasTitles.includes(t)) aliasTitles.push(t);
      });
    });

    const aliasHits = new Map<string, string>();
    for (let i = 0; i < aliasTitles.length; i += 20) {
      try {
        const part = await queryWikiTitles(aliasTitles.slice(i, i + 20));
        part.forEach((v, k) => aliasHits.set(k, v));
      } catch {
        // continue gracefully to stage 3
      }
    }

    unresolved.forEach((name) => {
      const sl = slugify(name);
      const al = nameAliases.get(name) || [];
      const hitUrl = al.map((t) => aliasHits.get(t)).find(Boolean) || null;
      if (hitUrl) {
        cache[sl] = { url: hitUrl, ts: Date.now() };
      } else {
        stillMissing.push(name);
      }
    });
    saveWikiCache(cache);
    onProgress?.({ ...cache }, uniqueNames.length, uniqueNames.length);
  }

  // Stage 3: generator=search fallback (capped concurrency to stay polite to Fandom API)
  for (const name of stillMissing) {
    const sl = slugify(name);
    const hitUrl = await searchWikiImage(name);
    cache[sl] = { url: hitUrl, ts: Date.now() };
    saveWikiCache(cache);
    onProgress?.({ ...cache }, uniqueNames.length, uniqueNames.length);
  }

  return cache;
}

/**
 * Force-retries only catalog items that currently lack a valid Wiki image URL.
 */
export async function retryMissingWikiImages(
  names: string[],
  existingCache: Record<string, WikiCacheEntry>,
  onProgress?: (updated: Record<string, WikiCacheEntry>, done: number, total: number) => void
): Promise<{ cache: Record<string, WikiCacheEntry>; found: number; remaining: number }> {
  const beforeMissing = names.filter((n) => !existingCache[slugify(n)]?.url).length;
  const cache = await fetchWikiImagesBatch(names, existingCache, onProgress, {
    forceMissingOnly: true,
  });
  const afterMissing = names.filter((n) => !cache[slugify(n)]?.url).length;
  return {
    cache,
    found: Math.max(0, beforeMissing - afterMissing),
    remaining: afterMissing,
  };
}
