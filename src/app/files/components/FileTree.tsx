"use client";

import {
  ChevronDown,
  ChevronRight,
  FileCode2,
  FileText,
  Folder,
  FolderOpen,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { GeneratedFileItem } from "@/types";

interface TreeNode {
  name: string;
  path: string;
  file?: GeneratedFileItem;
  children: TreeNode[];
}

function buildTree(files: GeneratedFileItem[]): TreeNode[] {
  const root: TreeNode = { name: "", path: "", children: [] };

  for (const file of files) {
    const parts = file.path.split("/").filter(Boolean);
    let current = root;
    let accum = "";

    parts.forEach((part, index) => {
      accum = accum ? `${accum}/${part}` : part;
      const isLeaf = index === parts.length - 1;
      let existing = current.children.find((child) => child.name === part);
      if (!existing) {
        existing = {
          name: part,
          path: accum,
          file: isLeaf ? file : undefined,
          children: [],
        };
        current.children.push(existing);
      } else if (isLeaf) {
        existing.file = file;
      }
      current = existing;
    });
  }

  const sortNodes = (nodes: TreeNode[]): TreeNode[] =>
    nodes
      .sort((a, b) => {
        const aFolder = a.children.length > 0 && !a.file;
        const bFolder = b.children.length > 0 && !b.file;
        if (aFolder !== bFolder) return aFolder ? -1 : 1;
        return a.name.localeCompare(b.name);
      })
      .map((node) => ({ ...node, children: sortNodes(node.children) }));

  return sortNodes(root.children);
}

function TreeRow({
  node,
  depth,
  selectedId,
  collapsed,
  onToggleDir,
  onSelectFile,
}: {
  node: TreeNode;
  depth: number;
  selectedId: string;
  collapsed: Record<string, boolean>;
  onToggleDir: (path: string) => void;
  onSelectFile: (id: string) => void;
}) {
  const isFolder = node.children.length > 0 && !node.file;
  const isOpen = !collapsed[node.path];

  if (isFolder) {
    return (
      <li>
        <button
          type="button"
          onClick={() => onToggleDir(node.path)}
          aria-expanded={isOpen}
          style={{ paddingLeft: `${depth * 14 + 8}px` }}
          className="flex h-8 w-full items-center gap-1.5 rounded-md pr-2 text-left text-xs font-medium text-muted-foreground transition-colors hover:bg-elevated/70 hover:text-foreground"
        >
          {isOpen ? (
            <ChevronDown className="size-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
          )}
          {isOpen ? (
            <FolderOpen
              className="size-3.5 shrink-0 text-primary"
              aria-hidden="true"
            />
          ) : (
            <Folder className="size-3.5 shrink-0" aria-hidden="true" />
          )}
          <span className="truncate font-mono">{node.name}</span>
        </button>
        {isOpen ? (
          <ul className="space-y-0.5">
            {node.children.map((child) => (
              <TreeRow
                key={child.path}
                node={child}
                depth={depth + 1}
                selectedId={selectedId}
                collapsed={collapsed}
                onToggleDir={onToggleDir}
                onSelectFile={onSelectFile}
              />
            ))}
          </ul>
        ) : null}
      </li>
    );
  }

  const file = node.file;
  if (!file) return null;
  const selected = file.id === selectedId;
  const Icon =
    file.language === "markdown" || file.language === "tree"
      ? FileText
      : FileCode2;

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelectFile(file.id)}
        aria-current={selected ? "true" : undefined}
        style={{ paddingLeft: `${depth * 14 + 10}px` }}
        className={cn(
          "flex h-8 w-full items-center gap-2 rounded-md pr-2.5 text-left font-mono text-xs transition-colors",
          selected
            ? "bg-accent font-medium text-accent-foreground"
            : "text-foreground/85 hover:bg-elevated/70 hover:text-foreground",
        )}
      >
        <Icon
          className={cn(
            "size-3.5 shrink-0",
            selected ? "text-primary" : "text-muted-foreground",
          )}
          aria-hidden="true"
        />
        <span className="truncate">{node.name}</span>
      </button>
    </li>
  );
}

export function FileTree({
  files,
  selectedId,
  onSelectFile,
}: {
  files: GeneratedFileItem[];
  selectedId: string;
  onSelectFile: (id: string) => void;
}) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const tree = buildTree(files);

  const handleToggle = (path: string) => {
    setCollapsed((prev) => ({ ...prev, [path]: !prev[path] }));
  };

  return (
    <ul className="space-y-0.5" aria-label="Generated files">
      {tree.map((node) => (
        <TreeRow
          key={node.path}
          node={node}
          depth={0}
          selectedId={selectedId}
          collapsed={collapsed}
          onToggleDir={handleToggle}
          onSelectFile={onSelectFile}
        />
      ))}
    </ul>
  );
}
