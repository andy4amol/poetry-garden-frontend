/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.optimization.splitChunks = {
        chunks: 'all',
        minSize: 10000,
        maxSize: 2500000, // 2.5MB to stay under 25MB limit
      };
    }
    return config;
  },
};

module.exports = nextConfig;
