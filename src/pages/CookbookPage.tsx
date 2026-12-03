import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Compass, FolderPlus, Plus, Sparkles, Trash2 } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { RecipeCard } from '../components/recipe/RecipeCard';
import { useFlavora } from '../context/flavora-context';
import { RECIPES } from '../data';
import './CookbookPage.css';

export function CookbookPage() {
  const {
    favoriteIds,
    collections,
    createCollection,
    deleteCollection,
    toggleRecipeInCollection,
  } = useFlavora();

  const [activeCollectionId, setActiveCollectionId] = useState<string>('all');
  const [newCollectionName, setNewCollectionName] = useState('');
  const [collectionError, setCollectionError] = useState('');

  const favoriteRecipes = useMemo(
    () => RECIPES.filter((recipe) => favoriteIds.includes(recipe.id)),
    [favoriteIds]
  );

  const activeCollection = collections.find((c) => c.id === activeCollectionId);

  const displayedRecipes = useMemo(() => {
    if (activeCollectionId === 'all') return favoriteRecipes;
    if (!activeCollection) return favoriteRecipes;
    return RECIPES.filter((recipe) => activeCollection.recipeIds.includes(recipe.id));
  }, [activeCollectionId, activeCollection, favoriteRecipes]);

  const handleCreateCollection = (event: FormEvent) => {
    event.preventDefault();
    const res = createCollection(newCollectionName);
    if (!res.ok) {
      setCollectionError(res.error ?? 'Could not create collection.');
      return;
    }
    setNewCollectionName('');
    setCollectionError('');
  };

  return (
    <div className="cookbook-page container animate-fade-in">
      <header className="cookbook-header">
        <div>
          <span className="eyebrow">
            <Bookmark size={15} aria-hidden="true" />
            Personal Kitchen Archive
          </span>
          <h1 className="cookbook-header__title">My Cookbook</h1>
          <p className="section-subtitle">
            Your saved favorites and custom recipe collections, stored safely in your browser so
            they are always ready when you return.
          </p>
        </div>

        <div className="cookbook-stats editorial-card">
          <div>
            <strong className="cookbook-stats__num">{favoriteRecipes.length}</strong>
            <span className="cookbook-stats__label">Saved Recipes</span>
          </div>
          <div className="cookbook-stats__divider" aria-hidden="true" />
          <div>
            <strong className="cookbook-stats__num">{collections.length}</strong>
            <span className="cookbook-stats__label">Collections</span>
          </div>
        </div>
      </header>

      {/* Named Collections Manager */}
      <section className="cookbook-collections editorial-card" aria-label="Recipe collections">
        <div className="cookbook-collections__top">
          <div className="cookbook-tabs" role="tablist" aria-label="Filter by collection">
            <button
              type="button"
              role="tab"
              aria-selected={activeCollectionId === 'all'}
              onClick={() => setActiveCollectionId('all')}
              className={`filter-pill ${activeCollectionId === 'all' ? 'filter-pill--active' : ''}`}
            >
              All Favourites ({favoriteRecipes.length})
            </button>

            {collections.map((col) => {
              const active = activeCollectionId === col.id;
              return (
                <div key={col.id} className="collection-tab-wrap">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCollectionId(col.id)}
                    className={`filter-pill ${active ? 'filter-pill--active' : ''}`}
                  >
                    {col.name} ({col.recipeIds.length})
                  </button>
                  {col.id !== 'col-weeknight' && col.id !== 'col-weekend' && (
                    <button
                      type="button"
                      className="collection-delete-btn"
                      onClick={() => {
                        if (activeCollectionId === col.id) {
                          setActiveCollectionId('all');
                        }
                        deleteCollection(col.id);
                      }}
                      aria-label={`Delete collection ${col.name}`}
                      title={`Delete ${col.name}`}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <form className="cookbook-new-form" onSubmit={handleCreateCollection} noValidate>
            <label htmlFor="new-collection-input" className="sr-only">
              New collection name
            </label>
            <input
              id="new-collection-input"
              type="text"
              value={newCollectionName}
              onChange={(event) => {
                setNewCollectionName(event.target.value);
                if (collectionError) setCollectionError('');
              }}
              placeholder="New collection (e.g. Sunday Brunch)..."
              className="input-field"
              aria-invalid={Boolean(collectionError)}
            />
            <button type="submit" className="btn btn-secondary btn-sm">
              <FolderPlus size={15} aria-hidden="true" />
              Create
            </button>
          </form>
        </div>

        {collectionError && (
          <p className="cookbook-error" role="alert">
            {collectionError}
          </p>
        )}
      </section>

      {/* Saved Recipes Grid or Empty State */}
      {displayedRecipes.length > 0 ? (
        <section className="cookbook-grid" aria-label="Saved recipes">
          <div className="recipe-grid">
            {displayedRecipes.map((recipe) => (
              <div key={recipe.id} className="cookbook-card-wrap">
                <RecipeCard recipe={recipe} />
                {collections.length > 0 && (
                  <div className="cookbook-card-collections">
                    <span className="cookbook-card-collections__label">Collections:</span>
                    <div className="cookbook-card-collections__pills">
                      {collections.map((col) => {
                        const inCol = col.recipeIds.includes(recipe.id);
                        return (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => toggleRecipeInCollection(col.id, recipe.id)}
                            aria-pressed={inCol}
                            className={`mini-col-btn ${inCol ? 'mini-col-btn--active' : ''}`}
                          >
                            {!inCol && <Plus size={11} aria-hidden="true" />}
                            <span>{col.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ) : activeCollectionId !== 'all' && activeCollection ? (
        <EmptyState
          icon={FolderPlus}
          title={`"${activeCollection.name}" is empty`}
          description="Use the collection tags beneath any saved recipe in All Favourites to organize recipes into this collection."
          action={
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setActiveCollectionId('all')}
            >
              View All Favourites
            </button>
          }
        />
      ) : (
        <EmptyState
          icon={Bookmark}
          title="Your cookbook is waiting for its first recipe"
          description="Tap the heart icon on any recipe card across FLAVORA to save your favorite dishes here for instant access."
          action={
            <>
              <Link to="/discover" className="btn btn-primary">
                <Compass size={16} aria-hidden="true" />
                Discover Recipes
              </Link>
              <Link to="/ingredients" className="btn btn-outline">
                <Sparkles size={16} aria-hidden="true" />
                Try Ingredient Matcher
              </Link>
            </>
          }
        />
      )}
    </div>
  );
}
