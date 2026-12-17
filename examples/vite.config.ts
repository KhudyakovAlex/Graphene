import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vue from "@vitejs/plugin-vue";
import { defineConfig, type Plugin } from "vite";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** Относительные пути: сборка открывается с диска и с GitHub Pages. file:// не грузит module и crossorigin. */
function openFromFolder(): Plugin {
  return {
    name: "graphene-showcase-file",
    apply: "build",
    transformIndexHtml(html) {
      return html
        .replaceAll(/\s+crossorigin(?:="[^"]*")?/g, "")
        .replaceAll('type="module"', "defer");
    },
    generateBundle(_options, bundle) {
      for (const item of Object.values(bundle)) {
        if (item.type !== "chunk" || !item.code.includes("import.meta.url")) continue;
        const dir = item.fileName.includes("/") ? item.fileName.slice(0, item.fileName.lastIndexOf("/") + 1) : "";
        item.code = item.code.replace(
          /new URL\((["'`])([^"'`]+)\1,\s*import\.meta\.url\)\.href/g,
          (_match, _quote, file: string) => JSON.stringify(`./${dir}${file.replace(/^\.\//, "")}`),
        );
      }
    },
  };
}

export default defineConfig(({ command }) => ({
  base: command === "build" ? "./" : "/",
  plugins: [vue(), openFromFolder()],
  server: {
    port: 5173,
    fs: { allow: [repoRoot] },
  },
  build: {
    modulePreload: false,
  },
}));
