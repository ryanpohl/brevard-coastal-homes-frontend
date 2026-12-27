import { NextResponse } from 'next/server';
import { neighborhoodViewPath } from '@/lib/neighborhoodViews';

// 301s for the old neighborhood property-type URLs (2026-10-05, per Ryan):
//   /neighborhoods/aquarina?propertyType=Condo -> /neighborhoods/aquarina/condos-for-sale
//   /neighborhoods/aripeka/land-for-sale        -> /neighborhoods/aripeka/lots-for-sale
// Other query parameters (price, beds, sort…) are kept. Type combinations
// without a clean URL (e.g. Home,Condo) stay on the query-string form.
//
// Also (2026-12-27, from Ryan's Search Console "Not found" export):
//   www.brevardcoastalhomes.com served a full second copy of the site; it now
//   301s to the same address without www.
//   Pages from the old static site (index.html, listings.html?city=…) 301 to
//   today's version. Old property.html listings are long gone, so they stay 404.
const SITE = 'https://brevardcoastalhomes.com';
const WWW_HOST = 'www.brevardcoastalhomes.com';

const OLD_PAGES = {
  '/index.html': '/',
  '/contact.html': '/contact',
  '/sell.html': '/looking-to-sell',
  '/listings.html': '/search',
};

const OLD_CITIES = new Set([
  'cocoa-beach', 'indialantic', 'indian-harbour-beach', 'melbourne', 'melbourne-beach',
  'merritt-island', 'rockledge', 'satellite-beach', 'viera', 'viera-west',
]);
const OLD_NEIGHBORHOODS = {
  adelaide: 'adelaide',
  aquarina: 'aquarina',
  aripeka: 'aripeka',
  'harbor-island-beach-club': 'harbor-island-beach-club',
  'lansing-island': 'lansing-island',
  'summer-lakes': 'summer-lakes',
  'tortoise-island': 'tortoise-island',
  'viera-builders-communities': 'viera-builders-communities-viera-west',
};

const slugify = (v) => (v || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');

function oldPagePath(pathname, searchParams) {
  if (pathname === '/listings.html') {
    const city = slugify(searchParams.get('city'));
    if (OLD_CITIES.has(city)) return `/${city}`;
    const hood = slugify(searchParams.get('neighborhood'));
    if (Object.hasOwn(OLD_NEIGHBORHOODS, hood)) return `/neighborhoods/${OLD_NEIGHBORHOODS[hood]}`;
  }
  return OLD_PAGES[pathname] || null;
}

// no-store: a cache in front of the site must never hand the www redirect to
// someone already on the main address.
function permanentRedirect(url) {
  const res = NextResponse.redirect(url, 301);
  res.headers.set('Cache-Control', 'no-store');
  return res;
}

export function middleware(request) {
  const { pathname, search, searchParams } = request.nextUrl;

  const oldPath = oldPagePath(pathname, searchParams);
  if (oldPath) return permanentRedirect(`${SITE}${oldPath}`);

  if (request.headers.get('host') === WWW_HOST) {
    return permanentRedirect(`${SITE}${pathname}${search}`);
  }

  const landMatch = pathname.match(/^\/neighborhoods\/([^/]+)\/land-for-sale\/?$/);
  if (landMatch) {
    const url = request.nextUrl.clone();
    url.pathname = `/neighborhoods/${landMatch[1]}/lots-for-sale`;
    return NextResponse.redirect(url, 301);
  }

  const baseMatch = pathname.match(/^\/neighborhoods\/([^/]+)\/?$/);
  const propertyType = searchParams.get('propertyType');
  if (baseMatch && propertyType) {
    const viewPath = neighborhoodViewPath(baseMatch[1], propertyType);
    if (viewPath) {
      const url = request.nextUrl.clone();
      url.pathname = viewPath;
      url.searchParams.delete('propertyType');
      return NextResponse.redirect(url, 301);
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/neighborhoods/:path*',
    '/index.html',
    '/contact.html',
    '/sell.html',
    '/listings.html',
    { source: '/:path*', has: [{ type: 'host', value: 'www.brevardcoastalhomes.com' }] },
  ],
};
