import { useEffect, useMemo, useRef, useState, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import Fuse from "fuse.js";
import {
  Search,
  Moon,
  Sun,
  Globe,
  Heart,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Clock3,
  LayoutGrid,
  List,
  Star,
  Eye,
  Share2,
  Copy,
  Maximize,
  X,
  Printer,
  Sticker,
  FileText,
  MapPin,
  ScanLine,
  Ruler,
  Layers,
  ExternalLink,
  Info,
  Download,
  Code2,
} from "lucide-react";
import Hero from "./Hero";
import raw from "../data/projects.json";
import discovered from "../data/discovered.json";
import { merge } from "./catalog";
import { home, type Project, type Catalog } from "./model";
import "./style.css";
const Editor = import.meta.env.DEV ? lazy(() => import("./Editor")) : null;
const icons: Record<string, typeof Printer> = {
  "sticker-size": Sticker,
  "PrintLayout-Pro": Printer,
  "PrintMargin-Pro": Ruler,
  "Invoice-Studio": FileText,
  warqa: ScanLine,
  Baynana: MapPin,
  "Saif-Studio": Layers,
};
function useStored<T>(name: string, init: T) {
  const [value, set] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem("ssh." + name) ?? "null") ?? init;
    } catch {
      return init;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem("ssh." + name, JSON.stringify(value));
    } catch {}
  }, [name, value]);
  return [value, set] as const;
}
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u064b-\u065fـ]/g, "")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
const projectURL = (p: Project) => location.href.split("#")[0] + "#p/" + p.id;
const available: Project[] = merge(raw, discovered);
function App() {
  const [en, lang] = useStored("en", false),
    [dark, theme] = useStored(
      "dark",
      matchMedia("(prefers-color-scheme:dark)").matches,
    ),
    [list, view] = useStored("list", false);
  const [favorites, fav] = useStored<string[]>("favorites", []),
    [recent, historySet] = useStored<string[]>("recent", []),
    [usage, count] = useStored<Record<string, number>>("usage", {});
  const [q, query] = useState(""),
    [filter, choose] = useState("all"),
    [sorting, sort] = useStored("sort", "order"),
    [toast, notify] = useState(""),
    [route, go] = useState(location.hash);
  const [preview, previewSet] = useState<Catalog | null>(null),
    [selected, select] = useState<Project | null>(null),
    [viewImage, image] = useState(false);
  const [connected, connect] = useState(navigator.onLine),
    [install, promptInstall] = useState<
      (Event & { prompt: () => Promise<void> }) | null
    >(null);
  const [running, run] = useState<Project[]>([]),
    [slow, warn] = useState(false),
    [loaded, mark] = useState<string[]>([]);
  const t = (a: string, b: string) => (en ? b : a);
  const search = useRef<HTMLInputElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    stage = useRef<HTMLDivElement>(null);
  const title = (p: Project) => t(p.nameAr, p.nameEn),
    desc = (p: Project) => t(p.descriptionAr, p.descriptionEn),
    cat = (p: Project) => t(p.categoryAr, p.categoryEn);
  const projects = useMemo(
    () =>
      (preview ? preview.projects : available).filter(
        (p) => p.visible && p.status === "live",
      ),
    [preview],
  );
  const active = projects.find((p) => route === "#p/" + p.id);
  const editor = import.meta.env.DEV && route === "#editor";
  const D = t("rtl", "ltr"),
    Arrow = en ? ArrowRight : ArrowLeft;
  useEffect(() => {
    document.documentElement.dir = D;
    document.documentElement.lang = en ? "en" : "ar";
    document.documentElement.classList.toggle("dark", dark);
    document.title = t(
      "استوديو سيف | أدوات التصميم والطباعة",
      "Saif Studio | Digital tools & portfolio",
    );
  }, [en, dark]);
  useEffect(() => {
    const onRoute = () => go(location.hash),
      onNet = () => connect(navigator.onLine);
    function onKey(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        search.current &&
        !dialog.current?.open &&
        !location.hash.startsWith("#p/")
      ) {
        e.preventDefault();
        search.current.focus();
        search.current.select();
      }
    }
    const installEvent = (e: Event) => {
      e.preventDefault();
      promptInstall(e as Event & { prompt: () => Promise<void> });
    };
    window.addEventListener("beforeinstallprompt", installEvent);
    window.addEventListener("hashchange", onRoute);
    window.addEventListener("keydown", onKey);
    window.addEventListener("online", onNet);
    window.addEventListener("offline", onNet);
    if (!import.meta.env.PROD) return;
    const sw = navigator.serviceWorker;
    if (sw) {
      sw.register("./sw.js", { updateViaCache: "none" }).catch(() =>
        notify(t("التخزين دون اتصال غير متاح", "Offline storage unavailable")),
      );
    }
    // An installed app may resume without a navigation. Never discard a tool session.
    let checking = false;
    const check = async () => {
      if (checking || document.hidden || !navigator.onLine || document.querySelector("iframe")) return;
      checking = true;
      try {
        const res = await fetch("./index.html", {cache:"no-store"});
        if (!res.ok) return;
        const html = await res.text();
        const module = 'script[type="module"][src]';
        const current = document.querySelector(module)?.getAttribute("src");
        const next = new DOMParser().parseFromString(html, "text/html")
          .querySelector(module)?.getAttribute("src");
        if (current && next && current !== next && !document.hidden && !document.querySelector("iframe")) {
          location.reload();
        }
      } catch {
        // Stay on the last usable shell during connectivity changes.
      } finally {
        checking = false;
      }
    };
    const resume = (e: PageTransitionEvent) => { if (e.persisted) void check(); };
    window.addEventListener("pageshow", resume);
    window.addEventListener("online", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      window.removeEventListener("pageshow", resume);
      window.removeEventListener("online", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
  useEffect(() => {
    const id = setTimeout(() => notify(""), 3200);
    return () => clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    if (selected) dialog.current?.showModal();
  }, [selected]);
  function record(p: Project) {
    historySet((old) => [p.id, ...old.filter((x) => x !== p.id)].slice(0, 20));
    count((v) => ({ ...v, [p.id]: (v[p.id] || 0) + 1 }));
  }
  const embeddable = (p: Project) =>
    p.embed &&
    new URL(p.url).origin === "https://saif97o.github.io" &&
    new URL(p.url).pathname.split("/")[1].toLowerCase() !== "saif-studio-hub";
  useEffect(() => {
    warn(false);
    if (!active) {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      return;
    }
    record(active);
    if (embeddable(active))
      run((old) =>
        old.some((p) => p.url === active.url) ? old : [...old, active],
      );
    const timer = setTimeout(() => warn(true), 12000);
    return () => clearTimeout(timer);
  }, [active]);
  function open(p: Project) {
    dialog.current?.close();
    if (!embeddable(p)) {
      record(p);
      window.open(p.url, "_blank", "noopener");
      return;
    }
    location.hash = "p/" + p.id;
  }
  function info(p: Project, img = false) {
    image(img);
    select(p);
  }
  function toggle(p: Project) {
    fav(
      favorites.includes(p.id)
        ? favorites.filter((x) => x !== p.id)
        : [...favorites, p.id],
    );
  }
  async function share(p: Project, copy = false) {
    const url = projectURL(p);
    try {
      if (!copy && navigator.share) {
        await navigator.share({ url, title: title(p) });
        return;
      }
      await navigator.clipboard.writeText(url);
      notify(t("نُسخ الرابط", "Link copied"));
    } catch (e) {
      if ((e as Error).name !== "AbortError")
        window.prompt(t("انسخ الرابط", "Copy link"), url);
    }
  }
  useEffect(() => {
    if (route === "#tools" && !active)
      requestAnimationFrame(() =>
        document.getElementById("tools")?.scrollIntoView(),
      );
  }, [route, active]);
  const index = useMemo(
    () =>
      new Fuse(
        projects.map((p) => ({
          p,
          text: norm(
            [
              p.nameEn,
              p.nameAr,
              p.categoryAr,
              p.categoryEn,
              p.descriptionAr,
              p.descriptionEn,
              ...p.featuresEn,
              ...p.featuresAr,
              p.keywords,
              ...p.technologies,
              p.id,
            ].join(" "),
          ),
        })),
        {
          keys: ["text"],
          threshold: 0.29,
          ignoreLocation: true,
          ignoreFieldNorm: true,
        },
      ),
    [projects],
  );
  const named = (p: Project) =>
    [p.nameAr, p.nameEn, p.id].some((v) => norm(v) === norm(q.trim()));
  const matches = q.trim()
    ? index
        .search(norm(q.trim()))
        .map((x) => x.item.p)
        .sort((a, b) => Number(named(b)) - Number(named(a)))
    : projects;
  const categories = Array.from(
    new Map(projects.map((p) => [p.categoryEn, cat(p)])),
  );
  const sorted = (set: Project[], by: string) =>
    [...set].sort((a, b) =>
      by === "added" || by === "updated"
        ? b[by].localeCompare(a[by])
        : by === "alpha"
          ? title(a).localeCompare(title(b), en ? "en" : "ar")
          : by === "usage"
            ? (usage[b.id] || 0) - (usage[a.id] || 0)
            : by === "recent"
              ? recent.indexOf(a.id) - recent.indexOf(b.id)
              : by === "order"
                ? a.order - b.order
                : 0,
    );
  const result = sorted(
    matches.filter(
      (p) =>
        filter === "all" ||
        (filter === "featured" && p.featured) ||
        (filter === "fav" && favorites.includes(p.id)) ||
        (filter === "recent" && recent.includes(p.id)) ||
        filter === "cat:" + p.categoryEn,
    ),
    filter === "recent"
      ? "recent"
      : q && sorting === "order"
        ? "match"
        : sorting,
  );
  function reset(value = "all") {
    query("");
    choose(value);
    location.hash = "tools";
    setTimeout(() => document.getElementById("tools")?.scrollIntoView(), 10);
  }
  const openText = t("فتح الأداة", "Open tool"),
    more = t("التفاصيل", "Details"),
    see = t("معاينة", "Preview"),
    back = t("العودة", "Back"),
    star = t("المفضلة", "Favorites"),
    newTab = t("فتح مستقل", "New tab");
  function card(p: Project, i: number) {
    const Icon = icons[p.id] || Code2,
      liked = favorites.includes(p.id);
    return (
      <article key={p.id} style={{ "--paint": p.color } as React.CSSProperties}>
        <div className="shot">
          <button
            onClick={() => info(p, true)}
            aria-label={see + " " + title(p)}
          >
            {p.cover ? (
              <img
                fetchPriority={i === 0 ? "high" : "auto"}
                decoding="async"
                loading={i < 1 ? "eager" : "lazy"}
                src={p.cover}
                alt={title(p)}
              />
            ) : (
              <Icon size={76} />
            )}
          </button>
          <button
            className="like"
            aria-label={star + " " + title(p)}
            aria-pressed={liked}
            onClick={() => toggle(p)}
          >
            <Heart fill={liked ? "currentColor" : "none"} />
          </button>
        </div>
        <div className="body">
          <div className="line">
            <small>
              {p.featured && <Star size={14} fill="currentColor" />}
              {cat(p)}
            </small>
          </div>
          <h3>
            {p.logo ? <img src={p.logo} width="24" alt="" /> : <Icon />}
            <button onClick={() => info(p)}>{title(p)}</button>
          </h3>
          <p>{desc(p)}</p>
          <div className="buttons">
            <button className="primary" onClick={() => open(p)}>
              {openText}
              <ArrowUpRight />
            </button>
            <button title={see} aria-label={see} onClick={() => info(p, true)}>
              <Eye />
            </button>
            <button title={more} aria-label={more} onClick={() => info(p)}>
              <Info />
            </button>
            <button
              title={t("مشاركة", "Share")}
              aria-label={t("مشاركة", "Share")}
              onClick={() => share(p)}
            >
              <Share2 />
            </button>
            <a
              href={p.url}
              aria-label={newTab}
              title={newTab}
              target="_blank"
              rel="noopener"
              onClick={() => record(p)}
            >
              <ExternalLink />
            </a>
          </div>
        </div>
      </article>
    );
  }
  const controls = (
    <div className="controls">
      <button
        title={t("تغيير المظهر", "Switch theme")}
        aria-label={t("تغيير المظهر", "Switch theme")}
        onClick={() => theme(!dark)}
      >
        {dark ? <Sun /> : <Moon />}
      </button>
      <button onClick={() => lang(!en)}>
        <Globe />
        {t("EN", "عربي")}
      </button>
    </div>
  );
  return (
    <>
      {Editor && editor ? (
        <Suspense fallback={<p>…</p>}>
          <Editor
            t={t}
            controls={controls}
            entries={available}
            onPreview={(d) => {
              previewSet(d);
              choose("all");
              query("");
              sort("order");
              location.hash = "tools";
            }}
          />
        </Suspense>
      ) : (
        <div hidden={!!active}>
          {import.meta.env.DEV && preview && (
            <div className="notice">
              {t("معاينة محلية", "Local preview")}
              <a href="#editor">{t("العودة للمحرر", "Return to editor")}</a>
              <button onClick={() => previewSet(null)}>
                {t("إنهاء", "End")}
              </button>
            </div>
          )}
          <header>
            <div className="wrap line">
              <a
                className="brand"
                href="#"
                dir="ltr"
                onClick={() => {
                  query("");
                  choose("all");
                }}
              >
                <img src="./mark.svg" width="38" alt="" />
                Saif Studio
              </a>
              <nav>
                <button onClick={() => reset()}>
                  {t("المشاريع", "Projects")}
                </button>
                <a href="#news">{t("التحديثات", "Updates")}</a>
                <a href="#about">{t("عنّي", "About")}</a>
              </nav>
              <div className="controls">
                <button aria-label={star} onClick={() => reset("fav")}>
                  <Heart />
                  <span>{star}</span>
                  {favorites.length || ""}
                </button>
                {controls}
              </div>
            </div>
          </header>
          {!connected && (
            <div className="notice">
              {t(
                "أنت دون اتصال. تصفّح الفهرس المحفوظ.",
                "Offline. Browsing the saved catalog.",
              )}
            </div>
          )}
          {route.startsWith("#p/") && !active && (
            <p role="alert">{t("المشروع غير متاح", "Project unavailable")}</p>
          )}
          <main className="wrap">
            <section className="hero">
              <div>
                <div className="kicker" dir="ltr">
                  <i /> SAIF S. SEEAD &nbsp; / &nbsp; DIGITAL TOOLS
                </div>
                <h1>
                  {t("من الفكرة إلى", "From idea to")}{" "}
                  <em>{t("الطباعة.", "print.")}</em>
                </h1>
                <p>
                  {t(
                    "أدواتي للتصميم وتجهيز المطبوعات وإدارة الفواتير، في مكان واحد.",
                    "My tools for design, print production and invoicing, in one place.",
                  )}
                </p>
                <div className="search">
                  <Search />
                  <input
                    ref={search}
                    type="search"
                    aria-label={t("البحث", "Search")}
                    placeholder={t(
                      "ابحث عن أداة أو مهمة…",
                      "Find a tool or task…",
                    )}
                    value={q}
                    onChange={(e) => {
                      query(e.target.value);
                      choose("all");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && result[0]) open(result[0]);
                    }}
                  />
                  <kbd dir="ltr">Ctrl K</kbd>
                </div>
                {q ? (
                  <div className="suggest">
                    {result.slice(0, 3).map((p) => (
                      <button key={p.id} onClick={() => open(p)}>
                        {title(p)} ↗
                      </button>
                    ))}
                  </div>
                ) : (
                  <button className="explore" onClick={() => reset()}>
                    {t("استكشف الأدوات", "Explore tools")}
                    <Arrow />
                  </button>
                )}
              </div>
              <Hero />
            </section>
            <section id="tools">
              <div className="line toolhead">
                <h2>
                  {t("مكتبة المشاريع", "Project library")}{" "}
                  <sup aria-live="polite">{result.length}</sup>
                </h2>
                <div className="controls">
                  <select
                    aria-label={t("الترتيب", "Sort")}
                    value={sorting}
                    onChange={(e) => {
                      sort(e.target.value);
                      if (filter === "recent") choose("all");
                    }}
                  >
                    {[
                      ["order", t("ترتيب الاستوديو", "Studio order")],
                      ["updated", t("آخر تحديث", "Last updated")],
                      ["added", t("الأحدث إضافة", "Newest")],
                      ["alpha", t("أبجدي", "Alphabetical")],
                      ["usage", t("الأكثر استخداماً", "Most used")],
                    ].map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                  <button
                    aria-pressed={!list}
                    aria-label={t("شبكة", "Grid")}
                    onClick={() => view(false)}
                  >
                    <LayoutGrid />
                  </button>
                  <button
                    aria-pressed={list}
                    aria-label={t("قائمة", "List")}
                    onClick={() => view(true)}
                  >
                    <List />
                  </button>
                </div>
              </div>
              <div className="filters">
                {[
                  ["all", t("الكل", "All")],
                  ...(projects.some((p) => p.featured)
                    ? [["featured", t("المميزة", "Featured")]]
                    : []),
                  ...categories.map(([k, v]) => ["cat:" + k, v]),
                  ...(recent.length
                    ? [["recent", t("المستخدمة مؤخراً", "Recent")]]
                    : []),
                ].map(([k, v]) => (
                  <button
                    key={k}
                    aria-pressed={filter === k}
                    onClick={() => choose(k)}
                  >
                    {k === "featured" && <Star />}
                    {k === "recent" && <Clock3 />}
                    {v}
                  </button>
                ))}
              </div>
              {filter === "fav" && <h3>{star}</h3>}
              <div className={"cards " + (list ? "rows" : "")}>
                {result.map(card)}
              </div>
              {!result.length && (
                <div className="empty">
                  {filter === "fav"
                    ? t(
                        "اضغط القلب لحفظ أدواتك هنا.",
                        "Use the heart to save tools here.",
                      )
                    : t(
                        "لا توجد نتائج. جرّب كلمة أقصر.",
                        "No results. Try a shorter term.",
                      )}
                  <button className="primary" onClick={() => reset()}>
                    {t("عرض الكل", "Show all")}
                  </button>
                </div>
              )}
            </section>
            <section id="news">
              {["added", "updated"].map((k) => (
                <div key={k}>
                  <h2>
                    {k === "added"
                      ? t("أحدث المشاريع", "New projects")
                      : t("آخر التحديثات", "Recent updates")}
                  </h2>
                  {sorted(projects, k)
                    .slice(0, 3)
                    .map((p) => (
                      <button
                        className="line"
                        key={p.id}
                        onClick={() => info(p)}
                      >
                        <b>{title(p)}</b>
                        <ArrowUpRight />
                      </button>
                    ))}
                </div>
              ))}
            </section>
            <section id="about">
              <h2>{t("سيف صلاح", "Saif S. Seead")}</h2>
              <p>
                {t(
                  "مصمم جرافيك أعمل في الإنتاج الطباعي. أبني هذه الأدوات لتسهيل المهام التي تتكرر في المطبعة، من حساب الورق إلى تسليم الطلب.",
                  "I work in graphic design and print production. I build tools for recurring tasks in the print shop, from estimating paper to delivering an order.",
                )}
              </p>
              <div className="buttons">
                <a href="https://github.com/Saif97o">
                  GitHub @Saif97o <ArrowUpRight />
                </a>
                <a href={home + "/issues/new"}>
                  {t("تواصل عبر GitHub", "Contact via GitHub")} <ArrowUpRight />
                </a>
              </div>
            </section>
          </main>
          <footer className="wrap line">
            <bdi>Designed &amp; Developed by Saif S. Seead</bdi>
            {install && (
              <button
                onClick={() => {
                  install.prompt();
                  promptInstall(null);
                }}
              >
                <Download />
                {t("تثبيت", "Install")}
              </button>
            )}
            {import.meta.env.DEV && <a href="#editor">{t("المحرر المحلي", "Local editor")}</a>}
          </footer>
        </div>
      )}
      <dialog ref={dialog} onClose={() => select(null)} aria-label={more}>
        {selected && (
          <>
            <div className="line">
              <h2>{title(selected)}</h2>
              <button aria-label={back} onClick={() => dialog.current?.close()}>
                <X />
              </button>
            </div>
            {selected.cover && (
              <button className="photo" onClick={() => image(!viewImage)}>
                <img
                  className={viewImage ? "large" : ""}
                  src={selected.cover}
                  alt={title(selected)}
                />
              </button>
            )}
            {toast && <div role="status">{toast}</div>}
            <p>{desc(selected)}</p>
            <p>
              {(en ? selected.featuresEn : selected.featuresAr).join(" · ")}
            </p>
            <small dir="ltr">{selected.technologies.join(" / ")}</small>
            <div className="buttons">
              <button className="primary" onClick={() => open(selected)}>
                {openText}
                <ArrowUpRight />
              </button>
              <button onClick={() => share(selected, true)}>
                <Copy />
                {t("نسخ الرابط", "Copy link")}
              </button>
              {selected.repo && (
                <a href={selected.repo} target="_blank" rel="noopener">
                  GitHub <ExternalLink />
                </a>
              )}
            </div>
          </>
        )}
      </dialog>
      <div ref={stage} className="stage" hidden={!active}>
        {active && (
          <div className="line">
            <a href="#tools">
              <Arrow />
              {back}
            </a>
            <b>{title(active)}</b>
            <a href={active.url} target="_blank" rel="noopener">
              <ExternalLink />
              {newTab}
            </a>
            <button
              aria-label={t("ملء الشاشة", "Fullscreen")}
              onClick={async () => {
                try {
                  if (document.fullscreenElement)
                    await document.exitFullscreen();
                  else await stage.current?.requestFullscreen();
                } catch {
                  window.open(active.url, "_blank", "noopener");
                }
              }}
            >
              <Maximize />
            </button>
          </div>
        )}
        {active &&
          (!embeddable(active) ||
            !connected ||
            !loaded.includes(active.url)) && (
            <div className="notice">
              {!connected
                ? t("الاتصال مطلوب", "Connection required")
                : slow || !embeddable(active)
                  ? t(
                      "افتح المشروع في نافذة مستقلة",
                      "Open this project separately",
                    )
                  : t("جارٍ التحميل…", "Loading…")}
              <a href={active.url} target="_blank" rel="noopener">
                {newTab}
              </a>
            </div>
          )}
        {running.map((p) => (
          <iframe
            key={p.url}
            src={p.url}
            title={title(p)}
            hidden={active?.url !== p.url}
            onLoad={(e) => {
              const frame = e.currentTarget;
              try {
                if (
                  frame.contentDocument &&
                  frame.contentDocument.body.children.length < 1
                ) {
                  warn(true);
                  return;
                }
              } catch {
                warn(true);
                return;
              }
              mark((old) => [...old, p.url]);
            }}
            allow="fullscreen; clipboard-write"
          />
        ))}
      </div>
      {toast && <output>{toast}</output>}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
