import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";
import vue from "@vitejs/plugin-vue";
import { defineConfig, type Plugin } from "vite";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// IBM Plex Sans ships under the OFL; the licence travels with the font files.
const fontLicense: Plugin = {
  name: "graphene:font-license",
  generateBundle() {
    this.emitFile({
      type: "asset",
      fileName: "fonts/LICENSE-OFL.txt",
      source: readFileSync(here("./src/assets/fonts/LICENSE-OFL.txt")),
    });
  },
};

const iconAssets: Plugin = {
  name: "graphene:icon-assets",
  generateBundle() {
    const dir = here("./src/assets/icons");
    for (const file of readdirSync(dir).filter((name) => name.endsWith(".svg"))) {
      this.emitFile({
        type: "asset",
        fileName: `assets/icons/${file}`,
        source: readFileSync(here(`./src/assets/icons/${file}`)),
      });
    }
  },
};

// Library build. The showcase has its own config in examples/vite.config.ts.
export default defineConfig({
  // Relative URLs inside dist/styles.css, so fonts resolve next to it.
  base: "./",
  plugins: [vue(), fontLicense, iconAssets],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: true,
    // Lib mode defaults to a single CSS bundle and rejects a CSS entry; split lets styles.css be its own entry.
    cssCodeSplit: true,
    lib: {
      entry: {
        index: here("./src/index.ts"),
        styles: here("./src/styles/index.css"),
      },
      formats: ["es"],
      fileName: (_format, name) => `${name}.js`,
      cssFileName: "styles",
    },
    rollupOptions: {
      external: ["vue"],
      output: {
        // Fonts are marked ?no-inline in fonts.css (lib mode inlines assets otherwise); keep their names.
        assetFileNames: (info) =>
          info.names.some((n) => n.endsWith(".ttf")) ? "fonts/[name][extname]" : "[name][extname]",
      },
    },
  },
});
