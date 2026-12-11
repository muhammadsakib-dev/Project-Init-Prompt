"use client";

import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { SetupConfigPatch } from "@/lib/reconcile-config";
import {
  AUTH_FEATURES,
  DEPLOY_TARGETS,
  DOCKER_SERVICES,
  getCompatibleAuthProviders,
  PAYMENT_PROVIDERS,
  QUALITY_TOOLS,
  TESTING_OPTIONS,
} from "@/registry";
import type {
  AuthFeatureId,
  AuthProviderId,
  CompatibilityIssue,
  DockerServiceId,
  PaymentProviderId,
  ProjectSetupConfig,
  QualityToolId,
} from "@/types";
import {
  MultiSelectGrid,
  SingleSelectGrid,
  ToggleSettingRow,
} from "./OptionCards";

export function StepFeaturesOps({
  config,
  issues,
  onPatch,
}: {
  config: ProjectSetupConfig;
  issues: CompatibilityIssue[];
  onPatch: (patch: SetupConfigPatch) => void;
}) {
  const isFrontendOnly = config.backend === "frontend-only";
  const compatibleAuth = getCompatibleAuthProviders(
    config.framework,
    config.backend,
  );

  const toggleAuthFeature = (id: AuthFeatureId) => {
    const next = config.authFeatures.includes(id)
      ? config.authFeatures.filter((item) => item !== id)
      : [...config.authFeatures, id];
    onPatch({ authFeatures: next });
  };

  const togglePayment = (id: PaymentProviderId) => {
    const next = config.paymentProviders.includes(id)
      ? config.paymentProviders.filter((item) => item !== id)
      : [...config.paymentProviders, id];
    onPatch({ paymentProviders: next });
  };

  const toggleDockerSvc = (id: DockerServiceId) => {
    const next = config.docker.services.includes(id)
      ? config.docker.services.filter((item) => item !== id)
      : [...config.docker.services, id];
    onPatch({ docker: { services: next } });
  };

  const toggleQuality = (id: QualityToolId) => {
    const next = config.qualityTools.includes(id)
      ? config.qualityTools.filter((item) => item !== id)
      : [...config.qualityTools, id];
    onPatch({ qualityTools: next });
  };

  return (
    <div className="space-y-6">
      {issues.length > 0 ? (
        <Alert className="border-ph-warning-border bg-ph-warning-soft text-ph-warning-text">
          <AlertTriangle className="size-4" aria-hidden="true" />
          <AlertTitle>Configuration Notes</AlertTitle>
          <AlertDescription className="space-y-1 text-ph-warning-text/90">
            {issues.map((issue) => (
              <p key={issue.id}>
                <strong>{issue.title}:</strong> {issue.detail}
              </p>
            ))}
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
        <ToggleSettingRow
          id="toggle-auth-enabled"
          title="Authentication"
          description="Session handling, OAuth keys, and protected route rules"
          checked={config.authEnabled}
          onCheckedChange={(authEnabled) => onPatch({ authEnabled })}
        />
        {config.authEnabled ? (
          <div className="space-y-4 pt-2">
            <SingleSelectGrid<AuthProviderId>
              label="Auth Provider"
              value={config.authProvider}
              onChange={(authProvider) => onPatch({ authProvider })}
              options={compatibleAuth.map((p) => ({
                id: p.id,
                label: p.label,
                description: p.description,
                recommended: p.recommended,
              }))}
              columns={2}
            />
            <MultiSelectGrid<AuthFeatureId>
              idPrefix="auth-feat"
              label="Capabilities"
              values={config.authFeatures}
              onToggle={toggleAuthFeature}
              options={AUTH_FEATURES}
              columns={2}
            />
          </div>
        ) : null}
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
        <ToggleSettingRow
          id="toggle-payments-enabled"
          title="Payment Gateways"
          description={
            isFrontendOnly
              ? "Requires Native Full-Stack or Express TS backend"
              : "Checkout SDKs, webhook verification, and .env keys"
          }
          checked={config.paymentsEnabled}
          disabled={isFrontendOnly}
          onCheckedChange={(paymentsEnabled) => onPatch({ paymentsEnabled })}
        />
        {isFrontendOnly ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onPatch({ backend: "express-ts" })}
          >
            Pair Express TS API to Enable Payments
          </Button>
        ) : null}
        {config.paymentsEnabled && !isFrontendOnly ? (
          <div className="pt-2">
            <MultiSelectGrid<PaymentProviderId>
              idPrefix="pay-prov"
              label="Providers"
              values={config.paymentProviders}
              onToggle={togglePayment}
              options={PAYMENT_PROVIDERS.map((p) => ({
                id: p.id,
                label: p.label,
                description: p.description,
                recommended: p.recommended,
              }))}
              columns={2}
            />
          </div>
        ) : null}
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
        <ToggleSettingRow
          id="toggle-docker-enabled"
          title="Docker & Local Compose"
          description="Multi-stage Dockerfile and local backing services"
          checked={config.docker.enabled}
          onCheckedChange={(enabled) => onPatch({ docker: { enabled } })}
        />
        {config.docker.enabled ? (
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <ToggleSettingRow
                id="docker-dockerfile"
                title="Dockerfile"
                description="Containerize build"
                checked={config.docker.generateDockerfile}
                onCheckedChange={(generateDockerfile) =>
                  onPatch({ docker: { generateDockerfile } })
                }
              />
              <ToggleSettingRow
                id="docker-compose"
                title="Compose"
                description="docker-compose.yml"
                checked={config.docker.generateCompose}
                onCheckedChange={(generateCompose) =>
                  onPatch({ docker: { generateCompose } })
                }
              />
              <ToggleSettingRow
                id="docker-multistage"
                title="Multi-Stage"
                description="Lean runner image"
                checked={config.docker.multiStage}
                onCheckedChange={(multiStage) =>
                  onPatch({ docker: { multiStage } })
                }
              />
            </div>
            <MultiSelectGrid<DockerServiceId>
              idPrefix="docker-svc"
              label="Backing Services"
              values={config.docker.services}
              onToggle={toggleDockerSvc}
              options={DOCKER_SERVICES.map((svc) => ({
                id: svc.id,
                label: `${svc.label} (:${svc.port})`,
                description: svc.hint,
              }))}
              columns={3}
            />
          </div>
        ) : null}
      </div>

      <MultiSelectGrid<QualityToolId>
        idPrefix="quality-tool"
        label="Git Hooks & Quality Add-ons"
        values={config.qualityTools}
        onToggle={toggleQuality}
        options={QUALITY_TOOLS.filter(
          (t) =>
            (config.language === "ts" || t.id !== "typecheck") &&
            (config.linter !== "biome" || t.id !== "prettier"),
        )}
        columns={2}
      />

      <SingleSelectGrid
        label="Automated Testing"
        value={config.testing}
        onChange={(testing) => onPatch({ testing })}
        options={TESTING_OPTIONS}
        columns={2}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <ToggleSettingRow
          id="extra-security"
          title="API Security"
          description="Helmet + Rate Limit"
          checked={config.backendSecurity}
          disabled={isFrontendOnly}
          onCheckedChange={(backendSecurity) => onPatch({ backendSecurity })}
        />
        <ToggleSettingRow
          id="extra-pino"
          title="Pino Logging"
          description="Structured JSON logs"
          checked={config.pinoLogging}
          disabled={config.backend !== "express-ts"}
          onCheckedChange={(pinoLogging) => onPatch({ pinoLogging })}
        />
        <ToggleSettingRow
          id="extra-sentry"
          title="Sentry Monitoring"
          description="Error & trace SDK"
          checked={config.sentryMonitoring}
          onCheckedChange={(sentryMonitoring) => onPatch({ sentryMonitoring })}
        />
      </div>

      <SingleSelectGrid
        label="Deployment Target"
        value={config.deployTarget}
        onChange={(deployTarget) => onPatch({ deployTarget })}
        options={DEPLOY_TARGETS}
        columns={4}
      />
    </div>
  );
}
