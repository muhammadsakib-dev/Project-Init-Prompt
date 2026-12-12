import { detectCompatibilityIssues } from "@/lib/reconcile-config";
import type { GeneratedBuilderOutput, ProjectSetupConfig } from "@/types";
import { buildDirectAgentsFiles, buildStackBadges } from "./agents-files";
import { buildCliCommands } from "./cli-commands";

export function generateBuilderOutput(
  config: ProjectSetupConfig,
): GeneratedBuilderOutput {
  const stackBadges = buildStackBadges(config);
  const issues = detectCompatibilityIssues(config);
  const cli = buildCliCommands(config);
  const directAgentsFiles = buildDirectAgentsFiles(config, stackBadges);

  return {
    stackBadges,
    issues,
    createCommand: cli.createCommand,
    installFrontendCommand: cli.installFrontendCommand,
    installBackendCommand: cli.installBackendCommand,
    manualCommandsText: cli.manualCommandsText,
    directAgentsFiles,
  };
}
