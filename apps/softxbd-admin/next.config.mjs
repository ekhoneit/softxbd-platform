/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  // Prisma's query engine must stay a normal Node module on the server
  serverExternalPackages: ["@prisma/client", "prisma"],
};

export default nextConfig;
