export const HOME_TITLE = 'CebuCafe Finder — Your local coffee guide';
export const HOME_DESCRIPTION =
  'Discover a cafe for your kind of day in Cebu. Explore curated places, published hours, maps, and saved favorites.';
export function pageMetadata(pathname, cafes) {
  pathname = pathname.replace(/\/+$/, '') || '/';
  if (pathname === '/') return { title: HOME_TITLE, description: HOME_DESCRIPTION };
  if (pathname === '/about')
    return {
      title: 'Our approach — CebuCafe Finder',
      description:
        'How CebuCafe curates cafe information, handles unknown details, and keeps your saved places private.',
    };
  const cafe = cafes.find((c) => pathname === '/cafe/' + c.slug);
  if (cafe) return { title: cafe.name + ' — CebuCafe Finder', description: cafe.description };
  return {
    title: 'Page not found — CebuCafe Finder',
    description: 'This cafe or page is not currently in our curated guide.',
    noindex: true,
  };
}
