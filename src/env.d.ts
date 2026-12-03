/// <reference types="astro/client" />

type Runtime = import("@astrojs/cloudflare").Runtime;

interface Env {
  DB: D1Database;
}

declare namespace App {
  interface Locals extends Runtime {}
}
