import catalog from "./catalog.json";
import {
  normalize,
  unique,
  type Album,
  type Artist,
  type Track,
} from "./model";

export const artists: Artist[] = catalog.map(({ id, name, photo }) => ({
  id,
  name,
  photo,
}));
export const picks: Album[] = catalog.flatMap((a, i) =>
  a.albums.map((x) => ({ ...x, artist: artists[i] })),
);
type RawArtist = { id: number; name: string; picture_big: string };
type RawAlbum = {
  id: number;
  title: string;
  release_date: string;
  cover_big: string;
  record_type: string;
};
type List<T> = { data: T[]; next?: string; total?: number };
type Details = {
  nb_tracks: number;
  genres: List<{ name: string }>;
  tracks: List<{ title: string; duration: number }>;
  contributors: RawArtist[];
};
let sequence = 0;
const cache = new Map<string, Promise<unknown>>();
// Deezer supports JSONP on its fixed, public catalog endpoints. Never load a URL from a result.
function get<T>(path: string): Promise<T> {
  if (cache.has(path)) return cache.get(path) as Promise<T>;
  const pending = new Promise<T>((resolve, reject) => {
    const callback = "soundAtlasResult" + sequence++;
    const script = document.createElement("script");
    const done = (result?: T & { error?: unknown }) => {
      clearTimeout(timer);
      script.remove();
      Reflect.deleteProperty(window, callback);
      if (!result || result.error) reject(Error("Catalog unavailable"));
      else resolve(result);
    };
    const timer = setTimeout(() => done(), 11000);
    Reflect.set(window, callback, done);
    script.onerror = () => done();
    script.src =
      "https://api.deezer.com/" +
      path +
      (path.includes("?") ? "&" : "?") +
      "output=jsonp&callback=" +
      callback;
    document.head.append(script);
  });
  cache.set(path, pending);
  pending.catch(() => cache.delete(path));
  if (cache.size > 100) cache.delete(cache.keys().next().value!);
  return pending;
}
function artist(x: RawArtist): Artist {
  return { id: x.id, name: x.name, photo: x.picture_big };
}
export async function findArtists(q: string) {
  const key = normalize(q);
  const { data } = await get<List<RawArtist>>(
    "search/artist?q=" + encodeURIComponent(q) + "&limit=12",
  );
  return unique(data.map(artist)).sort(
    (a, b) =>
      Number(normalize(b.name) === key) - Number(normalize(a.name) === key),
  );
}
export async function getArtist(id: number) {
  return artist(await get<RawArtist>("artist/" + id));
}
export async function discography(a: Artist) {
  const items: Album[] = [];
  let index = 0;
  do {
    const page = await get<List<RawAlbum>>(
      "artist/" + a.id + "/albums?limit=100&index=" + index,
    );
    for (const x of page.data)
      items.push({
        id: x.id,
        title: x.title,
        cover: x.cover_big,
        date: x.release_date || "",
        artist: a,
        type: x.record_type || "other",
      });
    index += page.data.length;
    if (!page.next || !page.data.length || index >= (page.total ?? Infinity))
      break;
  } while (index < 2000);
  return unique(items);
}
export async function detail(id: number) {
  const album = await get<Details>("album/" + id);
  const tracks: Track[] = album.tracks.data.map((x) => ({
    title: x.title,
    seconds: x.duration,
  }));
  return {
    tracks,
    count: album.nb_tracks,
    genre: album.genres.data[0]?.name,
    credits: (album.contributors || []).map(artist),
  };
}
