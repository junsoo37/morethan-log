/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  i18n: {
    locales: ['en', 'ko'],
    defaultLocale: 'ko',
  },
  images: {
    domains: ['www.notion.so', 'lh5.googleusercontent.com', 's3-us-west-2.amazonaws.com'],
  },
  // "/ko" is the default locale, so "/ko/<slug>" duplicates "/<slug>".
  async redirects() {
    return [
      { source: '/ko', destination: '/', permanent: true, locale: false },
      {
        source: '/ko/:path*',
        destination: '/:path*',
        permanent: true,
        locale: false,
      },
    ];
  },
};
 
module.exports = nextConfig;