// Real "last changed" dates for the sitemap (2026-12-28). Google only trusts
// <lastmod> when it matches real changes, and the sitemap used to stamp every
// page with today's date. Set a page's date here only when its written
// content really changes (not for typos or design). Pages not listed, and not
// covered by hasDailyListings, are sent without a date.
export const PAGE_UPDATED = {
  '/melbourne/area-guide': '2026-12-28',
  '/cocoa-beach/area-guide': '2026-12-28',
  '/melbourne-beach/area-guide': '2026-12-28',
  '/satellite-beach/area-guide': '2026-12-28',
  '/indialantic/area-guide': '2026-12-28',
  '/indian-harbour-beach/area-guide': '2026-12-28',
  '/merritt-island/area-guide': '2026-12-28',
  '/rockledge/area-guide': '2026-12-28',
  '/viera/area-guide': '2026-12-28',
  '/viera-west/area-guide': '2026-12-28',
  '/neighborhoods/strom-park': '2026-12-28',
  '/neighborhoods/arrivas-village': '2026-12-28',
  '/brevard-schools-by-town': '2026-12-28',
  '/cost-of-living-brevard': '2026-12-28',
  '/florida-condo-laws': '2026-12-28',
};

// The home page, town listing pages and open house pages change with the MLS
// every day, so today's date is true for them.
export function hasDailyListings(path) {
  return path === '' || /^\/[a-z-]+(\/(homes|condos|land)-for-sale|\/open-houses)?$/.test(path);
}
