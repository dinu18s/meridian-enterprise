import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  ZoomIn,
  Zap,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { Product } from '../types';
import { formatCurrency, formatDate, getDiscountPercent } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Textarea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { ProductCard } from '../components/products/ProductCard';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);

  // Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useDocumentTitle(product?.name || 'System Details', product?.shortDescription);

  const fetchProduct = () => {
    if (!slug) return;
    setLoading(true);
    apiRequest<{ product: Product; relatedProducts: Product[] }>(`/products/${slug}`)
      .then((data) => {
        setProduct(data.product);
        setRelated(data.relatedProducts);
        setActiveImage(0);
        setQuantity(1);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProduct();
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-48" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-navy-900">
          System not found
        </h1>
        <p className="mt-2 text-slate-600">
          The requested product may have been archived or moved.
        </p>
        <Link to="/products" className="mt-6 inline-block">
          <Button variant="primary">Back to Catalog</Button>
        </Link>
      </div>
    );
  }

  const discount = getDiscountPercent(product.price, product.compareAtPrice);
  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;
  const specs = Object.entries(product.specifications || {});

  const handleAddToCart = () => {
    if (outOfStock) return;
    addItem(product, quantity, true);
    showToast('Added to procurement cart', {
      description: `${quantity} × ${product.name}`,
    });
  };

  const handleBuyNow = () => {
    if (outOfStock) return;
    addItem(product, quantity, false);
    navigate('/checkout');
  };

  const handleWishlist = async () => {
    const added = await toggleWishlist(product);
    showToast(added ? 'Saved to wishlist' : 'Removed from wishlist', {
      variant: 'info',
    });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      await apiRequest(`/products/${product.id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          rating: reviewRating,
          title: reviewTitle,
          comment: reviewComment,
        }),
      });
      showToast('Review published', {
        description: 'Thank you for sharing verified deployment feedback.',
      });
      setReviewTitle('');
      setReviewComment('');
      fetchProduct();
    } catch (err) {
      showToast('Could not submit review', {
        description: err instanceof Error ? err.message : 'Please check all fields.',
        variant: 'error',
      });
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="bg-slate-50 pb-20">
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-xs font-medium text-slate-500">
          <Link to="/products" className="inline-flex items-center gap-1 hover:text-navy-900">
            <ArrowLeft className="h-3.5 w-3.5" />
            Catalog
          </Link>
          <span>/</span>
          {product.category && (
            <>
              <Link
                to={`/products?category=${product.category.slug}`}
                className="hover:text-navy-900"
              >
                {product.category.name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-navy-900 truncate">{product.name}</span>
        </nav>

        {/* Top Product Overview */}
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="group relative aspect-[4/3] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-enterprise-sm">
              <img
                src={product.images[activeImage] || product.images[0]}
                alt={product.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Zoom product image"
                className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-xl bg-navy-950/75 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md hover:bg-navy-900"
              >
                <ZoomIn className="h-4 w-4" />
                Inspect
              </button>
            </div>

            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                      activeImage === idx
                        ? 'border-blue-600 shadow-enterprise-sm'
                        : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} view ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {product.category && <Badge variant="blue">{product.category.name}</Badge>}
                <Badge variant="slate">SKU: {product.sku}</Badge>
                {discount > 0 && <Badge variant="violet">Save {discount}%</Badge>}
              </div>

              <h1 className="mt-3 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
                {product.name}
              </h1>

              <div className="mt-3 flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.round(product.rating)
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-bold text-navy-900">
                    {product.rating.toFixed(1)}
                  </span>
                  <span className="text-slate-500">
                    ({product.reviewCount} verified reviews)
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-enterprise-sm space-y-5">
              <div className="flex items-baseline gap-3">
                <span className="font-display text-3xl font-extrabold text-navy-900">
                  {formatCurrency(product.price)}
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <span className="text-lg text-slate-400 line-through">
                    {formatCurrency(product.compareAtPrice)}
                  </span>
                )}
              </div>

              <p className="text-sm leading-relaxed text-slate-600">
                {product.description}
              </p>

              <div className="flex items-center gap-2 text-sm font-medium">
                <CheckCircle2
                  className={`h-4 w-4 ${
                    outOfStock ? 'text-rose-600' : 'text-emerald-600'
                  }`}
                />
                <span className={outOfStock ? 'text-rose-600' : 'text-emerald-700'}>
                  {outOfStock
                    ? 'Currently out of stock'
                    : `${product.stock} units in stock — Ships within 24–48 hours`}
                </span>
              </div>

              {/* Quantity & CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <div className="inline-flex h-12 items-center rounded-xl border border-slate-300 bg-slate-50 px-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-2.5 text-slate-600 hover:text-navy-900"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[36px] text-center text-sm font-bold text-navy-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))
                    }
                    aria-label="Increase quantity"
                    className="p-2.5 text-slate-600 hover:text-navy-900"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <Button
                  variant="primary"
                  size="lg"
                  disabled={outOfStock}
                  onClick={handleAddToCart}
                  leftIcon={<ShoppingBag className="h-4 w-4" />}
                  className="flex-1 min-w-[160px]"
                >
                  Add to Cart
                </Button>

                <Button
                  variant="accent"
                  size="lg"
                  disabled={outOfStock}
                  onClick={handleBuyNow}
                  leftIcon={<Zap className="h-4 w-4" />}
                >
                  Buy Now
                </Button>

                <button
                  type="button"
                  onClick={handleWishlist}
                  aria-label="Toggle wishlist"
                  className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-colors ${
                    wishlisted
                      ? 'border-violet-300 bg-violet-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`h-5 w-5 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-blue-600 shrink-0" />
                  Free insured shipping over $500
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-violet-600 shrink-0" />
                  5-Year Enterprise Onsite SLA
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Specifications & Reviews */}
        <div className="mt-16 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Card className="p-6">
              <h2 className="font-display text-xl font-bold text-navy-900">
                Technical Specifications
              </h2>
              <dl className="mt-5 divide-y divide-slate-100">
                {specs.map(([key, value]) => (
                  <div key={key} className="py-3 flex flex-col gap-0.5">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </dt>
                    <dd className="text-sm font-medium text-navy-900">{value}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <Card className="p-6">
              <h2 className="font-display text-xl font-bold text-navy-900">
                Customer &amp; Architecture Reviews ({product.reviews?.length || 0})
              </h2>

              <div className="mt-5 space-y-4">
                {!product.reviews || product.reviews.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No customer reviews yet. Be the first organization to review this system.
                  </p>
                ) : (
                  product.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="flex">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3.5 w-3.5 ${
                                  i < rev.rating
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-slate-300'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm font-bold text-navy-900">
                            {rev.title}
                          </span>
                        </div>
                        {rev.isVerifiedPurchase && (
                          <Badge variant="emerald">Verified Deployment</Badge>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-slate-600">{rev.comment}</p>
                      <p className="mt-2 text-xs text-slate-400">
                        {rev.user.name}
                        {rev.user.company ? ` • ${rev.user.company}` : ''} •{' '}
                        {formatDate(rev.createdAt)}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Write Review Form */}
              <form
                onSubmit={handleReviewSubmit}
                className="mt-8 border-t border-slate-200 pt-6 space-y-4"
              >
                <h3 className="font-display text-base font-bold text-navy-900">
                  Submit System Review
                </h3>
                {!isAuthenticated ? (
                  <p className="text-sm text-slate-600">
                    Please{' '}
                    <Link to="/login" className="font-semibold text-blue-600 underline">
                      sign in
                    </Link>{' '}
                    to publish a verified review.
                  </p>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-700">Rating:</span>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          aria-label={`Rate ${star} stars`}
                          className="p-1"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              star <= reviewRating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <Input
                      label="Headline"
                      required
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      placeholder="Summarize your deployment experience"
                    />
                    <Textarea
                      label="Detailed Review"
                      required
                      rows={3}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share performance, reliability, and integration feedback..."
                    />
                    <Button type="submit" variant="primary" isLoading={submittingReview}>
                      Publish Review
                    </Button>
                  </>
                )}
              </form>
            </Card>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="font-display text-2xl font-bold text-navy-900">
              Complementary Systems
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Image Zoom Lightbox */}
      <Modal
        isOpen={zoomOpen}
        onClose={() => setZoomOpen(false)}
        title={product.name}
        maxWidthClass="max-w-4xl"
      >
        <div className="overflow-hidden rounded-2xl bg-slate-100">
          <img
            src={product.images[activeImage] || product.images[0]}
            alt={product.name}
            className="w-full max-h-[70vh] object-contain"
          />
        </div>
      </Modal>
    </div>
  );
}
