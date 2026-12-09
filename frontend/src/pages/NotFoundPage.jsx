import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return <main className="not-found"><span className="eyebrow">404 · PAGE NOT FOUND</span><h1>This page went off the roster.</h1><p>The link may be broken or the page may have moved.</p><Link className="button button-primary" to="/">Back to TeamDesk</Link></main>;
}
