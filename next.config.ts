import type { NextConfig } from "next";

// Cache Components è disattivato di proposito: l'Hub è un'app privata in cui
// ogni pagina legge la sessione Supabase a ogni richiesta (vedi CLAUDE.md).
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
