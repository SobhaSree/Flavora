import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export function NotFoundPage() {
  return (
    <section
      className="container animate-fade-up"
      style={{
        paddingBlock: 'clamp(4rem, 10vw, 7rem)',
        display: 'grid',
        placeItems: 'center',
        textAlign: 'center',
      }}
    >
      <div
        className="editorial-card"
        style={{
          padding: 'clamp(2rem, 5vw, 3.25rem)',
          maxWidth: '520px',
          display: 'grid',
          gap: 'var(--space-4)',
        }}
      >
        <span className="eyebrow" style={{ justifyContent: 'center' }}>
          404 — Page Not Found
        </span>
        <h1 style={{ fontSize: 'var(--text-3xl)' }}>This recipe page isn’t on the menu</h1>
        <p style={{ color: 'var(--color-ink-secondary)' }}>
          The route you’re looking for may have moved or doesn’t exist. Head back to explore fresh
          ideas.
        </p>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 'var(--space-3)',
            flexWrap: 'wrap',
            marginTop: 'var(--space-2)',
          }}
        >
          <Link to="/" className="btn btn-primary">
            Return Home
          </Link>
          <Link to="/discover" className="btn btn-outline">
            <Compass size={16} aria-hidden="true" />
            Discover Recipes
          </Link>
        </div>
      </div>
    </section>
  );
}
