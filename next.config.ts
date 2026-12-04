import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // Old role pages, folded into the owners page and the parent app page.
  async redirects() {
    return [
      ["/for/principals", "/for/owners"],
      ["/for/parents", "/features/parent-app"],
    ].flatMap(([from, to]) => [
      { source: from!, destination: to!, permanent: true },
      {
        source: `/:locale(ur)${from}`,
        destination: `/:locale${to}`,
        permanent: true,
      },
    ]);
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

export default withNextIntl(nextConfig);
