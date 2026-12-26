import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { Product } from '../../types';
import { formatCurrency, getDiscountPercent } from '../../utils/format';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const wishlisted = isWishlisted(product.id);
  const discount = getDiscountPercent(product.price, product.compareAtPrice);
  const outOfStock = product.stock <= 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (outOfStock) return;
    addItem(product, 1, true);
    showToast('Added to procurement cart', { description: product.name });
  };

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    const added = await toggleWishlist(product);
    showToast(added ? 'Saved to wishlist' : 'Removed from wishlist', {
      description: product.name,
      variant: 'info',
    });
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-enterprise-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-enterprise-lg">
      <Link
        to={`/products/${product.slug}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100"
      >
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {discount > 0 && <Badge variant="violet">Save {discount}%</Badge>}
          {product.isFeatured && <Badge variant="navy">Enterprise Choice</Badge>}
        </div>

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
            wishlisted
              ? 'border-violet-200 bg-violet-600 text-white'
              : 'border-white/60 bg-white/85 text-slate-700 hover:bg-white hover:text-violet-600'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-blue-600">
            {product.category?.name || 'Enterprise'}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-slate-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
            <span className="text-slate-400">({product.reviewCount})</span>
          </span>
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="mt-2 font-display text-base font-bold text-navy-900 transition-colors group-hover:text-blue-600 line-clamp-1"
        >
          {product.name}
        </Link>

        <p className="mt-1.5 text-sm text-slate-600 line-clamp-2 flex-1">
          {product.shortDescription}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-lg font-bold text-navy-900">
                {formatCurrency(product.price)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-xs text-slate-400 line-through">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              )}
            </div>
            <p
              className={`text-[11px] font-medium ${
                outOfStock
                  ? 'text-rose-600'
                  : product.stock <= product.lowStockThreshold
                  ? 'text-amber-600'
                  : 'text-emerald-600'
              }`}
            >
              {outOfStock
                ? 'Backordered'
                : product.stock <= product.lowStockThreshold
                ? `Only ${product.stock} left`
                : 'In Stock • Ready to Ship'}
            </p>
          </div>

          <Button
            variant="primary"
            size="sm"
            disabled={outOfStock}
            onClick={handleAddToCart}
            leftIcon={<ShoppingBag className="h-3.5 w-3.5" />}
          >
            Add
          </Button>
        </div>
      </div>
    </article>
  );
}
