import { Link } from 'react-router-dom';
import { Heart, Leaf, UtensilsCrossed } from 'lucide-react';
import './Footer.css';

const EXPLORE_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Discover Recipes', to: '/discover' },
  { label: 'Ingredient Matcher', to: '/ingredients' },
  { label: 'Quick Cook', to: '/quick-cook' },
];

const KITCHEN_LINKS = [
  { label: 'My Cookbook', to: '/cookbook' },
  { label: 'Weekly Meal Planner', to: '/meal-planner' },
  { label: 'Healthy Recipes', to: '/discover?diet=Healthy' },
  { label: '30-Min Meals', to: '/quick-cook' },
];

const CUISINE_LINKS = [
  { label: 'Indian', to: '/discover?cuisine=Indian' },
  { label: 'Kerala', to: '/discover?cuisine=Kerala' },
  { label: 'Italian', to: '/discover?cuisine=Italian' },
  { label: 'Asian', to: '/discover?cuisine=Asian' },
  { label: 'Mediterranean', to: '/discover?cuisine=Mediterranean' },
];

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__grid">
          <div className="footer__brand-col">
            <Link to="/" className="footer__brand" aria-label="FLAVORA Home">
              <span className="footer__logo-mark" aria-hidden="true">
                <UtensilsCrossed size={18} strokeWidth={2.2} />
              </span>
              <span className="footer__brand-text">
                <span className="footer__wordmark">FLAVORA</span>
                <span className="footer__tagline">Discover. Cook. Enjoy.</span>
              </span>
            </Link>
            <p className="footer__summary">
              A smart, modern food editorial platform built to help you cook inspired meals from
              ingredients already waiting in your kitchen.
            </p>
            <div className="footer__badge">
              <Leaf size={14} aria-hidden="true" />
              <span>Favourites &amp; meal plans stay saved privately in your browser</span>
            </div>
          </div>

          <div className="footer__col">
            <h2 className="footer__heading">Explore</h2>
            <ul className="footer__links">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="footer__link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__col">
            <h2 className="footer__heading">Your Kitchen</h2>
            <ul className="footer__links">
              {KITCHEN_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="footer__link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__col">
            <h2 className="footer__heading">Cuisines</h2>
            <ul className="footer__links">
              {CUISINE_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="footer__link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p className="footer__copyright">
            © {CURRENT_YEAR} FLAVORA — Discover. Cook. Enjoy.
          </p>
          <p className="footer__note">
            Crafted with <Heart size={13} className="footer__heart" aria-hidden="true" /> for
            mindful kitchens &amp; zero-waste pantries.
          </p>
        </div>
      </div>
    </footer>
  );
}
