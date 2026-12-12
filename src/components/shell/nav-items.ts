import {
  LayoutDashboard,
  type LucideIcon,
  SlidersHorizontal,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Overview",
    description: "Current stack commands and AGENTS.md preview",
    icon: LayoutDashboard,
  },
  {
    href: "/builder",
    label: "Builder",
    description: "Configure your project stack in four steps",
    icon: SlidersHorizontal,
  },
];

export function isNavItemActive(href: string, pathname: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
