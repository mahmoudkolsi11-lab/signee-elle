import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* This app is a live storefront + admin backed by a real database — every
     page depends on request-time data (cart, session, orders), so the newer
     experimental static/cache-components pipeline (built for mostly-static
     sites) is switched off in favour of plain, predictable server rendering. */
};

export default nextConfig;
