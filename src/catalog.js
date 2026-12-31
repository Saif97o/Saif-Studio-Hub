export function safe(url) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && !u.username && !u.password;
  } catch {
    return false;
  }
}
export function asset(url) {
  return (
    !url ||
    safe(url) ||
    /^images\/[\w.-]+$/.test(url) ||
    /^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(url)
  );
}
export function key(url) {
  return url
    .toLowerCase()
    .replace(/[?#].*$/, "")
    .replace(/\/+$/, "");
}
export function validate(data) {
  if (
    !Array.isArray(data.projects) ||
    !Array.isArray(data.removed) ||
    data.removed.some((x) => typeof x !== "string")
  )
    throw Error("catalog");
  const seen = new Set();
  for (const p of data.projects) {
    if (
      !/^[\w.-]+$/.test(p.id) ||
      !safe(p.url) ||
      (p.repo &&
        (!safe(p.repo) || new URL(p.repo).hostname !== "github.com")) ||
      !asset(p.logo) ||
      !asset(p.cover) ||
      !/^#[0-9a-f]{6}$/i.test(p.color)
    )
      throw Error("URL / ID / HEX");
    for (const k of [
      "id",
      "nameAr",
      "nameEn",
      "categoryAr",
      "categoryEn",
      "descriptionAr",
      "descriptionEn",
      "keywords",
      "repo",
      "logo",
      "cover",
      "added",
      "updated",
    ])
      if (
        typeof p[k] !== "string" ||
        (!p[k].trim() && !["keywords", "repo", "logo", "cover"].includes(k))
      )
        throw Error(k);
    for (const k of ["featuresAr", "featuresEn", "technologies"])
      if (!Array.isArray(p[k]) || p[k].some((v) => typeof v !== "string"))
        throw Error(k);
    if (
      !Number.isFinite(p.order) ||
      !["live", "draft"].includes(p.status) ||
      ["visible", "featured", "embed"].some((k) => typeof p[k] !== "boolean") ||
      [p.added, p.updated].some(
        (d) => !/^\d{4}-\d\d-\d\d$/.test(d) || !Number.isFinite(Date.parse(d)),
      )
    )
      throw Error("status / date");
    for (const k of [p.id, p.url, p.repo].filter(Boolean).map(key)) {
      if (seen.has(k)) throw Error("Duplicate / مكرر " + k);
      seen.add(k);
    }
  }
  return data;
}
export function merge(data, found) {
  const manual = data.projects;
  const result = [];
  const seen = new Set(data.removed.map(key));
  for (const p of [...manual, ...found]) {
    const keys = [p.id, p.repo, p.url].filter(Boolean).map(key);
    if (keys.some((k) => seen.has(k))) continue;
    const gh = found.find((g) => g.repo === p.repo);
    if (
      p.repo.toLowerCase().startsWith("https://github.com/saif97o/") &&
      !gh &&
      p.managed !== false
    )
      continue;
    result.push({
      ...p,
      verified: gh?.url === p.url ? gh.verified : "",
      updated: gh && gh.updated > p.updated ? gh.updated : p.updated,
      technologies: [
        ...new Set([...p.technologies, ...(gh?.technologies || [])]),
      ],
    });
    keys.forEach((k) => seen.add(k));
  }
  return result.sort((a, b) => a.order - b.order);
}
