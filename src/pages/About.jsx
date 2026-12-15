import { Link } from 'react-router';

export default function About() {
  return (
    <article className="container prose-page">
      <Link className="back-link" to="/">
        ← Back to discovering
      </Link>
      <div className="eyebrow">A GUIDE WITH A LITTLE CARE</div>
      <h1>
        Local places.
        <br />
        <em>Clear information.</em>
      </h1>
      <p className="intro">
        CebuCafe is an independent guide to coffee spots around Cebu, made for people looking for a
        good place to spend their time—whether for deep work, late-night study, or slow mornings.
      </p>
      <h2>Verified vs. estimated details</h2>
      <p>
        Each published cafe links to its official business or venue source. Every cafe detail page
        displays clear confidence badges showing whether hours, amenities, and typical menu prices
        were confirmed directly on official pages (<em>verified</em>) or reflect typical local
        branch reports (<em>estimated</em>). Opening status follows Asia/Manila time.
      </p>
      <h2>Editorial photography & menu guides</h2>
      <p>
        Cafe cards feature cohesive illustrative vibe photography tailored to each cafe’s setting
        and atmosphere until business-supplied photos are provided. Menu highlights show typical
        branch prices in Philippine pesos (₱) as a practical planning guide.
      </p>
      <h2>Your privacy & Cafe Passport</h2>
      <p>
        Saved cafes, Visited check-ins, personal ratings, private notes, custom cafe additions, and
        your light/dark theme preference stay strictly in your browser’s local storage. If storage
        is blocked, they remain active for your current session.
      </p>
      <p>
        “Near me” requests location permission only when clicked and keeps coordinates in tab memory
        only. Typography is self-hosted with zero third-party font tracking. Maps load tiles only
        when a map view is displayed.
      </p>
      <Link className="button primary" to="/">
        Find your next cafe
      </Link>
    </article>
  );
}
