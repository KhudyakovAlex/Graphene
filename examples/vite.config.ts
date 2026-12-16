import vue from "@vitejs/plugin-vue";
import { defineConfig, type Plugin } from "vite";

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
  };
}

export default defineConfig(({ command }) => ({
  base: command === "build" ? "./" : "/",
  plugins: [vue(), openFromFolder()],
  server: { port: 5173 },
  build: {
    modulePreload: false,
  },
}));
