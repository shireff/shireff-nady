import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.licdn.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "placehold.co",
      },
    ],
  },

  // Agent discovery headers (RFC 8288)
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Link",
            value: [
              '</.well-known/api-catalog>; rel="api-catalog"',
              '</.well-known/ai-catalog.json>; rel="ai-catalog"',
              '</.well-known/mcp/server-card.json>; rel="mcp-server-card"',
              '</.well-known/agent-skills/index.json>; rel="agent-skills"',
              '</.well-known/search>; rel="search"; type="text/markdown"',
              '</api/markdown>; rel="alternate"; type="text/markdown"',
            ].join(", "),
          },
          {
            key: "Vary",
            value: "Accept",
          },
        ],
      },
      // AI Catalog manifest: its own media type, readable from any origin
      {
        source: "/.well-known/ai-catalog.json",
        headers: [
          {
            key: "Content-Type",
            value: "application/ai-catalog+json",
          },
          {
            key: "Access-Control-Allow-Origin",
            value: "*",
          },
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate",
          },
        ],
      },
      // Markdown route: allow agents to fetch directly
      {
        source: "/api/markdown",
        headers: [
          {
            key: "Access-Control-Allow-Origin",
            value: "*",
          },
          {
            key: "Cache-Control",
            value: "public, s-maxage=300, stale-while-revalidate=600",
          },
        ],
      },
    ];
  },

  // Rewrite: serve markdown when Accept header contains text/markdown
  async rewrites() {
    return [
      {
        source: "/.well-known/search",
        destination: "/api/agent-search",
      },
      {
        source: "/",
        has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
        destination: "/api/markdown?path=/",
      },
      {
        source: "/projects",
        has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
        destination: "/api/markdown?path=/projects",
      },
      {
        source: "/experiences",
        has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
        destination: "/api/markdown?path=/experiences",
      },
      {
        source: "/recommendations",
        has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
        destination: "/api/markdown?path=/recommendations",
      },
      {
        source: "/contact",
        has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
        destination: "/api/markdown?path=/contact",
      },
    ];
  },

  // Redirect config
  async redirects() {
    return [
      // 1. Redirect /index to /
      {
        source: "/index",
        destination: "/",
        permanent: true,
      },
      // 2. Redirect non-www to www
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "shireff.dev",
          },
        ],
        destination: "https://www.shireff.dev/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
