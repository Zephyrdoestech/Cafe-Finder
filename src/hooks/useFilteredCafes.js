import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import { DEFAULTS, readFilters, writeFilters } from '../utils/discovery';

export default function useFilteredCafes() {
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);

  const update = useCallback(
    (patch, replace = false) =>
      setParams((previous) => writeFilters({ ...readFilters(previous), ...patch }), { replace }),
    [setParams],
  );

  const clear = useCallback(
    () =>
      update({
        ...DEFAULTS,
        tags: [],
        favorites: filters.favorites,
        visited: filters.visited,
        view: filters.view,
      }),
    [update, filters.favorites, filters.visited, filters.view],
  );

  const toggleTag = useCallback(
    (tag) =>
      update({
        tags: filters.tags.includes(tag)
          ? filters.tags.filter((t) => t !== tag)
          : [...filters.tags, tag],
      }),
    [update, filters.tags],
  );

  return { filters, update, clear, toggleTag };
}
