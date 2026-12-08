import type { CustomizeSelections, CustomPackageId } from "@/types";

export function hasPkg(
  selections: CustomizeSelections,
  id: CustomPackageId,
): boolean {
  return selections.packages.includes(id);
}

export function sanitizeProjectName(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "my-app";
}

export function hasSplitBackend(selections: CustomizeSelections): boolean {
  return selections.backend === "express-ts";
}

export function hasServerCapability(selections: CustomizeSelections): boolean {
  return (
    selections.backend === "express-ts" ||
    selections.backend === "nextjs-fullstack"
  );
}

export function describeDbLabel(
  selections: CustomizeSelections,
): string | null {
  if (selections.database === "mongodb-mongoose") {
    return "MongoDB + Mongoose";
  }
  if (selections.database === "postgres-drizzle") {
    return "PostgreSQL + Drizzle";
  }
  if (selections.database === "postgres-prisma") {
    return "PostgreSQL + Prisma";
  }
  return null;
}

export function describeStackLabels(selections: CustomizeSelections): string[] {
  const stack: string[] = [
    "Next.js (App Router)",
    "TypeScript (Strict)",
    "Tailwind CSS",
    selections.uiLibrary === "shadcn" ? "shadcn/ui" : "daisyUI",
  ];

  if (hasPkg(selections, "lucide")) stack.push("Lucide");
  if (hasPkg(selections, "motion")) stack.push("Motion");
  if (hasPkg(selections, "recharts")) stack.push("Recharts");
  if (hasPkg(selections, "zustand")) stack.push("Zustand");
  if (hasPkg(selections, "rhf-zod")) stack.push("React Hook Form", "Zod");
  if (hasPkg(selections, "tanstack-query")) stack.push("TanStack Query");

  if (hasSplitBackend(selections)) {
    stack.push("Node.js", "Express.js");
  } else if (selections.backend === "nextjs-fullstack") {
    stack.push("Route Handlers", "Server Actions");
  }

  const dbLabel = describeDbLabel(selections);
  if (dbLabel && hasServerCapability(selections)) {
    stack.push(dbLabel);
  }

  if (hasSplitBackend(selections) && hasPkg(selections, "backend-security")) {
    stack.push("cors", "helmet", "express-rate-limit", "Pino");
  }

  if (selections.auth === "better-auth") stack.push("Better Auth (JWT)");
  if (hasPkg(selections, "cloudinary")) stack.push("Cloudinary");
  if (hasPkg(selections, "resend")) stack.push("Resend");
  if (selections.payments.includes("sslcommerz")) stack.push("SSLCommerz");
  if (selections.payments.includes("stripe")) stack.push("Stripe");

  stack.push(
    "Biome",
    selections.packageManager,
    selections.deployTarget === "docker-vps" ? "Docker / VPS" : "Vercel",
  );
  return stack;
}

function appendSharedServerEnv(
  lines: string[],
  selections: CustomizeSelections,
  authUrl: string,
) {
  if (selections.database === "mongodb-mongoose") {
    lines.push(
      'MONGODB_URI="mongodb+srv://user:password@cluster.mongodb.net/app"',
    );
  } else if (
    selections.database === "postgres-drizzle" ||
    selections.database === "postgres-prisma"
  ) {
    lines.push(
      'DATABASE_URL="postgresql://user:password@localhost:5432/app?schema=public"',
    );
  }

  if (selections.auth === "better-auth") {
    lines.push('BETTER_AUTH_SECRET=""', `BETTER_AUTH_URL="${authUrl}"`);
  }

  if (hasPkg(selections, "cloudinary")) {
    lines.push(
      'CLOUDINARY_CLOUD_NAME=""',
      'CLOUDINARY_API_KEY=""',
      'CLOUDINARY_API_SECRET=""',
    );
  }

  if (hasPkg(selections, "resend")) {
    lines.push('RESEND_API_KEY=""');
  }

  if (selections.payments.includes("sslcommerz")) {
    lines.push(
      'SSLCOMMERZ_STORE_ID=""',
      'SSLCOMMERZ_STORE_PASSWD=""',
      "SSLCOMMERZ_IS_LIVE=false",
    );
  }

  if (selections.payments.includes("stripe")) {
    lines.push('STRIPE_SECRET_KEY=""', 'STRIPE_WEBHOOK_SECRET=""');
  }
}

export function buildFrontendEnvExample(
  selections: CustomizeSelections,
): string | null {
  const splitBackend = hasSplitBackend(selections);
  const nextFullStack = selections.backend === "nextjs-fullstack";
  const lines: string[] = [];

  if (splitBackend) {
    lines.push(
      selections.auth === "better-auth"
        ? 'BETTER_AUTH_URL="http://localhost:3000"'
        : 'APP_URL="http://localhost:3000"',
      'NEXT_PUBLIC_API_URL="http://localhost:5000"',
    );
  } else if (nextFullStack) {
    lines.push('APP_URL="http://localhost:3000"');
    appendSharedServerEnv(lines, selections, "http://localhost:3000");
  } else if (hasPkg(selections, "resend")) {
    lines.push('RESEND_API_KEY=""');
  }

  if (selections.payments.includes("stripe")) {
    lines.push('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=""');
  }

  return lines.length > 0 ? lines.join("\n") : null;
}

export function buildBackendEnvExample(
  selections: CustomizeSelections,
): string | null {
  if (!hasSplitBackend(selections)) return null;
  const lines: string[] = ["PORT=5000", 'CLIENT_URL="http://localhost:3000"'];
  appendSharedServerEnv(lines, selections, "http://localhost:5000");
  return lines.join("\n");
}

export function buildFolderTreePreview(
  selections: CustomizeSelections,
): string {
  const projectName = sanitizeProjectName(selections.projectName);
  const splitBackend = hasSplitBackend(selections);
  const nextFullStack = selections.backend === "nextjs-fullstack";
  const hasAuth = selections.auth === "better-auth";
  const hasPayment = selections.payments.length > 0;
  const hasDb = selections.database !== "none";
  const typesList = hasAuth
    ? hasPayment
      ? "{index,auth,user,product,order}.ts"
      : "{index,auth,user}.ts"
    : "index.ts";

  if (!splitBackend) {
    return [
      `${projectName}/`,
      "├── src/",
      "│   ├── app/",
      nextFullStack ? "│   │   ├── api/{health, ...}/route.ts" : null,
      "│   │   ├── page.tsx            # Server Component (<15 lines + metadata)",
      "│   │   ├── loading.tsx",
      "│   │   ├── error.tsx",
      "│   │   ├── HomeClient.tsx",
      "│   │   └── components/index.ts",
      nextFullStack || hasDb
        ? `│   ├── lib/{env.ts${hasDb ? ", db.ts" : ""}}`
        : null,
      `│   └── types/${typesList}`,
      selections.database === "postgres-prisma"
        ? "├── prisma/schema.prisma"
        : null,
      selections.database === "postgres-drizzle"
        ? "├── drizzle.config.ts"
        : null,
      hasPkg(selections, "zustand") ? "├── src/store/" : null,
      nextFullStack || hasPkg(selections, "resend") ? "├── .env.example" : null,
      selections.deployTarget === "docker-vps" ? "├── Dockerfile" : null,
      "├── biome.json",
      "└── package.json",
    ]
      .filter(Boolean)
      .join("\n");
  }

  return [
    `${projectName}/`,
    "├── frontend/",
    "│   ├── src/app/",
    "│   │   ├── page.tsx            # Server Component (<15 lines + metadata)",
    "│   │   ├── loading.tsx",
    "│   │   ├── error.tsx",
    "│   │   └── components/index.ts",
    `│   ├── src/types/${typesList}`,
    "│   └── .env.example",
    "└── backend/",
    "    ├── src/",
    `    │   ├── config/{env.ts${hasDb ? ", db.ts" : ""}}`,
    `    │   ├── middleware/{${hasAuth ? "auth, " : ""}error, validate}.middleware.ts`,
    selections.database === "mongodb-mongoose"
      ? "    │   ├── models/"
      : "    │   ├── db/",
    "    │   ├── types/",
    "    │   ├── services/{index.ts, helper.ts, create/, read/, update/, delete/}",
    `    │   ├── routes/{index.ts, get/, post/, put/, patch/, delete/${hasPayment ? ", webhook/" : ""}}`,
    "    │   └── server.ts",
    selections.database === "postgres-prisma"
      ? "    ├── prisma/schema.prisma"
      : null,
    selections.database === "postgres-drizzle"
      ? "    ├── drizzle.config.ts"
      : null,
    selections.deployTarget === "docker-vps" ? "    ├── Dockerfile" : null,
    "    ├── tsconfig.json           # rootDir: src, outDir: dist",
    "    ├── biome.json",
    "    └── .env.example",
  ]
    .filter(Boolean)
    .join("\n");
}
