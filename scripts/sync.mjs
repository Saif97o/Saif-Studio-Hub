import { readFileSync, writeFileSync, renameSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { key, validate, merge } from "../src/catalog.js";
const read = (name) =>
  JSON.parse(readFileSync("data/" + name + ".json", "utf8"));
const reject =
  /(^|[-_ .])(demo|draft|test|sandbox|experiment|prototype|wip|tutorial|template|beta)([-_ .]|$)|تجريبي|قيد التطوير/i;
export function eligible(r) {
  return (
    r.owner?.login === "Saif97o" &&
    r.visibility === "public" &&
    !r.private &&
    !r.fork &&
    !r.archived &&
    !r.disabled &&
    r.has_pages &&
    !["Saif-Studio-Hub", "contact-website"].includes(r.name) &&
    !reject.test([r.name, r.description, ...r.topics].join(" "))
  );
}
async function api(path) {
  const headers = { Accept: "application/vnd.github+json" };
  if (process.env.GH_TOKEN)
    headers.Authorization = "Bearer " + process.env.GH_TOKEN;
  const res = await fetch("https://api.github.com/" + path, {
    headers,
    redirect: "error",
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw Error("GitHub " + res.status);
  return res.json();
}
export async function refresh(manual, previous) {
  const all = [];
  for (let page = 1; ; page++) {
    const batch = await api(
      "users/Saif97o/repos?type=owner&per_page=100&page=" + page,
    );
    all.push(...batch);
    if (batch.length < 100) break;
  }
  if (!all.length) throw Error("No inventory");
  const next = [];
  for (const r of all.filter(eligible)) {
    const prev = previous.find((p) => p.repo === r.html_url);
    const curated = manual.projects.find((p) => p.repo === r.html_url);
    if (
      !curated &&
      !prev &&
      (!r.description ||
        (!r.topics.includes("studio-ready") &&
          r.homepage?.toLowerCase() !==
            ("https://saif97o.github.io/" + r.name + "/").toLowerCase()))
    )
      continue;
    const url = "https://saif97o.github.io/" + r.name + "/";
    if (next.some((p) => key(p.url) === key(url))) continue;
    const response = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(20000),
    });
    if (
      !response.ok ||
      !response.headers.get("content-type")?.includes("text/html")
    ) {
      if (prev) throw Error("Could not verify " + r.name);
      continue;
    }
    const html = await response.text();
    if (
      !/<title[^>]*>[^<]+/i.test(html) ||
      /coming soon|under construction|قريباً/i.test(html.slice(0, 3000))
    ) {
      if (prev) throw Error("Incomplete page");
      continue;
    }
    const langs = Object.keys(await api("repos/" + r.full_name + "/languages"));
    const [latest] = await api("repos/" + r.full_name + "/commits?per_page=1");
    const today = new Date().toISOString().slice(0, 10);
    const base = {
      id: r.name,
      nameAr: r.name,
      nameEn: r.name,
      descriptionAr: r.description || r.name,
      descriptionEn: r.description || r.name,
      categoryAr: "أدوات أخرى",
      categoryEn: "Other tools",
      featuresAr: [],
      featuresEn: [],
      keywords: r.topics.join(" "),
      logo: "",
      cover: "",
      color: "#6381eb",
      featured: false,
      visible: true,
      order: 1000,
      embed: false,
      status: "live",
      added: prev?.added || today,
    };
    next.push({
      ...base,
      url,
      repo: r.html_url,
      technologies: langs,
      updated: latest.commit.committer.date.slice(0, 10),
      verified: today,
    });
  }
  if (!next.length) throw Error("Empty discovery");
  validate({ projects: next, removed: [] });
  validate({ projects: merge(manual, next), removed: [] });
  return next;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const manual = validate(read("projects")),
    previous = read("discovered");
  validate({ projects: previous, removed: [] });
  if (!process.argv.includes("--validate")) {
    const updated = await refresh(manual, previous);
    writeFileSync(
      "data/discovered.tmp",
      JSON.stringify(updated, null, 2) + "\n",
    );
    renameSync("data/discovered.tmp", "data/discovered.json");
    console.log(updated.length, "verified public projects");
  }
}
