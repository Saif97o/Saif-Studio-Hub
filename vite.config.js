import { merge } from "./src/catalog.js";
import { defineConfig } from "vite";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
export default defineConfig({
  base: "./",
  plugins: [
    {
      name: "first-cover",
      transformIndexHtml(html) {
        const read = (n) =>
          JSON.parse(readFileSync("data/" + n + ".json", "utf8"));
        const first = merge(read("projects"), read("discovered")).find(
          (p) => p.visible && p.status === "live",
        );
        return /^images\/[\w.-]+$/.test(first?.cover)
          ? html.replace(
              "</head>",
              '<link rel="preload" as="image" fetchpriority="high" href="./' +
                first.cover +
                '"></head>',
            )
          : html;
      },
    },
    {
      name: "offline-shell",
      apply: "build",
      closeBundle() {
        const files = readdirSync("dist", {
          recursive: true,
          withFileTypes: true,
        })
          .filter((x) => x.isFile())
          .map(
            (x) =>
              "./" +
              x.parentPath.replace(/^dist\/?/, "").replace(/(.+)/, "$1/") +
              x.name,
          )
          .filter((f) => !f.endsWith(".jpg"));
        writeFileSync(
          "dist/sw.js",
          readFileSync("scripts/worker.js", "utf8")
            .replace("/*FILES*/[]", JSON.stringify(["./", ...files]))
            .replace("BUILD_ID", Date.now().toString()),
        );
      },
    },
  ],
});
