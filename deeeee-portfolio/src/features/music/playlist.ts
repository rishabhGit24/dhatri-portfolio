/**
 * "Now playing" — the designer's favourite tunes.
 * Audio previews + artwork come from Apple's public iTunes Lookup API (CORS enabled);
 * the stored URLs are fallbacks if the lookup fails.
 */
export interface Song {
  trackId: number;
  title: string;
  artist: string;
  /** iPod body colour. */
  body: string;
  /** Artist line colour (contrast with the body). */
  artistColor: string;
  previewUrl: string;
  artworkUrl: string;
}

const art = (path: string) => `https://is1-ssl.mzstatic.com/image/thumb/${path}/600x600bb.jpg`;
const audio = (path: string) => `https://audio-ssl.itunes.apple.com/itunes-assets/${path}`;

export const playlist: Song[] = [
  {
    trackId: 1440859509,
    title: "Tourette's",
    artist: 'Nirvana',
    body: '#97163d',
    artistColor: '#f4b6b9',
    previewUrl: audio('AudioPreview221/v4/f8/8f/27/f88f2708-b733-8759-5d7c-e22ef2eb2f4d/mzaf_12700134079110647918.plus.aac.p.m4a'),
    artworkUrl: art('Music125/v4/e3/20/03/e32003a4-99bc-1c70-40ba-001882f35dba/00602537526840.rgb.jpg'),
  },
  {
    trackId: 278229659,
    title: 'Aurora',
    artist: 'Foo Fighters',
    body: '#9e4867',
    artistColor: '#f4b6b9',
    previewUrl: audio('AudioPreview211/v4/05/59/a0/0559a0b2-d09d-3a03-7d0b-b6d86eb53233/mzaf_14473049706238058557.plus.aac.p.m4a'),
    artworkUrl: art('Music221/v4/ef/02/55/ef025575-aa1d-efc2-f789-04f592275b8a/888880335630.jpg'),
  },
  {
    trackId: 1440896195,
    title: 'The Garden',
    artist: "Guns N' Roses",
    body: '#f4b6b9',
    artistColor: '#97163d',
    previewUrl: audio('AudioPreview221/v4/a7/49/01/a749018b-2268-6968-b9c5-629ced74f064/mzaf_17997143069087562189.plus.aac.p.m4a'),
    artworkUrl: art('Music112/v4/6a/e2/1f/6ae21fa9-c897-3be1-2967-50eefae22b93/06UMGIM05041.rgb.jpg'),
  },
  {
    trackId: 426356562,
    title: 'Corduroy',
    artist: 'Pearl Jam',
    body: '#a6b100',
    artistColor: '#312722',
    previewUrl: '',
    artworkUrl: art('Music125/v4/5c/8c/6d/5c8c6d72-ff93-5182-be87-f224db0a41e3/dj.gxlpyxpu.jpg'),
  },
  {
    trackId: 1440811892,
    title: 'The day I tried to live',
    artist: 'Soundgarden',
    body: '#c3dcea',
    artistColor: '#b23a48',
    previewUrl: audio('AudioPreview211/v4/15/fc/81/15fc816c-336c-68af-b5de-54a3322a4a82/mzaf_15691527162544387474.plus.aac.p.m4a'),
    artworkUrl: art('Music221/v4/ae/b6/d6/aeb6d672-2004-41eb-ccba-e2964643a2bc/06UMGIM18607.rgb.jpg'),
  },
];

/** How long a click plays (PRD: 15 seconds). */
export const CLIP_SECONDS = 15;

interface LookupResult {
  trackId: number;
  previewUrl?: string;
  artworkUrl100?: string;
}

/** Refresh preview/artwork URLs (Apple rotates them occasionally). */
export async function refreshPlaylist(songs: Song[], signal?: AbortSignal): Promise<Song[]> {
  const ids = songs.map((s) => s.trackId).join(',');
  const res = await fetch(`https://itunes.apple.com/lookup?id=${ids}&entity=song`, { signal });
  if (!res.ok) return songs;
  const { results } = (await res.json()) as { results: LookupResult[] };
  const byId = new Map(results.map((r) => [r.trackId, r]));
  return songs.map((s) => {
    const r = byId.get(s.trackId);
    return {
      ...s,
      previewUrl: r?.previewUrl ?? s.previewUrl,
      artworkUrl: r?.artworkUrl100?.replace('100x100bb', '600x600bb') ?? s.artworkUrl,
    };
  });
}
