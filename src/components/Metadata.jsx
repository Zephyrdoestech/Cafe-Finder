import { useEffect } from 'react';
import { useLocation } from 'react-router';
import cafes from '../data/cafes.json';
import useCustomCafes from '../hooks/useCustomCafes';
import { pageMetadata } from '../utils/metadata';

export default function Metadata() {
  const { pathname, search } = useLocation();
  const { customCafes } = useCustomCafes();

  useEffect(() => {
    const allCafes = [...cafes, ...customCafes];
    const meta = pageMetadata(pathname, allCafes);
    const params = new URLSearchParams(search);
    const saved = params.get('favorites') === 'true';
    const visited = params.get('visited') === 'true';
    const title = saved
      ? 'Saved cafes — CebuCafe Finder'
      : visited
        ? 'Visited cafes — CebuCafe Finder'
        : meta.title;

    document.title = title;

    const set = (attribute, key, content) => {
      let el = document.querySelector(`meta[${attribute}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attribute, key);
        document.head.append(el);
      }
      el.content = content;
    };

    set('name', 'description', meta.description);
    set('property', 'og:title', title);
    set('property', 'og:description', meta.description);

    const rawSite = (import.meta.env.VITE_SITE_URL || '').trim();
    const site = rawSite && !/^https?:\/\//i.test(rawSite) ? `https://${rawSite}` : rawSite;
    set('name', 'robots', meta.noindex || search || !site ? 'noindex,follow' : 'index,follow');

    if (site) {
      try {
        const url = new URL(pathname.replace(/\/+$/, '') || '/', site).href;
        set('property', 'og:url', url);
        let canonical = document.querySelector('link[rel="canonical"]');
        if (!canonical) {
          canonical = document.createElement('link');
          canonical.rel = 'canonical';
          document.head.append(canonical);
        }
        canonical.href = url;
      } catch {
        /* Ignore invalid SITE_URL values rather than crashing rendering. */
      }
    }

    document.querySelector('script[data-cafe-schema]')?.remove();
    const cleanPath = pathname.replace(/\/+$/, '') || '/';
    const cafe = allCafes.find((c) => cleanPath === '/cafe/' + c.slug);
    if (cafe) {
      const schema = {
        '@context': 'https://schema.org',
        '@type': 'CafeOrCoffeeShop',
        name: cafe.name,
        description: cafe.description,
        address: {
          '@type': 'PostalAddress',
          streetAddress: cafe.address,
          addressLocality: 'Cebu City',
          addressCountry: 'PH',
        },
        ...(cafe.priceRange ? { priceRange: cafe.priceRange } : {}),
        ...(cafe.contact?.phone ? { telephone: cafe.contact.phone } : {}),
        ...(cafe.contact?.website ? { sameAs: cafe.contact.website } : {}),
        ...(Number.isFinite(cafe.lat) && Number.isFinite(cafe.lng)
          ? { geo: { '@type': 'GeoCoordinates', latitude: cafe.lat, longitude: cafe.lng } }
          : {}),
      };
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.dataset.cafeSchema = 'true';
      script.textContent = JSON.stringify(schema);
      document.head.append(script);
    }
  }, [pathname, search, customCafes]);

  return null;
}
