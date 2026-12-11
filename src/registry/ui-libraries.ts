import type {
  FrameworkId,
  ShadcnBaseColorId,
  ShadcnBaseId,
  ShadcnIconLibraryId,
  ShadcnStyleId,
  UiLibraryId,
} from "@/types";

export interface UiLibraryMeta {
  id: UiLibraryId;
  label: string;
  description: string;
  frameworks: FrameworkId[];
  requiresTailwind: boolean;
  recommendedFor?: FrameworkId[];
}

export const UI_LIBRARIES: UiLibraryMeta[] = [
  {
    id: "shadcn-ui",
    label: "shadcn/ui",
    description:
      "Accessible Base UI / Radix components copied into your codebase",
    frameworks: ["nextjs", "react-vite"],
    requiresTailwind: true,
    recommendedFor: ["nextjs", "react-vite"],
  },
  {
    id: "heroui",
    label: "HeroUI",
    description:
      "Modern React UI system (@heroui/react) with Tailwind v4 theme",
    frameworks: ["nextjs", "react-vite"],
    requiresTailwind: true,
  },
  {
    id: "nuxt-ui",
    label: "Nuxt UI",
    description:
      "Official Nuxt component & icon module powered by Tailwind CSS",
    frameworks: ["nuxt"],
    requiresTailwind: true,
    recommendedFor: ["nuxt"],
  },
  {
    id: "shadcn-vue",
    label: "shadcn-vue",
    description: "Reka UI + Tailwind port of shadcn/ui for Nuxt",
    frameworks: ["nuxt"],
    requiresTailwind: true,
  },
  {
    id: "daisyui",
    label: "daisyUI",
    description:
      "Semantic Tailwind CSS plugin themes working across any framework",
    frameworks: ["nextjs", "react-vite", "nuxt"],
    requiresTailwind: true,
  },
  {
    id: "none",
    label: "Skip / Custom CSS",
    description:
      "No component library — build custom components with CSS or Tailwind",
    frameworks: ["nextjs", "react-vite", "nuxt"],
    requiresTailwind: false,
  },
];

export const SHADCN_BASES: { id: ShadcnBaseId; label: string; hint: string }[] =
  [
    { id: "base", label: "Base UI", hint: "@base-ui/react (shadcn default)" },
    { id: "radix", label: "Radix UI", hint: "Classic radix-ui primitives" },
  ];

export const SHADCN_STYLES: { id: ShadcnStyleId; label: string }[] = [
  { id: "nova", label: "Nova (Compact)" },
  { id: "vega", label: "Vega (Balanced)" },
  { id: "maia", label: "Maia (Rounded)" },
];

export const SHADCN_COLORS: { id: ShadcnBaseColorId; label: string }[] = [
  { id: "neutral", label: "Neutral" },
  { id: "stone", label: "Stone" },
  { id: "zinc", label: "Zinc" },
];

export const SHADCN_ICONS: { id: ShadcnIconLibraryId; label: string }[] = [
  { id: "lucide", label: "lucide-react" },
  { id: "tabler", label: "@tabler/icons-react" },
];

export const SHADCN_PRIMITIVE_OPTIONS = [
  "button",
  "card",
  "input",
  "badge",
  "dialog",
  "tabs",
  "table",
  "alert",
  "switch",
  "tooltip",
];

export function getCompatibleUiLibraries(
  framework: FrameworkId,
  tailwindEnabled: boolean,
): UiLibraryMeta[] {
  return UI_LIBRARIES.filter(
    (lib) =>
      lib.frameworks.includes(framework) &&
      (!lib.requiresTailwind || tailwindEnabled),
  );
}
