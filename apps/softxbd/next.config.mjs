/** @type {import('next').NextConfig} */
const nextConfig = {
  // Prisma (client portal) must stay a normal Node module on the server
  serverExternalPackages: ["@prisma/client", "prisma"],
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
