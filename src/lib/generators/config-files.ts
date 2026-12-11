import { resolveGoogleFont } from "@/registry";
import type { GeneratedFileItem, ProjectSetupConfig } from "@/types";

function buildBiomeJson(config: ProjectSetupConfig): string {
  const isNext = config.framework === "nextjs";
  const doc = {
    $schema: "https://biomejs.dev/schemas/2.0.0/schema.json",
    formatter: { enabled: true, indentStyle: "space", indentWidth: 2 },
    linter: {
      enabled: true,
      rules: { recommended: true },
    },
    ...(isNext
      ? { domains: { next: "recommended", react: "recommended" } }
      : {}),
  };
  return JSON.stringify(doc, null, 2);
}

function buildEslintConfig(config: ProjectSetupConfig): string {
  const isTs = config.language === "ts";
  return [
    'import js from "@eslint/js";',
    "",
    "export default [",
    "  js.configs.recommended,",
    "  {",
    `    files: ["**/*.${isTs ? "{ts,tsx,js,jsx}" : "{js,jsx}"}"],`,
    '    ignores: ["dist/**", ".next/**", "node_modules/**"],',
    "    rules: {",
    '      "no-console": ["warn", { allow: ["warn", "error"] }],',
    '      "no-unused-vars": "warn",',
    "    },",
    "  },",
    "];",
  ].join("\n");
}

function buildPrettierJson(): string {
  return JSON.stringify(
    {
      semi: true,
      singleQuote: false,
      tabWidth: 2,
      trailingComma: "all",
    },
    null,
    2,
  );
}

function buildCommitlintConfig(): string {
  return [
    "export default {",
    '  extends: ["@commitlint/config-conventional"],',
    "};",
  ].join("\n");
}

function buildEditorConfig(): string {
  return [
    "root = true",
    "",
    "[*]",
    "charset = utf-8",
    "end_of_line = lf",
    "indent_style = space",
    "indent_size = 2",
    "insert_final_newline = true",
    "trim_trailing_whitespace = true",
  ].join("\n");
}

function buildShadcnComponentsJson(config: ProjectSetupConfig): string {
  const s = config.shadcn;
  const doc = {
    $schema: "https://ui.shadcn.com/schema.json",
    style: `${s.base}-${s.style}`,
    rsc: config.framework === "nextjs" && config.nextjs.router === "app",
    tsx: config.language === "ts",
    tailwind: {
      config: "",
      css: s.globalCssPath,
      baseColor: s.baseColor,
      cssVariables: s.cssVariables,
    },
    iconLibrary: s.iconLibrary,
    aliases: {
      components: s.componentsDir,
      utils: s.utilsDir,
      ui: `${s.componentsDir}/ui`,
      lib: s.utilsDir.replace(/\/utils$/, ""),
      hooks: `${s.importAlias.replace(/\/\*$/, "")}/hooks`,
    },
  };
  return JSON.stringify(doc, null, 2);
}

function buildGoogleFontFile(config: ProjectSetupConfig): GeneratedFileItem {
  const font = resolveGoogleFont(config.googleFont);
  const prefix = config.backend === "express-ts" ? "frontend/" : "";

  if (config.framework === "nextjs") {
    const ext = config.language === "ts" ? "ts" : "js";
    const baseDir = config.srcDir ? "src/lib" : "lib";
    const imports = [
      font.sansNextImport,
      ...(font.monoNextImport ? [font.monoNextImport] : []),
    ].join(", ");

    const sansWeightLine = font.sansWeights
      ? `  weight: [${font.sansWeights.map((w) => `"${w}"`).join(", ")}],\n`
      : "";
    const monoBlock = font.monoNextImport
      ? `\nexport const fontMono = ${font.monoNextImport}({\n  subsets: ["latin"],\n${font.monoWeights ? `  weight: [${font.monoWeights.map((w) => `"${w}"`).join(", ")}],\n` : ""}  variable: "--font-mono",\n  display: "swap",\n});\n`
      : "";

    const content = [
      `import { ${imports} } from "next/font/google";`,
      "",
      `export const fontSans = ${font.sansNextImport}({`,
      '  subsets: ["latin"],',
      ...(sansWeightLine ? [sansWeightLine.trimEnd()] : []),
      '  variable: "--font-sans",',
      '  display: "swap",',
      "});",
      ...(monoBlock ? [monoBlock.trimEnd()] : []),
      "",
      font.monoNextImport
        ? "// Attach fontSans.variable and fontMono.variable to <html> in root layout."
        : "// Attach fontSans.variable to <html> in root layout.",
    ].join("\n");

    return {
      id: "google-fonts",
      path: `${prefix}${baseDir}/fonts.${ext}`,
      label: `fonts.${ext}`,
      language: config.language === "ts" ? "typescript" : "javascript",
      description: `Next.js Google Fonts setup (${font.summaryLabel})`,
      content,
    };
  }

  const isNuxt = config.framework === "nuxt";
  const cssPath = isNuxt
    ? `${prefix}assets/css/fonts.css`
    : `${prefix}src/styles/fonts.css`;
  const lines: string[] = [];
  if (!isNuxt) {
    lines.push(`@import url("${font.googleFontsUrl}");`, "");
  } else {
    lines.push(
      `/* Loaded automatically via @nuxt/fonts — ${font.summaryLabel} */`,
      "",
    );
  }
  lines.push(
    ":root {",
    `  --font-sans: "${font.sansFamily}", ui-sans-serif, system-ui, sans-serif;`,
    ...(font.monoFamily
      ? [
          `  --font-mono: "${font.monoFamily}", ui-monospace, SFMono-Regular, monospace;`,
        ]
      : []),
    "}",
  );
  if (config.tailwind) {
    lines.push(
      "",
      "@theme inline {",
      "  --font-sans: var(--font-sans);",
      ...(font.monoFamily ? ["  --font-mono: var(--font-mono);"] : []),
      "}",
    );
  }

  return {
    id: "google-fonts",
    path: cssPath,
    label: "fonts.css",
    language: "css",
    description: `Google Fonts CSS variables (${font.summaryLabel})`,
    content: lines.join("\n"),
  };
}

export function buildConfigFiles(
  config: ProjectSetupConfig,
): GeneratedFileItem[] {
  const files: GeneratedFileItem[] = [];

  if (config.linter === "biome") {
    files.push({
      id: "biome-json",
      path: "biome.json",
      label: "biome.json",
      language: "json",
      description: "Fast formatter + linter ruleset with 2-space indent",
      content: buildBiomeJson(config),
    });
  }

  if (config.linter === "eslint" && config.framework !== "nextjs") {
    files.push({
      id: "eslint-config",
      path: "eslint.config.mjs",
      label: "eslint.config.mjs",
      language: "javascript",
      description: "Flat ESLint configuration blocking debug console logs",
      content: buildEslintConfig(config),
    });
  }

  if (config.qualityTools.includes("prettier")) {
    files.push({
      id: "prettier-rc",
      path: ".prettierrc",
      label: ".prettierrc",
      language: "json",
      description: "Prettier formatting rules",
      content: buildPrettierJson(),
    });
  }

  if (config.qualityTools.includes("commitlint")) {
    files.push({
      id: "commitlint-config",
      path: "commitlint.config.mjs",
      label: "commitlint.config.mjs",
      language: "javascript",
      description: "Conventional Commits enforcement config",
      content: buildCommitlintConfig(),
    });
  }

  if (config.qualityTools.includes("editorconfig")) {
    files.push({
      id: "editorconfig",
      path: ".editorconfig",
      label: ".editorconfig",
      language: "ini",
      description: "Cross-IDE LF line endings & UTF-8 config",
      content: buildEditorConfig(),
    });
  }

  if (config.uiLibrary === "shadcn-ui") {
    files.push({
      id: "components-json",
      path:
        config.backend === "express-ts"
          ? "frontend/components.json"
          : "components.json",
      label: "components.json",
      language: "json",
      description: `shadcn/ui (${config.shadcn.base}-${config.shadcn.style}) component preset`,
      content: buildShadcnComponentsJson(config),
    });
  }

  if (config.googleFont.enabled) {
    files.push(buildGoogleFontFile(config));
  }

  return files;
}
