import { Package } from '../icons';
import type { ProductTheme } from '../../data/demo';
import './product-tile.css';

/** Small product image on an edition-coloured glow (or a placeholder for products without artwork). */
export function ProductThumb({
  image,
  theme,
  alt = '',
  large,
}: {
  image: string | null;
  theme: ProductTheme;
  alt?: string;
  large?: boolean;
}) {
  return (
    <span className={`thumb theme--${theme}${large ? ' thumb--lg' : ''}`}>
      {image ? <img src={image} alt={alt} loading="lazy" /> : <Package aria-label="No artwork yet" />}
    </span>
  );
}
