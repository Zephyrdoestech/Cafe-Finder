import { useState } from 'react';
import { Coffee } from 'lucide-react';

export default function CafeImage({ photo, name, area, eager = false }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="cafe-image">
      {photo?.src && !failed ? (
        <img
          src={photo.src}
          alt={photo.alt || name}
          width={photo.width || 1200}
          height={photo.height || 750}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : 'auto'}
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="photo-placeholder">
          <Coffee size={42} strokeWidth={1.25} aria-hidden="true" />
          <span className="placeholder-area">{area}</span>
          <span>Photo coming soon</span>
        </div>
      )}
    </div>
  );
}
