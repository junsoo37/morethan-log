/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  i18n: {
    locales: ['en', 'ko'],
    defaultLocale: 'ko',
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'www.notion.so' },
      { protocol: 'https', hostname: 'lh5.googleusercontent.com' },
      { protocol: 'https', hostname: 's3-us-west-2.amazonaws.com' },
    ],
  },
  // /resume has no page; links to it land on About.
  async redirects() {
    return [{ source: '/resume', destination: '/about', permanent: true }]
  },
};
 
module.exports = nextConfig;