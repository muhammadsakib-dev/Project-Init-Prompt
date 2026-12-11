import type { GoogleFontConfig, GoogleFontId, GoogleMonoFontId } from "@/types";

export interface GoogleFontMeta {
  id: GoogleFontId;
  label: string;
  family: string;
  nextImport: string;
  weights?: string[];
  description: string;
}

export interface GoogleMonoFontMeta {
  id: GoogleMonoFontId;
  label: string;
  family: string;
  nextImport: string;
  weights?: string[];
}

export const GOOGLE_SANS_FONTS: GoogleFontMeta[] = [
  {
    id: "inter",
    label: "Inter",
    family: "Inter",
    nextImport: "Inter",
    description: "Versatile neo-grotesque UI sans",
  },
  {
    id: "geist",
    label: "Geist",
    family: "Geist",
    nextImport: "Geist",
    description: "Modern Vercel developer sans",
  },
  {
    id: "plus-jakarta-sans",
    label: "Plus Jakarta Sans",
    family: "Plus Jakarta Sans",
    nextImport: "Plus_Jakarta_Sans",
    description: "Warm geometric product sans",
  },
  {
    id: "dm-sans",
    label: "DM Sans",
    family: "DM Sans",
    nextImport: "DM_Sans",
    description: "Clean low-contrast geometric sans",
  },
  {
    id: "poppins",
    label: "Poppins",
    family: "Poppins",
    nextImport: "Poppins",
    weights: ["400", "500", "600", "700"],
    description: "Friendly geometric display & UI",
  },
  {
    id: "roboto",
    label: "Roboto",
    family: "Roboto",
    nextImport: "Roboto",
    weights: ["400", "500", "700"],
    description: "Classic Material Design sans",
  },
  {
    id: "outfit",
    label: "Outfit",
    family: "Outfit",
    nextImport: "Outfit",
    description: "Crisp modern geometric brand sans",
  },
  {
    id: "manrope",
    label: "Manrope",
    family: "Manrope",
    nextImport: "Manrope",
    description: "Refined open-source SaaS sans",
  },
  {
    id: "space-grotesk",
    label: "Space Grotesk",
    family: "Space Grotesk",
    nextImport: "Space_Grotesk",
    description: "Techy proportional grotesk",
  },
  {
    id: "custom",
    label: "Custom Google Font",
    family: "Inter",
    nextImport: "Inter",
    description: "Enter any Google Fonts family name",
  },
];

export const GOOGLE_MONO_FONTS: GoogleMonoFontMeta[] = [
  {
    id: "none",
    label: "None",
    family: "",
    nextImport: "",
  },
  {
    id: "geist-mono",
    label: "Geist Mono",
    family: "Geist Mono",
    nextImport: "Geist_Mono",
  },
  {
    id: "jetbrains-mono",
    label: "JetBrains Mono",
    family: "JetBrains Mono",
    nextImport: "JetBrains_Mono",
  },
  {
    id: "fira-code",
    label: "Fira Code",
    family: "Fira Code",
    nextImport: "Fira_Code",
  },
  {
    id: "ibm-plex-mono",
    label: "IBM Plex Mono",
    family: "IBM Plex Mono",
    nextImport: "IBM_Plex_Mono",
    weights: ["400", "500", "600"],
  },
];

function toNextImportName(family: string): string {
  const cleaned = family
    .trim()
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .replace(/\s+/g, "_");
  return cleaned || "Inter";
}

function encodeGoogleFamily(family: string, weights?: string[]): string {
  const name = encodeURIComponent(family.trim()).replace(/%20/g, "+");
  const wght = weights?.length ? weights.join(";") : "400;500;600;700";
  return `family=${name}:wght@${wght}`;
}

export interface ResolvedGoogleFont {
  sansFamily: string;
  sansNextImport: string;
  sansWeights?: string[];
  monoFamily: string | null;
  monoNextImport: string | null;
  monoWeights?: string[];
  googleFontsUrl: string;
  summaryLabel: string;
}

export function resolveGoogleFont(cfg: GoogleFontConfig): ResolvedGoogleFont {
  const sansMeta =
    GOOGLE_SANS_FONTS.find((font) => font.id === cfg.sans) ??
    GOOGLE_SANS_FONTS[0];

  const isCustom = cfg.sans === "custom";
  const customClean = cfg.customSans.trim();
  const sansFamily = isCustom && customClean ? customClean : sansMeta.family;
  const sansNextImport = isCustom
    ? toNextImportName(sansFamily)
    : sansMeta.nextImport;
  const sansWeights = isCustom
    ? ["400", "500", "600", "700"]
    : sansMeta.weights;

  const monoMeta =
    GOOGLE_MONO_FONTS.find((font) => font.id === cfg.mono) ??
    GOOGLE_MONO_FONTS[0];
  const hasMono = monoMeta.id !== "none";

  const families = [encodeGoogleFamily(sansFamily, sansWeights)];
  if (hasMono) {
    families.push(encodeGoogleFamily(monoMeta.family, monoMeta.weights));
  }

  const googleFontsUrl = `https://fonts.googleapis.com/css2?${families.join("&")}&display=swap`;
  const summaryLabel = hasMono
    ? `${sansFamily} + ${monoMeta.family}`
    : sansFamily;

  return {
    sansFamily,
    sansNextImport,
    sansWeights,
    monoFamily: hasMono ? monoMeta.family : null,
    monoNextImport: hasMono ? monoMeta.nextImport : null,
    monoWeights: hasMono ? monoMeta.weights : undefined,
    googleFontsUrl,
    summaryLabel,
  };
}
