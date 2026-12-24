/**
 * Background music: a 30 s preview streamed from Apple's public iTunes API, like "Now playing".
 * Apple picks which 30 s of the song it is.
 */
interface Track {
  trackId: number;
  title: string;
  /** Used if the lookup fails (Apple rotates the URLs occasionally). */
  previewUrl: string;
}

const preview = (path: string) =>
  `https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview${path}.plus.aac.p.m4a`;

const tracks = {
  fourteenYears: {
    trackId: 1389971323,
    title: '14 Years',
    previewUrl: preview(
      '221/v4/1d/81/2f/1d812f1b-8e9c-5e4a-bb52-fd13a9929710/mzaf_1757825477911522063',
    ),
  },
  yesterdays: {
    trackId: 1389971324,
    title: 'Yesterdays',
    previewUrl: preview(
      '211/v4/66/8d/d7/668dd7c1-8d30-b5de-ce50-fb6853667707/mzaf_16661510613605426371',
    ),
  },
} satisfies Record<string, Track>;

/** The song that plays. To try the other one: tracks.fourteenYears */
export const jungleTrack: Track = tracks.yesterdays;

async function download(url: string, signal: AbortSignal): Promise<ArrayBuffer> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Preview: ${res.status}`);
  return res.arrayBuffer();
}

/** The preview's bytes: the stored URL first, then a fresh one from Apple if that has moved. */
export async function loadPreview(track: Track, signal: AbortSignal): Promise<ArrayBuffer> {
  try {
    return await download(track.previewUrl, signal);
  } catch (error) {
    if (signal.aborted) throw error;
    const res = await fetch(`https://itunes.apple.com/lookup?id=${track.trackId}&entity=song`, {
      signal,
    });
    const { results } = (await res.json()) as { results: { previewUrl?: string }[] };
    const url = results[0]?.previewUrl;
    if (!url) throw error;
    return download(url, signal);
  }
}
