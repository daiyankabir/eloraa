/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'products.dm-static.com',
        pathname: '/images/**',
      },
      {
        protocol: 'https',
        hostname: 'www.rossmann.de',
        pathname: '/media-neu/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.shop-apotheke.com',
        pathname: '/images/**',
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
  output: 'standalone',
  // Vercel region configuration
  // Set in vercel.json or via Vercel dashboard to sin1
}

module.exports = nextConfig