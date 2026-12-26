import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/format';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PageTransition } from '../components/ui/Motion';

export function WishlistPage() {
  useDocumentTitle('Saved Shortlist', 'Your saved enterprise hardware and software shortlist.');
  const { items, toggleWishlist } = useWishlist();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const moveToCart = async (product: (typeof items)[number]) => {
    addItem(product, 1, true);
    showToast('Added to procurement cart', { description: product.name });
  };

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-navy-900">
            Saved Procurement Shortlist
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Bookmark hardware configurations and software suites for upcoming rollouts.
          </p>
        </div>

        {items.length === 0 ? (
          <Card className="mt-8 p-14 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-500">
              <Heart className="h-8 w-8" />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-navy-900">
              No saved systems yet
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Click the heart icon on any product card to build your shortlist.
            </p>
            <Link to="/products" className="mt-6 inline-block">
              <Button variant="primary">Browse Catalog</Button>
            </Link>
          </Card>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((product) => (
              <Card key={product.id} className="overflow-hidden flex flex-col">
                <Link
                  to={`/products/${product.slug}`}
                  className="aspect-[4/3] w-full overflow-hidden bg-slate-100"
                >
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <Link
                    to={`/products/${product.slug}`}
                    className="font-display text-base font-bold text-navy-900 hover:text-blue-600"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-1 text-xs text-slate-500">{product.sku}</p>
                  <p className="mt-3 font-display text-lg font-bold text-navy-900">
                    {formatCurrency(product.price)}
                  </p>
                  <div className="mt-4 flex items-center gap-2 pt-3 border-t border-slate-100">
                    <Button
                      variant="primary"
                      size="sm"
                      fullWidth
                      disabled={product.stock <= 0}
                      onClick={() => moveToCart(product)}
                      leftIcon={<ShoppingBag className="h-3.5 w-3.5" />}
                    >
                      Add to Cart
                    </Button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
