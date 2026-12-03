import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  CalendarDays,
  Clock3,
  Compass,
  Menu,
  Search,
  Sparkles,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useFlavora } from '../../context/flavora-context';
import './Navbar.css';

interface NavItem {
  label: string;
  to: string;
  end?: boolean;
}

const PRIMARY_NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/', end: true },
  { label: 'Discover', to: '/discover' },
  { label: 'Ingredient Matcher', to: '/ingredients' },
  { label: 'Quick Cook', to: '/quick-cook' },
  { label: 'Meal Planner', to: '/meal-planner' },
];

export function Navbar() {
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [navQuery, setNavQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { favoriteIds } = useFlavora();

  const mobileOpen = openForPath === pathname;

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen && !searchOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenForPath(null);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, searchOpen]);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const handleToggleSearch = () => {
    setOpenForPath(null);
    setSearchOpen((prev) => !prev);
  };

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = navQuery.trim();
    setSearchOpen(false);
    setOpenForPath(null);
    if (trimmed) {
      navigate(`/discover?q=${encodeURIComponent(trimmed)}`);
      setNavQuery('');
    } else {
      navigate('/discover');
    }
  };

  const toggleMobileMenu = () => {
    setSearchOpen(false);
    setOpenForPath((prev) => (prev === pathname ? null : pathname));
  };

  return (
    <header className={`navbar ${isScrolled ? 'navbar--scrolled' : ''}`}>
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand" aria-label="FLAVORA — Discover. Cook. Enjoy.">
          <span className="navbar__logo-mark" aria-hidden="true">
            <UtensilsCrossed size={18} strokeWidth={2.2} />
          </span>
          <span className="navbar__brand-text">
            <span className="navbar__wordmark">FLAVORA</span>
            <span className="navbar__tagline">Discover. Cook. Enjoy.</span>
          </span>
        </Link>

        <nav className="navbar__nav" aria-label="Primary navigation">
          <ul className="navbar__list">
            {PRIMARY_NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `navbar__link ${isActive ? 'navbar__link--active' : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="navbar__actions">
          <button
            type="button"
            className={`navbar__icon-btn ${searchOpen ? 'navbar__icon-btn--active' : ''}`}
            onClick={handleToggleSearch}
            aria-expanded={searchOpen}
            aria-controls="navbar-search-bar"
            aria-label={searchOpen ? 'Close recipe search' : 'Search recipes'}
            title="Search recipes"
          >
            {searchOpen ? <X size={18} aria-hidden="true" /> : <Search size={18} aria-hidden="true" />}
          </button>

          <NavLink
            to="/cookbook"
            className={({ isActive }) =>
              `navbar__cookbook-btn ${isActive ? 'navbar__cookbook-btn--active' : ''}`
            }
          >
            <Bookmark size={16} aria-hidden="true" />
            <span>My Cookbook</span>
            {favoriteIds.length > 0 && (
              <span className="navbar__badge" aria-label={`${favoriteIds.length} saved recipes`}>
                {favoriteIds.length}
              </span>
            )}
          </NavLink>

          <button
            type="button"
            className="navbar__mobile-toggle"
            onClick={toggleMobileMenu}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Expandable Quick Search Bar */}
      {searchOpen && (
        <div id="navbar-search-bar" className="navbar__search-bar">
          <form className="container navbar__search-form" onSubmit={handleSearchSubmit}>
            <Search size={18} className="navbar__search-icon" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="search"
              value={navQuery}
              onChange={(event) => setNavQuery(event.target.value)}
              placeholder="Search recipes by dish or ingredient (e.g. Appam, Pasta, Spinach)..."
              className="navbar__search-input"
              aria-label="Search recipes or ingredients"
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      <div
        id="mobile-navigation-drawer"
        className={`navbar__drawer ${mobileOpen ? 'navbar__drawer--open' : ''}`}
        hidden={!mobileOpen}
      >
        <nav className="container navbar__drawer-inner" aria-label="Mobile navigation">
          <form className="navbar__mobile-search" onSubmit={handleSearchSubmit}>
            <Search size={16} className="navbar__search-icon" aria-hidden="true" />
            <input
              type="search"
              value={navQuery}
              onChange={(event) => setNavQuery(event.target.value)}
              placeholder="Search recipes or ingredients..."
              className="navbar__search-input"
              aria-label="Search recipes on mobile"
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Go
            </button>
          </form>

          <ul className="navbar__drawer-list">
            <li>
              <NavLink to="/" end className="navbar__drawer-link">
                <UtensilsCrossed size={18} aria-hidden="true" />
                <span>Home</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/discover" className="navbar__drawer-link">
                <Compass size={18} aria-hidden="true" />
                <span>Discover</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/ingredients" className="navbar__drawer-link">
                <Sparkles size={18} aria-hidden="true" />
                <span>Ingredient Matcher</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/quick-cook" className="navbar__drawer-link">
                <Clock3 size={18} aria-hidden="true" />
                <span>Quick Cook</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/cookbook" className="navbar__drawer-link">
                <Bookmark size={18} aria-hidden="true" />
                <span>My Cookbook</span>
                {favoriteIds.length > 0 && (
                  <span className="navbar__badge">{favoriteIds.length}</span>
                )}
              </NavLink>
            </li>
            <li>
              <NavLink to="/meal-planner" className="navbar__drawer-link">
                <CalendarDays size={18} aria-hidden="true" />
                <span>Meal Planner</span>
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
