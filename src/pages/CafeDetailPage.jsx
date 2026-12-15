import { useParams } from 'react-router';
import cafes from '../data/cafes.json';
import useFavorites from '../hooks/useFavorites';
import usePassport from '../hooks/usePassport';
import useCustomCafes from '../hooks/useCustomCafes';
import CafeDetail from '../components/CafeDetail';
import NotFound from './NotFound';

export default function CafeDetailPage() {
  const { slug } = useParams();
  const { customCafes, removeCustomCafe } = useCustomCafes();
  const allCafes = [...cafes, ...customCafes];
  const cafe = allCafes.find((c) => c.slug === slug);
  const { isFavorite, toggleFavorite } = useFavorites();
  const passport = usePassport();

  if (!cafe) return <NotFound />;

  return (
    <CafeDetail
      key={cafe.id}
      cafe={cafe}
      allCafes={allCafes}
      isFavorite={isFavorite}
      onToggleFavorite={toggleFavorite}
      passport={passport}
      onToggleVisited={passport.toggleVisited}
      onSetRating={passport.setRating}
      onSetNote={passport.setNote}
      onRemoveCustom={removeCustomCafe}
    />
  );
}
