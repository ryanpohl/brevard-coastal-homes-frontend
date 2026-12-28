// Backup copy of the listings API's neighborhood rows (2026-12-28). The host's
// traffic protection sometimes answers the site's own lookups with a 403, and
// Summer Lakes, Tortoise Island, Aquarina and Lansing Island showed "page not
// found" because of it. api.getNeighborhood falls back to these. The same rows
// as GET /api/neighborhoods; update both together.
export const NEIGHBORHOOD_BASICS = {
  'adelaide': { id: 1, slug: 'adelaide', name: 'Adelaide', latitude: null, longitude: null, city: { id: 10, slug: 'viera-west', name: 'Viera West' } },
  'aripeka': { id: 2, slug: 'aripeka', name: 'Aripeka', latitude: null, longitude: null, city: { id: 8, slug: 'viera', name: 'Viera East' } },
  'summer-lakes': { id: 3, slug: 'summer-lakes', name: 'Summer Lakes', latitude: null, longitude: null, city: { id: 10, slug: 'viera-west', name: 'Viera West' } },
  'aquarina': { id: 4, slug: 'aquarina', name: 'Aquarina', latitude: null, longitude: null, city: { id: 5, slug: 'melbourne-beach', name: 'Melbourne Beach' } },
  'lansing-island': { id: 5, slug: 'lansing-island', name: 'Lansing Island', latitude: null, longitude: null, city: { id: 3, slug: 'indian-harbour-beach', name: 'Indian Harbour Beach' } },
  'tortoise-island': { id: 6, slug: 'tortoise-island', name: 'Tortoise Island', latitude: null, longitude: null, city: { id: 5, slug: 'melbourne-beach', name: 'Melbourne Beach' } },
  'harbor-island-beach-club': { id: 7, slug: 'harbor-island-beach-club', name: 'Harbor Island Beach Club', latitude: null, longitude: null, city: { id: 3, slug: 'indian-harbour-beach', name: 'Indian Harbour Beach' } },
  'viera-builders-communities-viera-west': { id: 8, slug: 'viera-builders-communities-viera-west', name: 'Viera Builders Communities Viera West', latitude: null, longitude: null, city: { id: 10, slug: 'viera-west', name: 'Viera West' } },
  'suntree': { id: 9, slug: 'suntree', name: 'Suntree', latitude: null, longitude: null, city: { id: 4, slug: 'melbourne', name: 'Melbourne' } },
  'south-merritt-island': { id: 10, slug: 'south-merritt-island', name: 'South Merritt Island', latitude: null, longitude: null, city: { id: 9, slug: 'merritt-island', name: 'Merritt Island' } },
};
