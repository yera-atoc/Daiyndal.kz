/** @type {import('next').NextConfig} */
// Қауіпсіздік тақырыптары: сайтты бөгде сайттың ішіне (iframe) салып алдауға болмайды,
// браузер файл түрін «болжамайды», сілтемеде толық мекенжай бөгде сайтқа кетпейді.
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(self), microphone=(self), geolocation=()' },
]

const nextConfig = {
  poweredByHeader: false,
  experimental: { outputFileTracingIncludes: { '/api/admin/f67-pdf': ['./private/f67.pdf'] } },
  // AtoC · Pre-IELTS статикалық сайты: public/atoc/index.html
  async rewrites() {
    return [{ source: '/atoc', destination: '/atoc/index.html' }]
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
}

module.exports = nextConfig
