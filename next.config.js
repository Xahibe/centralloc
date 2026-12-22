/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
  experimental: {
    serverComponentsExternalPackages: ['bcryptjs'],
  },
  // Demande au navigateur la mémoire et le réseau, pour choisir la version légère dès le serveur.
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "Accept-CH", value: "Sec-CH-Device-Memory, Device-Memory, ECT" }] }];
  },
  onDemandEntries: {
    maxInactiveAge: 60 * 1000,
    pagesBufferLength: 5,
  },
};

module.exports = nextConfig;