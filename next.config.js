/** @type {import('next').NextConfig} */
const nextConfig = {
  // Your config options here
  reactStrictMode: true, // example option
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

module.exports = nextConfig;
