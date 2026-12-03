import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  ChefHat,
  Clock3,
  Coffee,
  Cookie,
  HeartHandshake,
  Salad,
  Search,
  Sparkles,
  Sun,
  Utensils,
} from 'lucide-react';
import { RecipeImage } from '../components/common/RecipeImage';
import { RecipeCard } from '../components/recipe/RecipeCard';
import { HERO_FOOD_IMAGE, RECIPES } from '../data';
import { useFlavora } from '../context/flavora-context';
import './HomePage.css';

const POPULAR_CATEGORIES = [
  {
    name: 'Breakfast',
    subtitle: 'Bright starts & warm skillets',
    icon: Coffee,
    to: '/discover?category=Breakfast',
    count: RECIPES.filter((r) => r.category === 'Breakfast').length,
  },
  {
    name: 'Lunch',
    subtitle: 'Balanced bowls & spiced dals',
    icon: Sun,
    to: '/discover?category=Lunch',
    count: RECIPES.filter((r) => r.category === 'Lunch').length,
  },
  {
    name: 'Dinner',
    subtitle: 'Hearty curries, pasta & roasts',
    icon: Utensils,
    to: '/discover?category=Dinner',
    count: RECIPES.filter((r) => r.category === 'Dinner').length,
  },
  {
    name: 'Snacks',
    subtitle: 'Crisp tea-time bites & dips',
    icon: Cookie,
    to: '/discover?category=Snacks',
    count: RECIPES.filter((r) => r.category === 'Snacks').length,
  },
  {
    name: 'Desserts',
    subtitle: 'Warm crumbles & dark chocolate',
    icon: HeartHandshake,
    to: '/discover?category=Desserts',
    count: RECIPES.filter((r) => r.category === 'Desserts').length,
  },
  {
    name: 'Healthy',
    subtitle: 'Vibrant greens & whole grains',
    icon: Salad,
    to: '/discover?diet=Healthy',
    count: RECIPES.filter((r) => r.dietaryTags.includes('Healthy')).length,
  },
];

const PANTRY_PREVIEW_CHIPS = ['Eggs', 'Tomato', 'Onion', 'Rice', 'Spinach', 'Chicken', 'Coconut Milk'];

const WEEKLY_INSPIRATION = [
  { day: 'Monday', slot: 'Dinner', recipe: RECIPES.find((r) => r.slug === 'spiced-dal-tadka') ?? RECIPES[0] },
  { day: 'Wednesday', slot: 'Lunch', recipe: RECIPES.find((r) => r.slug === 'chicken-quinoa-greek-bowl') ?? RECIPES[1] },
  { day: 'Friday', slot: 'Dinner', recipe: RECIPES.find((r) => r.slug === 'kerala-fish-moilee') ?? RECIPES[2] },
];

export function HomePage() {
  const [heroQuery, setHeroQuery] = useState('');
  const [selectedPreviewChips, setSelectedPreviewChips] = useState<string[]>([
    'Eggs',
    'Tomato',
    'Onion',
  ]);
  const navigate = useNavigate();
  const { mealPlan } = useFlavora();

  const trendingRecipes = RECIPES.filter((r) => r.trending).slice(0, 6);
  const quickRecipes = RECIPES.filter((r) => r.totalTimeMinutes <= 20).slice(0, 3);

  const plannedCount = Object.values(mealPlan).reduce(
    (sum, daySlots) => sum + Object.keys(daySlots).length,
    0
  );

  const handleHeroSearch = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = heroQuery.trim();
    if (trimmed) {
      navigate(`/discover?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/discover');
    }
  };

  const togglePreviewChip = (chip: string) => {
    setSelectedPreviewChips((prev) =>
      prev.includes(chip) ? prev.filter((item) => item !== chip) : [...prev, chip]
    );
  };

  const openMatcherWithSelected = () => {
    const query = selectedPreviewChips.join(',');
    navigate(query ? `/ingredients?items=${encodeURIComponent(query)}` : '/ingredients');
  };

  return (
    <div className="home-page animate-fade-in">
      {/* A. Editorial Hero Section */}
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__content animate-fade-up">
            <span className="eyebrow">
              <ChefHat size={15} aria-hidden="true" />
              FLAVORA Culinary Journal
            </span>

            <h1 className="hero__title">Good food starts with what you have.</h1>

            <p className="hero__description">
              Discover thoughtful recipes tailored to the ingredients already in your kitchen, your
              schedule, and the cuisines you crave—from coastal Kerala curries to 15-minute weeknight
              pastas.
            </p>

            <form className="hero__search" onSubmit={handleHeroSearch} role="search">
              <Search size={19} className="hero__search-icon" aria-hidden="true" />
              <input
                type="search"
                value={heroQuery}
                onChange={(event) => setHeroQuery(event.target.value)}
                placeholder="Search a dish or ingredient (e.g. Fish Moilee, Eggs, Spinach)..."
                aria-label="Search recipes or ingredients"
                className="hero__search-input"
              />
              <button type="submit" className="btn btn-primary hero__search-btn">
                Search
              </button>
            </form>

            <div className="hero__cta-row">
              <Link to="/discover" className="btn btn-secondary">
                Discover Recipes
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/ingredients" className="btn btn-outline">
                <Sparkles size={16} aria-hidden="true" />
                Find Recipes From My Ingredients
              </Link>
            </div>

            <div className="hero__stats">
              <div>
                <strong className="hero__stat-num">{RECIPES.length}+</strong>
                <span className="hero__stat-label">Curated Recipes</span>
              </div>
              <div className="hero__stat-divider" aria-hidden="true" />
              <div>
                <strong className="hero__stat-num">7</strong>
                <span className="hero__stat-label">Global Cuisines</span>
              </div>
              <div className="hero__stat-divider" aria-hidden="true" />
              <div>
                <strong className="hero__stat-num">10 min</strong>
                <span className="hero__stat-label">Quickest Meals</span>
              </div>
            </div>
          </div>

          <div className="hero__media-wrap animate-scale-in">
            <div className="hero__photo-frame">
              <RecipeImage
                src={HERO_FOOD_IMAGE}
                alt="Baked salmon with fennel, roasted tomatoes and fresh herbs"
                cuisine="Seasonal Kitchen"
                priority
              />
            </div>

            <Link to="/recipes/kerala-fish-moilee" className="hero__floating-card editorial-card">
              <span className="pill pill-sage">Editor’s Pick</span>
              <strong className="hero__floating-title">Kerala Fish Moilee</strong>
              <span className="hero__floating-meta">
                <Clock3 size={13} aria-hidden="true" /> 30 min • Coconut &amp; Curry Leaf
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* B. Popular Categories */}
      <section className="home-section container">
        <div className="home-section__header">
          <div>
            <span className="eyebrow">Browse By Mood</span>
            <h2 className="section-title">Popular Categories</h2>
          </div>
          <Link to="/discover" className="home-section__link">
            View all recipes <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="categories-grid">
          {POPULAR_CATEGORIES.map((category) => {
            const Icon = category.icon;
            return (
              <Link key={category.name} to={category.to} className="category-tile editorial-card">
                <span className="category-tile__icon" aria-hidden="true">
                  <Icon size={22} />
                </span>
                <div className="category-tile__info">
                  <h3 className="category-tile__name">{category.name}</h3>
                  <p className="category-tile__sub">{category.subtitle}</p>
                </div>
                <span className="category-tile__count">{category.count} recipes</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* C. Trending Recipes */}
      <section className="home-section container">
        <div className="home-section__header">
          <div>
            <span className="eyebrow">Cooked Most This Week</span>
            <h2 className="section-title">Trending Recipes</h2>
          </div>
          <Link to="/discover" className="home-section__link">
            Explore full catalog <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="recipe-grid">
          {trendingRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      </section>

      {/* D. Ingredient Matcher Promotional Section */}
      <section className="home-section container">
        <div className="matcher-banner">
          <div className="matcher-banner__content">
            <span className="matcher-banner__eyebrow">
              <Sparkles size={14} aria-hidden="true" />
              Signature Feature
            </span>
            <h2 className="matcher-banner__title">
              Turn what’s in your fridge into tonight’s dinner.
            </h2>
            <p className="matcher-banner__text">
              Tap a few ingredients you already have below, or build your full pantry list to see
              exact match percentages and which missing items you’d need.
            </p>

            <div className="matcher-banner__chips" role="group" aria-label="Sample pantry ingredients">
              {PANTRY_PREVIEW_CHIPS.map((chip) => {
                const active = selectedPreviewChips.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => togglePreviewChip(chip)}
                    aria-pressed={active}
                    className={`matcher-chip ${active ? 'matcher-chip--active' : ''}`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>

            <div className="matcher-banner__actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={openMatcherWithSelected}
              >
                Match {selectedPreviewChips.length > 0 ? `(${selectedPreviewChips.length} Selected)` : 'Ingredients'}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <Link to="/ingredients" className="matcher-banner__secondary-link">
                Open full Ingredient Matcher
              </Link>
            </div>
          </div>

          <div className="matcher-banner__preview">
            <div className="matcher-preview-card">
              <div className="matcher-preview-card__top">
                <span className="pill pill-sage">Real-time Matching</span>
                <strong>Up to 100% pantry fit</strong>
              </div>
              <p className="matcher-preview-card__desc">
                Recipes are ranked dynamically by ingredient overlap—highlighting what you already
                have and clearly listing anything missing.
              </p>
              <ul className="matcher-preview-card__bars" aria-hidden="true">
                <li>
                  <span>Kerala Egg Roast</span>
                  <span className="matcher-bar">
                    <span className="matcher-bar__fill" style={{ width: '92%' }} />
                  </span>
                  <span>92%</span>
                </li>
                <li>
                  <span>Skillet Shakshuka</span>
                  <span className="matcher-bar">
                    <span className="matcher-bar__fill" style={{ width: '85%' }} />
                  </span>
                  <span>85%</span>
                </li>
                <li>
                  <span>Bombay Bread Omelette</span>
                  <span className="matcher-bar">
                    <span className="matcher-bar__fill" style={{ width: '80%' }} />
                  </span>
                  <span>80%</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* E. Quick & Easy Recipes */}
      <section className="home-section container">
        <div className="home-section__header">
          <div>
            <span className="eyebrow">20 Minutes Or Less</span>
            <h2 className="section-title">Quick &amp; Easy Meals</h2>
          </div>
          <Link to="/quick-cook" className="home-section__link">
            See all Quick Cook <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="recipe-grid">
          {quickRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      </section>

      {/* F. Weekly Meal Inspiration */}
      <section className="home-section container home-section--last">
        <div className="weekly-banner editorial-card">
          <div className="weekly-banner__intro">
            <span className="eyebrow">
              <CalendarDays size={15} aria-hidden="true" />
              Weekly Meal Rhythm
            </span>
            <h2 className="section-title">Plan a calm, delicious week ahead.</h2>
            <p className="weekly-banner__desc">
              Map out breakfasts, lunches, and dinners from Monday through Sunday—saved
              automatically in your browser.
              {plannedCount > 0 && (
                <strong className="weekly-banner__saved-note">
                  {' '}
                  You currently have {plannedCount} meal{plannedCount === 1 ? '' : 's'} scheduled
                  this week.
                </strong>
              )}
            </p>
            <div className="weekly-banner__actions">
              <Link to="/meal-planner" className="btn btn-secondary">
                Open Weekly Meal Planner
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/cookbook" className="btn btn-outline">
                View My Cookbook
              </Link>
            </div>
          </div>

          <div className="weekly-banner__slots">
            {WEEKLY_INSPIRATION.map((item) => (
              <Link
                key={item.day}
                to={`/recipes/${item.recipe.slug}`}
                className="weekly-slot-preview"
              >
                <div className="weekly-slot-preview__thumb">
                  <RecipeImage
                    src={item.recipe.image}
                    alt={item.recipe.imageAlt}
                    cuisine={item.recipe.cuisine}
                  />
                </div>
                <div className="weekly-slot-preview__text">
                  <span className="weekly-slot-preview__day">
                    {item.day} • {item.slot}
                  </span>
                  <strong className="weekly-slot-preview__title">{item.recipe.name}</strong>
                  <span className="weekly-slot-preview__meta">
                    {item.recipe.cuisine} • {item.recipe.totalTimeMinutes} min
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
