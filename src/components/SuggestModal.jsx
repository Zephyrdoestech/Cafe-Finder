import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Check, Copy, PlusCircle, Flag, X } from 'lucide-react';

export default function SuggestModal({
  initialTab = 'add',
  initialCafe = null,
  onAddCafe,
  onClose,
}) {
  const [tab, setTab] = useState(initialTab);
  const [createdCafe, setCreatedCafe] = useState(null);
  const [formError, setFormError] = useState('');

  const [name, setName] = useState('');
  const [area, setArea] = useState('IT Park');
  const [address, setAddress] = useState('');
  const [vibe, setVibe] = useState('Specialty coffee');
  const [priceRange, setPriceRange] = useState('₱₱');
  const [hoursPreset, setHoursPreset] = useState('regular');
  const [wifiQuality, setWifiQuality] = useState('fast');
  const [noiseLevel, setNoiseLevel] = useState('moderate');
  const [hasOutlets, setHasOutlets] = useState(true);
  const [petFriendly, setPetFriendly] = useState(false);
  const [description, setDescription] = useState('');

  const [reportCafe, setReportCafe] = useState(initialCafe?.name || '');
  const [reportType, setReportType] = useState('Hours changed');
  const [reportDetails, setReportDetails] = useState('');
  const [reportMessage, setReportMessage] = useState('');
  const [reportPayload, setReportPayload] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !area.trim() || !address.trim()) {
      setFormError('Please enter a cafe name, area, and address.');
      return;
    }
    setFormError('');
    const created = onAddCafe({
      name,
      area,
      address,
      vibe,
      priceRange,
      hoursPreset,
      wifiQuality,
      noiseLevel,
      hasOutlets,
      petFriendly,
      description,
    });
    if (created) setCreatedCafe(created);
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    const summary = [
      `CebuCafe Finder — Update Report`,
      `Cafe: ${reportCafe.trim() || 'General guide'}`,
      `Category: ${reportType}`,
      `Details: ${reportDetails.trim() || 'No extra details provided.'}`,
      `Date: ${new Date().toISOString().slice(0, 10)}`,
    ].join('\n');
    setReportPayload(summary);
    try {
      await navigator.clipboard.writeText(summary);
      setReportMessage('Update report copied to clipboard.');
    } catch {
      setReportMessage('Copy the formatted report below.');
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="suggest-modal-title"
      >
        <div className="modal-header">
          <div>
            <div className="eyebrow">COMMUNITY & LOCAL GUIDE</div>
            <h2 id="suggest-modal-title">
              {tab === 'add' ? 'Add a cafe to your guide' : 'Report an update'}
            </h2>
          </div>
          <button type="button" className="icon-button" aria-label="Close dialog" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'add'}
            className={`chip ${tab === 'add' ? 'selected' : ''}`}
            onClick={() => setTab('add')}
          >
            <PlusCircle size={14} />
            Add a local cafe
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'report'}
            className={`chip ${tab === 'report' ? 'selected' : ''}`}
            onClick={() => setTab('report')}
          >
            <Flag size={14} />
            Report an update
          </button>
        </div>

        {tab === 'add' ? (
          createdCafe ? (
            <div className="empty-state" style={{ margin: 0 }}>
              <Check size={34} />
              <h3>{createdCafe.name} added!</h3>
              <p>
                Saved locally in your browser. It now appears in search, filters, and your Saved
                guide.
              </p>
              <div className="detail-actions">
                <Link className="button primary" to={`/cafe/${createdCafe.slug}`} onClick={onClose}>
                  View cafe page
                </Link>
                <button type="button" className="button" onClick={onClose}>
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleAddSubmit} className="form-grid">
              <label className="form-field">
                Cafe name *
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sparrow Yard Coffee"
                />
              </label>
              <label className="form-field">
                Area / Neighborhood *
                <input
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. IT Park, Banilad, Lahug"
                />
              </label>
              <label className="form-field full-span">
                Address *
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, building, or mall location in Cebu"
                />
              </label>
              <label className="form-field">
                Vibe
                <select value={vibe} onChange={(e) => setVibe(e.target.value)}>
                  <option value="Specialty coffee">Specialty coffee</option>
                  <option value="Coworking cafe">Coworking cafe</option>
                  <option value="Cafe & bakery">Cafe & bakery</option>
                  <option value="Brunch cafe">Brunch cafe</option>
                  <option value="Garden & outdoor">Garden & outdoor</option>
                  <option value="Mall cafe">Mall cafe</option>
                  <option value="Late-night cafe">Late-night cafe</option>
                </select>
              </label>
              <label className="form-field">
                Price tier
                <select value={priceRange} onChange={(e) => setPriceRange(e.target.value)}>
                  <option value="₱">₱ · Budget (up to ₱150)</option>
                  <option value="₱₱">₱₱ · Mid-range (₱151–₱250)</option>
                  <option value="₱₱₱">₱₱₱ · Premium (₱250+)</option>
                </select>
              </label>
              <label className="form-field">
                Typical hours
                <select value={hoursPreset} onChange={(e) => setHoursPreset(e.target.value)}>
                  <option value="regular">Daytime (8:00 AM – 8:00 PM)</option>
                  <option value="early">Early bird (7:00 AM – 6:00 PM)</option>
                  <option value="late">Late evening (10:00 AM – 12:00 MN)</option>
                  <option value="24h">Open 24 hours</option>
                </select>
              </label>
              <label className="form-field">
                Wi-Fi
                <select value={wifiQuality} onChange={(e) => setWifiQuality(e.target.value)}>
                  <option value="fast">Fast</option>
                  <option value="available">Available</option>
                  <option value="slow">Slow</option>
                  <option value="none">Not available</option>
                </select>
              </label>
              <label className="form-field">
                Noise level
                <select value={noiseLevel} onChange={(e) => setNoiseLevel(e.target.value)}>
                  <option value="quiet">Quiet</option>
                  <option value="moderate">Moderate</option>
                  <option value="lively">Lively</option>
                </select>
              </label>
              <div className="checkbox-row full-span">
                <label>
                  <input
                    type="checkbox"
                    checked={hasOutlets}
                    onChange={(e) => setHasOutlets(e.target.checked)}
                  />
                  Power outlets available
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={petFriendly}
                    onChange={(e) => setPetFriendly(e.target.checked)}
                  />
                  Pet friendly
                </label>
              </div>
              <label className="form-field full-span">
                Short description
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What makes this Cebu spot worth visiting?"
                />
              </label>
              {formError && <p className="notice full-span">{formError}</p>}
              <div className="detail-actions full-span">
                <button type="submit" className="button primary">
                  <PlusCircle size={16} />
                  Add to my guide
                </button>
                <button type="button" className="button" onClick={onClose}>
                  Cancel
                </button>
              </div>
            </form>
          )
        ) : (
          <form onSubmit={handleReportSubmit} className="form-grid">
            <label className="form-field">
              Cafe name
              <input
                value={reportCafe}
                onChange={(e) => setReportCafe(e.target.value)}
                placeholder="Which cafe needs an update?"
              />
            </label>
            <label className="form-field">
              What changed?
              <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
                <option value="Hours changed">Hours changed</option>
                <option value="Prices updated">Prices updated</option>
                <option value="Amenities / Wi-Fi">Amenities / Wi-Fi</option>
                <option value="Temporarily or permanently closed">
                  Temporarily or permanently closed
                </option>
                <option value="Other">Other</option>
              </select>
            </label>
            <label className="form-field full-span">
              Details
              <textarea
                rows={3}
                required
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Share updated opening hours, menu price changes, or outlet details…"
              />
            </label>
            {reportMessage && (
              <div role="status" className="notice full-span">
                {reportMessage}
              </div>
            )}
            {reportPayload && (
              <label className="form-field full-span">
                Formatted update summary
                <textarea
                  readOnly
                  rows={4}
                  value={reportPayload}
                  onFocus={(e) => e.target.select()}
                />
              </label>
            )}
            <div className="detail-actions full-span">
              <button type="submit" className="button primary">
                <Copy size={16} />
                Copy update report
              </button>
              <button type="button" className="button" onClick={onClose}>
                Close
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
