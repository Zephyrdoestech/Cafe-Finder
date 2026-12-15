import { useState } from 'react';
import { Coffee } from 'lucide-react';

export default function CafeImage({
  photo,
  name,
  area,
  eager = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 380px',
}) {
  const [failed, setFailed] = useState(false);

  const srcSet =
    photo?.src && /^\/photos\/[a-z0-9-]+\.webp$/.test(photo.src)
      ? `${photo.src.replace(/\.webp$/, '-600.webp')} 600w, ${photo.src} 1200w`
      : undefined;

  return (
    <div className="cafe-image">
      {photo?.src && !failed ? (
        <img
          src={photo.src}
          srcSet={srcSet}
          sizes={srcSet ? sizes : undefined}
          alt={photo.alt || name}
          width={photo.width || 1200}
          height={photo.height || 800}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : 'auto'}
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="photo-placeholder">
          <Coffee size={36} strokeWidth={1.25} aria-hidden="true" />
          <span>{area}</span>
        </div>
      )}
    </div>
  );
}
