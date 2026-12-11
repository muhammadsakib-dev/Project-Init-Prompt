import {
  BookOpen,
  Bot,
  FolderTree,
  LayoutDashboard,
  LayoutTemplate,
  type LucideIcon,
  SlidersHorizontal,
  SquareTerminal,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Workspace",
    items: [
      {
        href: "/",
        label: "Overview",
        description: "Workspace home and quick actions",
        icon: LayoutDashboard,
      },
      {
        href: "/builder",
        label: "Setup Builder",
        description: "Configure your stack in five steps",
        icon: SlidersHorizontal,
      },
      {
        href: "/templates",
        label: "Templates Hub",
        description: "Curated and saved stack blueprints",
        icon: LayoutTemplate,
      },
    ],
  },
  {
    label: "Outputs",
    items: [
      {
        href: "/files",
        label: "Generated Files",
        description: "Browse configs, env files, and scripts",
        icon: FolderTree,
      },
      {
        href: "/prompts",
        label: "Agent Prompts",
        description: "Bootstrap and rules-only prompts",
        icon: Bot,
      },
      {
        href: "/commands",
        label: "Daily Commands",
        description: "Copy-ready terminal commands",
        icon: SquareTerminal,
      },
    ],
  },
  {
    label: "Resources",
    items: [
      {
        href: "/docs",
        label: "Documentation",
        description: "How Prompt Hub works",
        icon: BookOpen,
      },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items);

export function isNavItemActive(href: string, pathname: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function findNavItem(pathname: string): NavItem | undefined {
  return NAV_ITEMS.find((item) => isNavItemActive(item.href, pathname));
}
