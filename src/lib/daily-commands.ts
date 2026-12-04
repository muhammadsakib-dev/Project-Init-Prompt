import fs from "node:fs";
import path from "node:path";
import type { DailyCommandRow, DailyCommandsData } from "@/types";

const DAILY_COMMANDS_PATH = "content/common/daily-commands.md";
let cachedDailyCommands: DailyCommandsData | null = null;

export function getDailyCommands(): DailyCommandsData {
  if (cachedDailyCommands) return cachedDailyCommands;

  const fullPath = path.join(process.cwd(), DAILY_COMMANDS_PATH);
  const raw = fs.readFileSync(fullPath, "utf-8").replace(/\r\n/g, "\n").trim();
  const lines = raw.split("\n").map((line) => line.trim());
  const title = lines[0] ?? "Common Daily Commands";
  const note = lines[1] ?? "";
  const rows: DailyCommandRow[] = [];

  for (const line of lines) {
    if (!line.startsWith("|")) continue;
    const cells = line
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim());
    if (cells.length < 3) continue;
    if (cells[0] === "Task" || cells[0].startsWith("---")) continue;

    rows.push({
      id: `daily-${rows.length + 1}`,
      task: cells[0],
      frontendCommand: cells[1].replace(/^`|`$/g, ""),
      backendCommand: cells[2].replace(/^`|`$/g, ""),
    });
  }

  cachedDailyCommands = { title, note, rows };
  return cachedDailyCommands;
}
