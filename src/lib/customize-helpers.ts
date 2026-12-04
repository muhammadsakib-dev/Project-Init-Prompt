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

export function hasBackend(selections: CustomizeSelections): boolean {
  return selections.backend === "express-ts";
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

  if (hasBackend(selections)) {
    stack.push("Node.js", "Express.js");
    if (selections.database === "mongodb-mongoose") {
      stack.push("MongoDB (Atlas)", "Mongoose");
    }
    if (hasPkg(selections, "backend-security")) {
      stack.push("cors", "helmet", "express-rate-limit", "Pino");
    }
  }

  if (selections.auth === "better-auth") stack.push("Better Auth (JWT)");
  if (hasPkg(selections, "cloudinary")) stack.push("Cloudinary");
  if (hasPkg(selections, "resend")) stack.push("Resend");
  if (selections.payments.includes("sslcommerz")) stack.push("SSLCommerz");
  if (selections.payments.includes("stripe")) stack.push("Stripe");

  stack.push("Biome", "Vercel");
  return stack;
}

export function buildFrontendEnvExample(
  selections: CustomizeSelections,
): string | null {
  const backendActive = hasBackend(selections);
  const lines: string[] = [];

  if (backendActive) {
    lines.push(
      selections.auth === "better-auth"
        ? 'BETTER_AUTH_URL="http://localhost:3000"'
        : 'APP_URL="http://localhost:3000"',
      'API_URL="http://localhost:5000"',
    );
  } else if (hasPkg(selections, "resend")) {
    lines.push('RESEND_API_KEY=""');
  }

  if (selections.payments.includes("stripe")) {
    lines.push('STRIPE_PUBLISHABLE_KEY=""');
  }

  return lines.length > 0 ? lines.join("\n") : null;
}

export function buildFolderTreePreview(
  selections: CustomizeSelections,
): string {
  const projectName = sanitizeProjectName(selections.projectName);
  const backendActive = hasBackend(selections);
  const hasAuth = selections.auth === "better-auth";
  const hasPayment = selections.payments.length > 0;

  if (!backendActive) {
    return [
      `${projectName}/`,
      "├── src/",
      "│   ├── app/",
      "│   │   ├── page.tsx            # Server Component (<15 lines + metadata)",
      "│   │   ├── loading.tsx",
      "│   │   ├── error.tsx",
      "│   │   ├── HomeClient.tsx",
      "│   │   └── components/index.ts",
      "│   └── types/index.ts",
      hasPkg(selections, "zustand") ? "├── store/" : null,
      hasPkg(selections, "resend") ? "├── .env.example" : null,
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
    `│   ├── src/types/${hasAuth ? (hasPayment ? "{index,auth,user,product,order}.ts" : "{index,auth,user}.ts") : "index.ts"}`,
    "│   └── .env.example",
    "└── backend/",
    "    ├── src/",
    "    │   ├── config/{env.ts, db.ts}",
    `    │   ├── middleware/{${hasAuth ? "auth, " : ""}error, validate}.middleware.ts`,
    "    │   ├── models/",
    "    │   ├── types/",
    "    │   ├── services/{index.ts, helper.ts, create/, read/, update/, delete/}",
    `    │   ├── routes/{index.ts, get/, post/, put/, patch/, delete/${hasPayment ? ", webhook/" : ""}}`,
    "    │   └── server.ts",
    "    ├── tsconfig.json           # rootDir: src, outDir: dist",
    "    ├── biome.json",
    "    └── .env.example",
  ].join("\n");
}

export function buildBackendEnvExample(
  selections: CustomizeSelections,
): string | null {
  if (!hasBackend(selections)) return null;

  const lines: string[] = ["PORT=5000", 'CLIENT_URL="http://localhost:3000"'];

  if (selections.database === "mongodb-mongoose") {
    lines.push(
      'MONGODB_URI="mongodb+srv://user:password@cluster.mongodb.net/app"',
    );
  }

  if (selections.auth === "better-auth") {
    lines.push(
      'BETTER_AUTH_SECRET=""',
      'BETTER_AUTH_URL="http://localhost:5000"',
    );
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

  return lines.join("\n");
}
