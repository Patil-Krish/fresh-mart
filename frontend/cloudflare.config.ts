import { bindings, defineConfig, triggers } from "cf/config";
import * as entrypoint from "./worker/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "freshmart",
    compatibilityDate: "2026-12-17",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint,
    workersDev: true,
    triggers: [
      triggers.scheduled({ schedule: "0 2 * * *" }),
    ],
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: [
        "/api/*",
        "/login",
        "/signup",
        "/.env*",
        "/.dev.vars*",
        "/backend/*",
        "/.git*",
        "/migrations*",
        "/worker*",
        "/cloudflare.config*",
        "/tsconfig*",
        "/package*.json",
        "/scripts*",
        "/test*",
        "/readme*",
      ],
    },
    observability: {
      enabled: true,
      logs: { enabled: true, headSamplingRate: 1 },
      traces: { enabled: true, headSamplingRate: 0.1 },
    },
    env: {
      DB: bindings.d1({
        id: "35c76fa7-b2d0-4160-8959-1b4ca79598da",
        name: "freshmart-db",
      }),
      ASSETS: bindings.assets(),
      JWT_SECRET: bindings.secret(),
      AUTH_LIMITER: bindings.rateLimit({
        namespace: "1001",
        simple: { limit: 40, period: 60 },
      }),
      ORDER_LIMITER: bindings.rateLimit({
        namespace: "1002",
        simple: { limit: 60, period: 60 },
      }),
    },
  },
});
