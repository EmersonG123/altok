import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Servidor autónomo (server.js) con solo los archivos necesarios → imagen Docker liviana.
  output: "standalone",
  experimental: {
    // Las capturas de Yape se envían por Server Action (máx. ~3 MB).
    serverActions: { bodySizeLimit: "4mb" },
  },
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
