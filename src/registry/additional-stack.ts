import type {
  DatabaseId,
  DataFetchingId,
  FormToolId,
  SchemaValidationId,
  StateToolId,
} from "./additional-types";

export const DATABASE_OPTIONS: {
  id: DatabaseId;
  label: string;
  hint: string;
  recommended?: boolean;
}[] = [
  {
    id: "mongodb-mongoose",
    label: "MongoDB + Mongoose",
    hint: "MongoDB Atlas document schemas & Mongoose ODM",
    recommended: true,
  },
  {
    id: "none",
    label: "No Database",
    hint: "Static content or client-side persistence only",
  },
];

export const STATE_OPTIONS: {
  id: Exclude<StateToolId, "none">;
  label: string;
  hint: string;
}[] = [
  {
    id: "zustand",
    label: "Zustand",
    hint: "Minimalist React store with persist middleware",
  },
  {
    id: "redux-toolkit",
    label: "Redux Toolkit",
    hint: "Structured slice & RTK Query store for large React apps",
  },
];

export const DATA_FETCHING_OPTIONS: {
  id: Exclude<DataFetchingId, "none">;
  label: string;
  hint: string;
}[] = [
  {
    id: "tanstack-query",
    label: "TanStack Query",
    hint: "Async server-state caching, retries & mutations",
  },
  {
    id: "swr",
    label: "SWR",
    hint: "Lightweight React stale-while-revalidate hooks",
  },
  {
    id: "native-fetch",
    label: "Framework Native",
    hint: "Server Components and typed native fetch wrappers",
  },
];

export const FORM_OPTIONS: {
  id: Exclude<FormToolId, "none">;
  label: string;
  hint: string;
}[] = [
  {
    id: "react-hook-form",
    label: "React Hook Form",
    hint: "Performant React forms + @hookform/resolvers",
  },
];

export const VALIDATION_OPTIONS: {
  id: Exclude<SchemaValidationId, "none">;
  label: string;
  hint: string;
}[] = [
  { id: "zod", label: "Zod", hint: "TypeScript-first schema & env validation" },
  {
    id: "valibot",
    label: "Valibot",
    hint: "Tree-shakeable modular validation schemas",
  },
];
