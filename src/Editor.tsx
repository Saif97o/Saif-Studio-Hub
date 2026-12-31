import { useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Trash2,
  Pencil,
  GripVertical,
  Plus,
  Star,
} from "lucide-react";
import { type Catalog, type Project, type T, home, stamp } from "./model";
import { validate } from "./catalog";
import original from "../data/projects.json";
const storage = "ssh.localEditor";
function fresh(order: number): Project {
  return {
    id: "",
    nameAr: "",
    nameEn: "",
    categoryAr: "",
    categoryEn: "",
    descriptionAr: "",
    descriptionEn: "",
    keywords: "",
    featuresAr: [],
    featuresEn: [],
    technologies: [],
    repo: "",
    url: "",
    color: "#2146db",
    logo: "",
    cover: "",
    order,
    visible: true,
    featured: false,
    embed: false,
    updated: stamp(),
    added: stamp(),
    status: "live",
    managed: false,
  };
}
async function convert(file: File, width: number) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 8000000
  )
    throw Error("image");
  const img = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = Math.min(width, img.width);
  canvas.height = Math.max(
    1,
    Math.round((img.height * canvas.width) / img.width),
  );
  if (canvas.height > 2500) throw Error("height");
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return canvas.toDataURL("image/webp", 0.84);
}
export default function Editor({
  t,
  entries,
  onPreview,
  controls,
}: {
  t: T;
  entries: Project[];
  onPreview: (d: Catalog) => void;
  controls: ReactNode;
}) {
  const initial = { projects: entries, removed: original.removed };
  const [d, set] = useState<Catalog>(() => {
    try {
      return validate(JSON.parse(localStorage.getItem(storage) || ""));
    } catch {
      return initial;
    }
  });
  const [current, edit] = useState<Project | null>(null),
    [row, at] = useState(-1),
    [msg, say] = useState(""),
    [busy, block] = useState(false);
  function save(next: Catalog) {
    try {
      validate(next);
      localStorage.setItem(storage, JSON.stringify(next));
      set(next);
      say(t("حُفظ محلياً", "Saved locally"));
      return true;
    } catch (e) {
      say(
        t(
          "تحقق من البيانات، والتكرار، والمساحة المتاحة. ",
          "Check fields, duplicates and storage space. ",
        ) + String(e),
      );
      return false;
    }
  }
  function apply(arr: Project[], removed = d.removed) {
    return save({
      projects: arr.map((p, order) => ({ ...p, order })),
      removed,
    });
  }
  function move(i: number, j: number) {
    const a = [...d.projects];
    if (a[i] && a[j]) {
      a.splice(j, 0, ...a.splice(i, 1));
      apply(a);
    }
  }
  function download() {
    const a = document.createElement("a");
    const payload = {
      ...d,
      projects: d.projects.map((p) => {
        const copy = { ...p };
        delete copy.verified;
        return copy;
      }),
    };
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      }),
    );
    a.download = "projects.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const labels: Record<string, string> = {
    id: t("المعرّف", "ID"),
    nameAr: t("الاسم العربي", "Arabic name"),
    nameEn: t("الاسم الإنجليزي", "English name"),
    descriptionAr: t("الوصف العربي", "Arabic description"),
    descriptionEn: t("الوصف الإنجليزي", "English description"),
    categoryAr: t("التصنيف بالعربية", "Arabic category"),
    categoryEn: t("التصنيف بالإنجليزية", "English category"),
    url: t("الموقع", "Website"),
    repo: t("المستودع العام", "Public repository"),
    added: t("تاريخ الإضافة", "Added"),
    updated: t("آخر تحديث", "Updated"),
    color: t("لون المشروع", "Project color"),
    keywords: t("كلمات البحث", "Search terms"),
    featuresAr: t("المميزات بالعربية", "Arabic features"),
    featuresEn: t("المميزات بالإنجليزية", "English features"),
    technologies: t("التقنيات", "Technologies"),
  };
  return (
    <main className="wrap editor">
      <div className="line">
        <a href="#tools">← {t("المكتبة", "Library")}</a>
        {controls}
      </div>
      <h1>{t("محرر المشاريع المحلي", "Local project editor")}</h1>
      <p>
        {t(
          "هذه مسودة خاصة بهذا المتصفح. للنشر، صدّر الملف وارفعه إلى مجلد data في المستودع من حساب المالك. لا تضع أي بيانات خاصة في الملف.",
          "Drafts stay in this browser. To publish, export and upload to the repository’s data folder as the owner. Keep private information out of this file.",
        )}
      </p>
      {msg && <div role="status">{msg}</div>}
      {current ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fields = new FormData(e.currentTarget);
            const p = { ...current };
            for (const key of [
              "featuresAr",
              "featuresEn",
              "technologies",
            ] as const)
              p[key] = String(fields.get(key))
                .split(/[,،]/)
                .map((v) => v.trim())
                .filter(Boolean);
            const arr = d.projects.filter((_, i) => i !== row);
            arr.splice(Number(fields.get("rank")), 0, p);
            if (
              apply(
                arr,
                d.removed.filter((x) => ![p.id, p.repo, p.url].includes(x)),
              )
            )
              edit(null);
          }}
        >
          {Object.entries(labels).map(([key, label]) => {
            const value = current[key as keyof Project],
              arr = Array.isArray(value);
            return (
              <label key={key}>
                {label}
                {arr ? " ( , )" : ""}
                <input
                  name={key}
                  readOnly={key === "id" && row >= 0}
                  list={key.startsWith("category") ? key : undefined}
                  dir="auto"
                  required={!arr && !["repo", "keywords"].includes(key)}
                  type={
                    ["url", "repo"].includes(key)
                      ? "url"
                      : ["updated", "added"].includes(key)
                        ? "date"
                        : key === "color"
                          ? "color"
                          : "text"
                  }
                  {...(arr
                    ? { defaultValue: value.join(", ") }
                    : {
                        value: String(value),
                        onChange: (e) =>
                          edit({ ...current, [key]: e.target.value }),
                      })}
                />
              </label>
            );
          })}
          {(["categoryAr", "categoryEn"] as const).map((k) => (
            <datalist key={k} id={k}>
              {[...new Set(d.projects.map((p) => p[k]))].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </datalist>
          ))}
          {(["logo", "cover"] as const).map((k) => (
            <div key={k}>
              <label>
                {k === "logo" ? t("الشعار", "Logo") : t("الغلاف", "Cover")}
                <input
                  type="file"
                  disabled={busy}
                  accept="image/png,image/webp,image/jpeg"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    block(true);
                    try {
                      const url = await convert(f, k === "logo" ? 120 : 1100);
                      edit((old) => old && { ...old, [k]: url });
                    } catch {
                      say(
                        t(
                          "اختر صورة PNG أو JPG أو WebP أقل من 8 ميغابايت",
                          "Choose a PNG, JPG or WebP under 8 MB",
                        ),
                      );
                    } finally {
                      block(false);
                    }
                  }}
                />
              </label>
              {current[k] && (
                <button
                  type="button"
                  onClick={() => edit({ ...current, [k]: "" })}
                >
                  {t("إزالة", "Remove")}
                </button>
              )}
            </div>
          ))}
          <label>
            {t("الحالة", "Status")}
            <select
              value={current.status}
              onChange={(e) => edit({ ...current, status: e.target.value })}
            >
              <option value="live">{t("جاهز", "Ready")}</option>
              <option value="draft">{t("مسودة", "Draft")}</option>
            </select>
          </label>
          <label>
            {t("الترتيب (من صفر)", "Order (from zero)")}
            <input
              name="rank"
              type="number"
              min="0"
              max={d.projects.length}
              defaultValue={current.order}
            />
          </label>
          {(["featured", "visible", "embed"] as const).map((k, i) => (
            <label key={k}>
              <input
                type="checkbox"
                checked={current[k]}
                onChange={(e) => edit({ ...current, [k]: e.target.checked })}
              />
              {
                [
                  t("مميز", "Featured"),
                  t("ظاهر", "Visible"),
                  t("تضمين صفحات الحساب", "Embed account Pages"),
                ][i]
              }
            </label>
          ))}
          <div className="buttons">
            <button className="primary" disabled={busy}>
              {t("حفظ", "Save")}
            </button>
            <button type="button" disabled={busy} onClick={() => edit(null)}>
              {t("إلغاء", "Cancel")}
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="buttons actions">
            <button
              className="primary"
              onClick={() => {
                edit(fresh(d.projects.length));
                at(-1);
                say("");
              }}
            >
              <Plus />
              {t("إضافة مشروع", "Add project")}
            </button>
            <button onClick={() => onPreview(d)}>
              {t("معاينة", "Preview")}
            </button>
            <button onClick={download}>
              {t("تصدير نسخة", "Export backup")}
            </button>
            <label>
              {t("استيراد", "Import")}
              <input
                type="file"
                accept=".json"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  try {
                    const v = validate(JSON.parse(await f.text()));
                    if (confirm(t("استبدال المسودة؟", "Replace local draft?")))
                      save(v);
                  } catch {
                    say(t("ملف غير صالح", "Invalid catalog"));
                  }
                  e.target.value = "";
                }}
              />
            </label>
            <a
              href={home + "/actions/workflows/studio.yml"}
              target="_blank"
              rel="noopener"
            >
              {t("مزامنة عبر GitHub ↗", "Sync on GitHub ↗")}
            </a>
            <a href={home + "/upload/main/data"} target="_blank" rel="noopener">
              {t("نشر الملف ↗", "Publish file ↗")}
            </a>
            <button
              onClick={() => {
                if (
                  confirm(
                    t(
                      "استبدال المسودة بالنسخة المنشورة؟",
                      "Replace draft with published catalog?",
                    ),
                  )
                )
                  save(initial);
              }}
            >
              {t("استعادة المنشور", "Restore published")}
            </button>
          </div>
          <p>
            {t(
              "اسحب للترتيب أو استخدم الأسهم. اكتب تصنيفاً جديداً باللغتين داخل نموذج المشروع.",
              "Drag or use the arrows to reorder. Type a new category in both languages on the project form.",
            )}
          </p>
          {d.projects.map((p, i) => (
            <div
              className="line editrow"
              key={p.id}
              draggable
              onDragStart={(e) =>
                e.dataTransfer.setData("text/plain", String(i))
              }
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                move(Number(e.dataTransfer.getData("text/plain")), i);
              }}
            >
              <GripVertical />
              <b>{t(p.nameAr, p.nameEn)}</b>
              <button
                aria-label={t("أعلى", "Up")}
                disabled={!i}
                onClick={() => move(i, i - 1)}
              >
                <ArrowUp />
              </button>
              <button
                aria-label={t("أسفل", "Down")}
                disabled={i === d.projects.length - 1}
                onClick={() => move(i, i + 1)}
              >
                <ArrowDown />
              </button>
              <button
                aria-label={t("تمييز", "Feature")}
                aria-pressed={p.featured}
                onClick={() =>
                  apply(
                    d.projects.map((v) =>
                      v === p ? { ...p, featured: !p.featured } : v,
                    ),
                  )
                }
              >
                <Star />
              </button>
              <button
                aria-label={t("تغيير الظهور", "Toggle visibility")}
                aria-pressed={!p.visible}
                onClick={() =>
                  apply(
                    d.projects.map((v) =>
                      v === p ? { ...p, visible: !p.visible } : v,
                    ),
                  )
                }
              >
                {p.visible ? <Eye /> : <EyeOff />}
              </button>
              <button
                aria-label={t("تعديل", "Edit")}
                onClick={() => {
                  at(i);
                  edit(p);
                  say("");
                  scrollTo(0, 0);
                }}
              >
                <Pencil />
              </button>
              <button
                aria-label={t("حذف", "Delete")}
                onClick={() => {
                  if (
                    confirm(
                      t(
                        "إزالة من الفهرس المحلي فقط؟",
                        "Remove from local catalog only?",
                      ),
                    )
                  )
                    apply(
                      d.projects.filter((v) => v !== p),
                      [...d.removed, ...[p.id, p.repo, p.url].filter(Boolean)],
                    );
                }}
              >
                <Trash2 />
              </button>
            </div>
          ))}
        </>
      )}
    </main>
  );
}
