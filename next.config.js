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
  env: { NEXT_PUBLIC_BUILD: process.env.VERCEL_GIT_COMMIT_SHA || '' },
  experimental: { outputFileTracingIncludes: { '/api/admin/f67-pdf': ['./private/f67.pdf'] } },
  // AtoC сайты бөлек жобада (yera-atoc/atoc-preielts): ескі /atoc сілтемелері сонда апарады
  async redirects() {
    return [{ source: '/atoc/:path*', destination: 'https://atoc-preielts.vercel.app/:path*', permanent: false }, { source: '/atoc', destination: 'https://atoc-preielts.vercel.app/', permanent: false }]
  },
  // Asan.physics (статикалық сайт public/asan-physics ішінде)
  async rewrites() {
    return [{ source: '/asan-physics', destination: '/asan-physics/index.html' }]
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
}

module.exports = nextConfig
