export function TopProgressBar() {
  return <div className="top-progress" role="progressbar" aria-label="Loading page" />;
}

export function DetailSkeleton() {
  return (
    <div className="container detail-page" role="status" aria-label="Loading cafe details">
      <TopProgressBar />
      <div
        className="skeleton skeleton-line"
        style={{ width: '130px', height: '16px', marginBottom: '20px' }}
      />
      <div
        className="skeleton skeleton-line"
        style={{ width: '58%', height: '38px', marginBottom: '12px' }}
      />
      <div
        className="skeleton skeleton-line"
        style={{ width: '40%', height: '16px', marginBottom: '22px' }}
      />
      <div className="detail-layout">
        <div className="detail-main">
          <div className="skeleton skeleton-photo" />
          <div
            className="skeleton skeleton-line"
            style={{ width: '100%', height: '18px', marginTop: '24px' }}
          />
          <div
            className="skeleton skeleton-line"
            style={{ width: '85%', height: '18px', marginTop: '10px' }}
          />
          <div className="skeleton skeleton-block" style={{ height: '140px', marginTop: '24px' }} />
        </div>
        <aside className="detail-sidebar">
          <div className="skeleton skeleton-block" style={{ height: '210px' }} />
          <div className="skeleton skeleton-block" style={{ height: '240px' }} />
        </aside>
      </div>
    </div>
  );
}

export function MapSkeleton({ compact = false }) {
  return (
    <div
      className={`map-shell ${compact ? 'compact-map' : ''}`}
      role="status"
      aria-label="Loading map"
    >
      <TopProgressBar />
      <div className="map-canvas">
        <div className="map-loading-overlay">Loading map…</div>
      </div>
      {!compact && (
        <div className="map-results">
          <div className="map-results-heading">
            <div className="skeleton skeleton-line" style={{ width: '120px', height: '14px' }} />
          </div>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="map-result" style={{ padding: '14px' }}>
              <div style={{ width: '100%' }}>
                <div
                  className="skeleton skeleton-line"
                  style={{ width: '45%', height: '11px', marginBottom: '8px' }}
                />
                <div className="skeleton skeleton-line" style={{ width: '75%', height: '15px' }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
