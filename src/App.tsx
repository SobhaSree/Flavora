import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ScrollToTop } from './components/common/ScrollToTop';
import { Layout } from './components/layout/Layout';
import { FlavoraProvider } from './context/FlavoraContext';
import { CookbookPage } from './pages/CookbookPage';
import { DiscoverPage } from './pages/DiscoverPage';
import { HomePage } from './pages/HomePage';
import { IngredientMatcherPage } from './pages/IngredientMatcherPage';
import { MealPlannerPage } from './pages/MealPlannerPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { QuickCookPage } from './pages/QuickCookPage';
import { RecipeDetailsPage } from './pages/RecipeDetailsPage';

export function App() {
  return (
    <ErrorBoundary>
      <FlavoraProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/discover" element={<DiscoverPage />} />
              <Route path="/ingredients" element={<IngredientMatcherPage />} />
              <Route path="/quick-cook" element={<QuickCookPage />} />
              <Route path="/recipes/:slug" element={<RecipeDetailsPage />} />
              <Route path="/cookbook" element={<CookbookPage />} />
              <Route path="/meal-planner" element={<MealPlannerPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </FlavoraProvider>
    </ErrorBoundary>
  );
}

export default App;
