import {
  useState,
  useEffect,
  useRef,
  createContext,
  useContext,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Search,
  X,
  Plus,
  Disc3,
  AudioLines,
  Library,
  Globe2,
  Compass,
  ChartNoAxesColumn,
  LoaderCircle,
} from "lucide-react";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/space-grotesk/index.css";
import "./style.css";
import {
  artists,
  picks,
  findArtists,
  discography,
  detail,
  getArtist,
} from "./api";
import {
  type Artist,
  type Album,
  type Saved,
  toggle,
  byYear,
  normalize,
  unique,
  filterAlbums,
} from "./model";
import { useStored, useLoad } from "./hooks";

function useLibrary() {
  const [es, setEs] = useStored("spanish", false);
  const t = (en: string, spanish: string) => (es ? spanish : en);
  const [saved, setSaved] = useStored<Saved>("saved", {
    artists: [],
    albums: [],
  });
  const [recent, setRecent] = useStored<Artist[]>("recent", []);
  const [pair, setPair] = useStored<Artist[]>("compare", []);
  const [album, show] = useState<Album | null>(null);
  const [picker, pick] = useState<number | null>(null);
  const [route, setRoute] = useState(location.hash.slice(1) || "discover");
  const [warning, warn] = useState(false);
  useEffect(() => {
    function change() {
      setRoute(location.hash.slice(1) || "discover");
      show(null);
      pick(null);
      window.scrollTo(0, 0);
    }
    function fail() {
      warn(true);
    }
    addEventListener("hashchange", change);
    addEventListener("storagefailure", fail);
    return () => {
      removeEventListener("hashchange", change);
      removeEventListener("storagefailure", fail);
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = es ? "es" : "en";
  }, [es]);
  function go(path: string) {
    show(null);
    pick(null);
    location.hash = path;
    window.scrollTo(0, 0);
  }
  function visit(a: Artist) {
    setRecent(unique([a, ...recent]).slice(0, 12));
    go("artist/" + a.id);
  }
  function compare(a: Artist) {
    setPair([a, ...pair.filter((b) => b.id !== a.id)].slice(0, 2));
    go("compare");
  }
  return {
    es,
    setEs,
    t,
    saved,
    setSaved,
    album,
    show,
    route,
    go,
    visit,
    recent,
    setRecent,
    pair,
    setPair,
    picker,
    pick,
    compare,
    warning,
  };
}
const LibraryContext = createContext<ReturnType<typeof useLibrary>>(null!);
const useApp = () => useContext(LibraryContext);
const features = [
  ["Currents", "Psychedelic pop", "Pop psicodélico", "#854598", "#331744"],
  ["After Hours", "R&B", "R&B", "#a3423e", "#43161a"],
  ["Un Verano Sin Ti", "Reggaeton", "Reguetón", "#ce6742", "#56233d"],
  ["SOS", "R&B", "R&B", "#30679a", "#102944"],
];
const featured = features.map(([title]) =>
  picks.find((a) => a.title === title)!,
);
const popular = [1, 2, 3, 5, 4, 6, 12, 8, 0, 13, 9, 7, 15, 10, 11, 14].map(
  (i) => artists[i],
);
const essentials = [
  "Blonde",
  "HIT ME HARD AND SOFT",
  "DAMN.",
  "AM",
  "Random Access Memories",
  "Born To Die",
  "After Hours",
  "SOS",
  "Un Verano Sin Ti",
  "In Rainbows",
  "Currents",
  "Plastic Beach",
  "The Slow Rush",
  "GNX",
  "Dawn FM",
  "Ctrl",
  "Lonerism",
  "The Car",
  "channel ORANGE",
  "OK Computer",
  "24K Magic",
].flatMap((title) => picks.filter((a) => a.title === title));
function Photo({ src, alt = "" }: { src: string; alt?: string }) {
  const [broken, set] = useState("");
  return src && broken !== src ? (
    <img src={src} alt={alt} onError={() => set(src)} />
  ) : (
    <span className="fallback">
      <Disc3 />
    </span>
  );
}
function Modal({
  children,
  close,
  label,
}: {
  children: ReactNode;
  close: () => void;
  label: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [initial] = useState(document.activeElement);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => {
      el.close();
      if (initial instanceof HTMLElement) initial.focus();
    };
  }, []);
  const { t } = useApp();
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modal">
        <button
          className="round close"
          aria-label={t("Close", "Cerrar")}
          onClick={close}
        >
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
function Save({ item }: { item: Artist | Album }) {
  const { saved, setSaved, t } = useApp();
  const isAlbum = "cover" in item;
  const active = (isAlbum ? saved.albums : saved.artists).some(
    (a) => a.id === item.id,
  );
  return (
    <button
      className={"round save " + (active ? "active" : "")}
      aria-pressed={active}
      aria-label={
        (active ? t("Remove", "Quitar") : t("Save", "Guardar")) +
        " " +
        (isAlbum ? item.title : item.name)
      }
      onClick={() =>
        setSaved(
          isAlbum
            ? { ...saved, albums: toggle(saved.albums, item) }
            : { ...saved, artists: toggle(saved.artists, item) },
        )
      }
    >
      <Heart fill={active ? "currentColor" : "none"} />
    </button>
  );
}
function ArtistButton({
  a,
  action,
}: {
  a: Artist;
  action?: (a: Artist) => void;
}) {
  const { visit } = useApp();
  return (
    <button className="person" onClick={() => (action || visit)(a)}>
      <Photo src={a.photo} />
      <span>{a.name}</span>
    </button>
  );
}
function SearchBox({
  choose,
  exclude = [],
}: {
  choose: (a: Artist) => void;
  exclude?: number[];
}) {
  const { t, recent, setRecent } = useApp();
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const timer = setTimeout(() => setTerm(q.trim()), 300);
    return () => clearTimeout(timer);
  }, [q]);
  const { data, error, retry } = useLoad(term, () => findArtists(term));
  const waiting = q.trim() && (term !== q.trim() || (!data && !error));
  const local = artists.filter((a) => normalize(a.name).includes(normalize(q)));
  const rows = (
    q.trim()
      ? waiting || error
        ? local
        : data || []
      : recent.length
        ? recent
        : popular
  )
    .filter((a) => !exclude.includes(a.id))
    .slice(0, 7);
  function select(a: Artist) {
    setQ("");
    setOpen(false);
    ref.current?.blur();
    choose(a);
  }
  return (
    <div
      className="search"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <Search />
      <input
        ref={ref}
        value={q}
        placeholder={t("Search artists…", "Buscar artistas…")}
        aria-label={t("Search artists", "Buscar artistas")}
        autoComplete="off"
        onChange={(e) => {
          setQ(e.target.value);
          setIndex(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setOpen(false);
            ref.current?.blur();
          }
          if (e.key === "Enter" && rows[index]) select(rows[index]);
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setIndex(
              (index + (e.key === "ArrowDown" ? 1 : -1) + rows.length) %
                Math.max(1, rows.length),
            );
          }
        }}
      />
      {q && (
        <button
          aria-label={t("Clear", "Borrar")}
          onClick={() => {
            setQ("");
            setIndex(0);
            ref.current?.focus();
          }}
        >
          <X />
        </button>
      )}
      {open && (
        <div className="suggest" onMouseDown={(e) => e.preventDefault()}>
          <div className="line">
            {q.trim()
              ? waiting
                ? t("Searching…", "Buscando…")
                : t("Artists", "Artistas")
              : recent.length
                ? t("Recent", "Recientes")
                : t("Discover", "Explorar")}
            {!q.trim() && !!recent.length && (
              <button onClick={() => setRecent([])}>
                {t("Clear", "Borrar")}
              </button>
            )}
          </div>
          {error && term === q.trim() && (
            <button onClick={retry}>
              {t("Catalog offline · Retry", "Sin conexión · Reintentar")}
            </button>
          )}
          {rows.map((a, i) => (
            <button
              className={i === index ? "highlight" : ""}
              key={a.id}
              onClick={() => select(a)}
            >
              <Photo src={a.photo} />
              {a.name}
              <ArrowRight />
            </button>
          ))}
          {!waiting && !rows.length && (
            <p>
              {t(
                "No matches. Try another artist.",
                "Sin resultados. Prueba con otro artista.",
              )}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
function Header() {
  const { t, route, visit, es, setEs } = useApp();
  return (
    <header>
      <div className="wrap top">
        <a href="#discover" className="brand">
          <img alt="" src="./disc.svg" />
          SoundAtlas
        </a>
        <nav>
          {[
            ["discover", t("Discover", "Explorar"), <Compass />],
            ["compare", t("Compare", "Comparar"), <ArrowLeftRight />],
            ["library", t("Library", "Biblioteca"), <Library />],
          ].map(([id, label, icon]) => (
            <a
              key={String(id)}
              href={"#" + id}
              className={route === id ? "current" : ""}
            >
              {icon}
              {label}
            </a>
          ))}
        </nav>
        <SearchBox choose={visit} />
        <button
          className="lang"
          aria-label={es ? "English" : "Español"}
          onClick={() => setEs(!es)}
        >
          <Globe2 />
          {es ? "EN" : "ES"}
        </button>
      </div>
    </header>
  );
}
function Hero() {
  const { t, show, visit } = useApp();
  const [n, set] = useState(0);
  const album = featured[n];
  const [, en, es, glow, base] = features[n];
  return (
    <section
      className="hero"
      style={{ "--glow": glow, "--base": base } as CSSProperties}
    >
      <div className="grooves" />
      <div className="record" key={n} aria-hidden>
        <div className="vinyl">
          <Photo src={album.cover} />
        </div>
        <div className="sleeve">
          <Photo src={album.cover} />
        </div>
      </div>
      <div className="info">
        <div className="eyebrow">
          <AudioLines />
          {t("Album spotlight", "Álbum destacado")}
        </div>
        <h1 className={album.title.length > 10 ? "long" : ""}>{album.title}</h1>
        <div className="meta">
          <button onClick={() => visit(album.artist)}>
            {album.artist.name}
          </button>
          <i />
          {album.date.slice(0, 4)}
          <i />
          {t(en, es)}
        </div>
        <div className="actions">
          <button className="primary" onClick={() => show(album)}>
            {t("Explore album", "Ver álbum")}
            <ArrowUpRight />
          </button>
          <Save item={album} />
        </div>
      </div>
      <div className="dots">
        {featured.map((a, i) => (
          <button
            aria-label={a.title}
            aria-pressed={n === i}
            key={a.id}
            onClick={() => set(i)}
          />
        ))}
      </div>
      <div className="arrows">
        {[-1, 1].map((d) => (
          <button
            key={d}
            className="round"
            aria-label={
              d < 0 ? t("Previous", "Anterior") : t("Next", "Siguiente")
            }
            onClick={() => set((n + d + featured.length) % featured.length)}
          >
            {d < 0 ? <ChevronLeft /> : <ChevronRight />}
          </button>
        ))}
      </div>
    </section>
  );
}
function Albums({ items }: { items: Album[] }) {
  const { show, visit } = useApp();
  return (
    <div className="albums">
      {items.map((a) => (
        <div className="card" key={a.id}>
          <button className="album" onClick={() => show(a)}>
            <span className="cover">
              <Photo src={a.cover} />
              <ArrowUpRight />
            </span>
            <strong title={a.title}>{a.title}</strong>
          </button>
          <Save item={a} />
          <button className="caption" onClick={() => visit(a.artist)}>
            {a.artist.name} · {a.date.slice(0, 4)}
          </button>
        </div>
      ))}
    </div>
  );
}
function People({ items }: { items: Artist[] }) {
  return (
    <div className="people">
      {items.map((a) => (
        <ArtistButton a={a} key={a.id} />
      ))}
    </div>
  );
}
function Discover() {
  const { t } = useApp();
  const [more, expand] = useState(false);
  const [all, setAll] = useState(false);
  return (
    <>
      <Hero />
      <section>
        <div className="line">
          <h2>{t("Artists to explore", "Artistas para explorar")}</h2>
          <button onClick={() => expand(!more)}>
            {more ? t("Show less", "Ver menos") : t("View all", "Ver todos")}
            <ArrowRight />
          </button>
        </div>
        <People items={popular.slice(0, more ? 16 : 8)} />
      </section>
      <section>
        <div className="line">
          <h2>{t("Essential albums", "Álbumes esenciales")}</h2>
          <button onClick={() => setAll(!all)}>
            {all ? t("Show less", "Ver menos") : t("View all", "Ver todos")}
            <ArrowRight />
          </button>
        </div>
        <Albums items={essentials.slice(0, all ? essentials.length : 6)} />
      </section>
    </>
  );
}
function Loading() {
  const { t } = useApp();
  return (
    <p role="status">
      <LoaderCircle className="spin" /> {t("Loading…", "Cargando…")}
    </p>
  );
}
function Offline({ retry }: { retry: () => void }) {
  const { t } = useApp();
  return (
    <p role="alert">
      {t("Live catalog unavailable.", "Catálogo en vivo no disponible.")}{" "}
      <button onClick={retry}>{t("Retry", "Reintentar")}</button>
    </p>
  );
}
function Spotify({ name }: { name: string }) {
  const { t } = useApp();
  return (
    <a
      className="external"
      target="_blank"
      rel="noreferrer"
      href={"https://open.spotify.com/search/" + encodeURIComponent(name)}
    >
      {t("Find on Spotify", "Buscar en Spotify")} <ArrowUpRight />
    </a>
  );
}
function AlbumDetails({ a }: { a: Album }) {
  const { t, show, visit, es } = useApp();
  const { data, error, retry } = useLoad(String(a.id), () => detail(a.id));
  return (
    <Modal label={a.title} close={() => show(null)}>
      <div className="release">
        <Photo src={a.cover} />
        <div>
          <h2>{a.title}</h2>
          <button onClick={() => visit(a.artist)}>
            {a.artist.name} <ArrowUpRight />
          </button>
          <p>
            {a.date
              ? new Date(a.date + "T12:00:00").toLocaleDateString(
                  es ? "es-CR" : "en-US",
                  { dateStyle: "medium" },
                )
              : "—"}{" "}
            {data?.genre && " · " + data.genre}
          </p>
        </div>
      </div>
      <div className="actions">
        <Save item={a} />
        <Spotify name={a.artist.name + " " + a.title} />
        <a
          target="_blank"
          rel="noreferrer"
          href={"https://www.deezer.com/album/" + a.id}
        >
          Deezer <ArrowUpRight />
        </a>
      </div>
      {error ? (
        <Offline retry={retry} />
      ) : !data ? (
        <Loading />
      ) : (
        <>
          <h3>
            {data.count} {t("tracks", "pistas")}
          </h3>
          {data.tracks.map((x, i) => (
            <div className="track" key={i}>
              <small>{i + 1}</small>
              {x.title}
              <small>
                {Math.floor(x.seconds / 60)}:
                {String(x.seconds % 60).padStart(2, "0")}
              </small>
            </div>
          ))}
          {data.credits.length > 1 && (
            <>
              <h3>{t("Credits", "Créditos")}</h3>
              <div className="credits">
                {data.credits.map((c) => (
                  <button key={c.id} onClick={() => visit(c)}>
                    {c.name}
                    <ArrowUpRight />
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </Modal>
  );
}
function ArtistPage({ id }: { id: number }) {
  const { t, recent, saved, compare } = useApp();
  const known = [...artists, ...recent, ...saved.artists].find(
    (x) => x.id === id,
  );
  const artist = useLoad(String(id), async () => known || getArtist(id));
  const a = known || artist.data;
  const result = useLoad(a ? String(id) : "", () => discography(a!));
  const [type, setType] = useState(""),
    [year, setYear] = useState(""),
    [order, setOrder] = useState("new");
  if (!a) return artist.error ? <Offline retry={artist.retry} /> : <Loading />;
  const items = result.data || picks.filter((x) => x.artist.id === id);
  const list = filterAlbums(items, type, year, order);
  const years = byYear(items).reverse();
  const counts = byYear(filterAlbums(items, type, "", "new"));
  const peak = Math.max(1, ...counts.map(([, count]) => count));
  return (
    <>
      <a className="back" href="#discover">
        <ArrowLeft />
        {t("Discover", "Explorar")}
      </a>
      <div className="release profile">
        <Photo src={a.photo} />
        <div>
          <h1>{a.name}</h1>
          <div className="actions">
            <Save item={a} />
            <button className="primary" onClick={() => compare(a)}>
              <ArrowLeftRight />
              {t("Compare", "Comparar")}
            </button>
            <Spotify name={a.name} />
          </div>
        </div>
      </div>
      {result.error ? (
        <Offline retry={result.retry} />
      ) : !result.data ? (
        <Loading />
      ) : null}
      <div className="line filters">
        <h2>
          {t("Discography", "Discografía")} <small>{list.length}</small>
        </h2>
        <select
          aria-label={t("Type", "Tipo")}
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="">
            {t("All releases", "Todos los lanzamientos")}
          </option>
          {Array.from(new Set(items.map((x) => x.type))).map((k) => (
            <option value={k} key={k}>
              {k === "album"
                ? t("Albums", "Álbumes")
                : k === "single"
                  ? t("Singles", "Sencillos")
                  : k.toUpperCase()}
            </option>
          ))}
        </select>
        <select
          aria-label={t("Year", "Año")}
          value={year}
          onChange={(e) => setYear(e.target.value)}
        >
          <option value="">{t("All years", "Todos los años")}</option>
          {years.map(([y]) => (
            <option key={y}>{y}</option>
          ))}
        </select>
        <select
          aria-label={t("Sort", "Orden")}
          value={order}
          onChange={(e) => setOrder(e.target.value)}
        >
          <option value="new">{t("Newest", "Recientes")}</option>
          <option value="old">{t("Oldest", "Antiguos")}</option>
          <option value="title">A–Z</option>
        </select>
      </div>
      {counts.length > 1 && (
        <details className="timeline">
          <summary>
            {t("Release timeline", "Cronología de lanzamientos")}
          </summary>
          <div className="bars">
            {counts.map(([y, total]) => (
              <button
                key={y}
                aria-pressed={y === year}
                onClick={() => setYear(year === y ? "" : y)}
              >
                <strong>{total}</strong>
                <span style={{ height: (80 * total) / peak + "px" }} />
                {y}
              </button>
            ))}
          </div>
        </details>
      )}
      {!list.length && result.data && (
        <p>
          {t(
            "No matching releases.",
            "No hay lanzamientos para estos filtros.",
          )}
        </p>
      )}
      <Albums items={list} />
    </>
  );
}
function Compare() {
  const { pair, setPair, picker, pick, t, visit } = useApp();
  const results = useLoad(pair.map((x) => x.id).join("-"), () =>
    Promise.all(pair.map(discography)),
  );
  const add = (a: Artist) => {
    const next = [...pair];
    next[picker ?? 0] = a;
    setPair(next);
    pick(null);
  };
  const available = popular.filter((x) => !pair.some((a) => a.id === x.id));
  const counts = (results.data || []).map((items) => new Map(byYear(items)));
  const years = Array.from(new Set(counts.flatMap((c) => [...c.keys()])))
    .sort()
    .reverse();
  const max = Math.max(1, ...counts.flatMap((c) => [...c.values()]));
  return (
    <>
      <h1>{t("Compare artists", "Comparar artistas")}</h1>
      <div className="pair">
        {[0, 1].map((i) => {
          const a = pair[i],
            items = results.data?.[i];
          return (
            <div key={i}>
              {a ? (
                <>
                  <ArtistButton a={a} action={visit} />
                  <button onClick={() => pick(i)}>
                    {t("Change", "Cambiar")}
                  </button>
                  {items && (
                    <p>
                      {items.length} {t("releases", "lanzamientos")} ·{" "}
                      {items.filter((x) => x.type === "album").length}{" "}
                      {t("albums", "álbumes")}
                    </p>
                  )}
                </>
              ) : (
                <button className="add" onClick={() => pick(pair.length)}>
                  <Plus />
                  {t("Choose artist", "Elegir artista")}
                </button>
              )}
            </div>
          );
        })}
      </div>
      {picker !== null && (
        <Modal
          label={t("Choose artist", "Elegir artista")}
          close={() => pick(null)}
        >
          <h2>{t("Choose artist", "Elegir artista")}</h2>
          <SearchBox choose={add} exclude={pair.map((a) => a.id)} />
          <div className="choices">
            {available.slice(0, 9).map((x) => (
              <ArtistButton a={x} key={x.id} action={add} />
            ))}
          </div>
        </Modal>
      )}
      {results.error ? (
        <Offline retry={results.retry} />
      ) : pair.length === 2 && !results.data ? (
        <Loading />
      ) : null}
      {counts.length === 2 && (
        <section>
          <div className="line">
            <h2>{t("Releases by year", "Lanzamientos por año")}</h2>
            <ChartNoAxesColumn />
          </div>
          <div className="legend">
            {pair.map((a) => (
              <strong key={a.id}>{a.name}</strong>
            ))}
          </div>
          {years.map((y) => (
            <div key={y} className="year">
              <b>{y}</b>
              <div>
                {counts.map((c, i) => (
                  <div key={i}>
                    <span
                      style={{ width: ((c.get(y) || 0) / max) * 90 + "%" }}
                    />
                    {c.get(y) || 0}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
function Collection() {
  const { saved, t, recent, setRecent } = useApp();
  return (
    <>
      <h1>{t("Your library", "Tu biblioteca")}</h1>
      {!saved.artists.length && !saved.albums.length && (
        <div className="empty">
          <Heart />
          <h2>{t("Collect your favorites", "Guarda tus favoritos")}</h2>
          <p>
            {t(
              "Tap a heart to save albums and artists in this browser.",
              "Pulsa el corazón para guardar álbumes y artistas en este navegador.",
            )}
          </p>
          <a href="#discover">
            {t("Discover music", "Explorar música")} <ArrowRight />
          </a>
        </div>
      )}
      {!!saved.artists.length && (
        <section>
          <h2>{t("Artists", "Artistas")}</h2>
          <People items={saved.artists} />
        </section>
      )}
      {!!saved.albums.length && (
        <section>
          <h2>{t("Albums", "Álbumes")}</h2>
          <Albums items={saved.albums} />
        </section>
      )}
      {!!recent.length && (
        <section>
          <div className="line">
            <h2>{t("Recently viewed", "Vistos recientemente")}</h2>
            <button onClick={() => setRecent([])}>
              {t("Clear", "Borrar")}
            </button>
          </div>
          <People items={recent} />
        </section>
      )}
    </>
  );
}
function App() {
  const state = useLibrary();
  const { route, album, warning, t } = state;
  return (
    <LibraryContext.Provider value={state}>
      <Header />
      <main className="wrap">
        {warning && (
          <p role="alert">
            {t(
              "Storage unavailable. Changes will last until reload.",
              "Almacenamiento no disponible. Los cambios se perderán al recargar.",
            )}
          </p>
        )}
        {route === "library" ? (
          <Collection />
        ) : route === "compare" ? (
          <Compare />
        ) : /^artist\/\d+$/.test(route) ? (
          <ArtistPage key={route} id={Number(route.split("/")[1])} />
        ) : (
          <Discover />
        )}
        {album && <AlbumDetails a={album} />}
      </main>
      <footer className="wrap">
        <span>
          SoundAtlas ·{" "}
          <a href="https://github.com/djimenezcr07/soundatlas">
            Danny Jiménez Palma
          </a>
        </span>
        <a href="https://www.deezer.com/">
          {t("Catalog by Deezer", "Catálogo de Deezer")} <ArrowUpRight />
        </a>
      </footer>
    </LibraryContext.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
