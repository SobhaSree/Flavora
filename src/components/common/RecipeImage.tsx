import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import './RecipeImage.css';

interface RecipeImageProps {
  src: string;
  alt: string;
  cuisine?: string;
  className?: string;
  priority?: boolean;
}

export function RecipeImage({
  src,
  alt,
  cuisine,
  className = '',
  priority = false,
}: RecipeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div className={`recipe-image-fallback ${className}`} role="img" aria-label={alt}>
        <div className="recipe-image-fallback__icon" aria-hidden="true">
          <UtensilsCrossed size={28} />
        </div>
        {cuisine && <span className="recipe-image-fallback__label">{cuisine} Kitchen</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setHasError(true)}
      className={`recipe-image ${className}`}
    />
  );
}
