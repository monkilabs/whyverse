import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/request.ts');

/** Plain files that any web server can hand out. On GitHub Pages they live under a path. */
const nextConfig: NextConfig = {
  output: 'export',
  basePath: process.env['NEXT_PUBLIC_BASE_PATH'] ?? '',
  trailingSlash: true,
  images: { unoptimized: true },
  // OpenCastle writes this repository's instructions for agents.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default withNextIntl(nextConfig);
