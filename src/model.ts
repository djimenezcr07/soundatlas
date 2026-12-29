export type Artist = { id: number; name: string; photo: string };
export type Album = {
  id: number;
  title: string;
  date: string;
  cover: string;
  type: string;
  artist: Artist;
};
export type Track = { title: string; seconds: number };
export type Saved = { artists: Artist[]; albums: Album[] };
export function filterAlbums(
  items: Album[],
  type: string,
  year: string,
  order: string,
) {
  return items
    .filter(
      (x) => (!type || type === x.type) && (!year || x.date.startsWith(year)),
    )
    .sort((a, b) =>
      order === "title"
        ? a.title.localeCompare(b.title)
        : order === "old"
          ? a.date.localeCompare(b.date)
          : b.date.localeCompare(a.date),
    );
}
export function unique<T extends { id: number }>(items: T[]) {
  return Array.from(new Map(items.map((x) => [x.id, x])).values());
}
export function toggle<T extends { id: number }>(items: T[], item: T) {
  return items.some((x) => x.id === item.id)
    ? items.filter((x) => x.id !== item.id)
    : [item, ...items];
}
export function normalize(s: string) {
  return s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}
export function byYear(items: Album[]) {
  const totals = new Map<string, number>();
  for (const item of items) {
    const year = item.date.slice(0, 4);
    if (/^\d{4}$/.test(year)) totals.set(year, (totals.get(year) || 0) + 1);
  }
  return Array.from(totals.entries()).sort(([a], [b]) => a.localeCompare(b));
}
