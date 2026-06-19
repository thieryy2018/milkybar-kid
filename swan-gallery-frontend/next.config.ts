import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'swangallery.co.uk',
      },
    ],
  },
}

export default nextConfig