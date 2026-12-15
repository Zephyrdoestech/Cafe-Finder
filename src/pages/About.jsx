import { Link } from 'react-router';

export default function About() {
  return (
    <article className="container prose-page">
      <Link className="back-link" to="/">
        ← Back to directory
      </Link>
      <h1>About Cebu Cafes</h1>
      <p className="intro">
        An independent directory of coffee shops, roasteries, and 24-hour coworking spaces around
        Cebu City and Mandaue.
      </p>
      <h2>Sources & verification</h2>
      <p>
        Every listing links to an official business page or venue directory alongside the date it
        was reviewed. Opening status uses Asia/Manila time. Typical menu prices (in Philippine
        pesos) and amenity notes are provided as practical reference and may vary on holidays.
      </p>
      <h2>Maps & photography</h2>
      <p>
        Photography uses openly licensed real-world photographs credited on each cafe page.
        Interactive vector maps are powered by MapLibre GL JS and MapTiler when a free API key is
        provided via <code>VITE_MAPTILER_API_KEY</code> or pasted into the Map view.
      </p>
      <h2>Privacy</h2>
      <p>
        Saved cafes, visited check-ins, ratings, notes, custom cafe entries, and your optional
        MapTiler API key stay in your browser’s local storage. Location access via “Near me” is kept
        in tab memory only.
      </p>
      <Link className="button primary" to="/">
        Browse directory
      </Link>
    </article>
  );
}
