/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'images.pexels.com' },
    ],
  },
  experimental: { cpus: 1 },
  typescript: {
    // TypeScript se valida con `npm run typecheck`; así el build no duplica el trabajo.
    ignoreBuildErrors: true,
  },
};
export default nextConfig;
