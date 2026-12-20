"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Eye, Heart, ShieldCheck, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/data";
import { cn, getSafeImageSrc } from "@/lib/utils";
import { useCartStore } from "@/lib/cartStore";

interface ProductCardProps {
  product: Product;
  variant?: "light" | "dark";
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: string) => void;
  className?: string;
}

export default function ProductCard({
  product,
  variant = "light",
  isWishlisted = false,
  onToggleWishlist,
  className,
}: ProductCardProps) {
  const addToCart = useCartStore((s) => s.addItem);
  const [justAdded, setJustAdded] = useState(false);

  const price = Number(product.price || 0);
  const compareAtPrice = Number(product.compareAtPrice || 0);
  const discount =
    compareAtPrice > price && compareAtPrice > 0
      ? Math.round((1 - price / compareAtPrice) * 100)
      : Number(product.discount || 0);

  const hasStockField = typeof product.stock === "number";
  const inStock = hasStockField ? Number(product.stock) > 0 : true;
  const lowStock =
    hasStockField &&
    Number(product.stock) > 0 &&
    Number(product.stock) <= Number(product.lowStockThreshold || 5);

  const specEntries = Object.entries(product.specs || {})
    .filter(([, value]) => Boolean(value))
    .slice(0, 3);

  const isDark = variant === "dark";

  const handleAdd = () => {
    addToCart({
      id: product.id,
      title: product.title,
      price,
      image: product.image,
      category: product.category,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article
      className={cn(
        "group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border transition-all duration-300 ease-out hover:-translate-y-1",
        isDark
          ? "border-white/10 bg-slate-900/75 text-slate-100 hover:border-[#386CF6]/50 hover:shadow-[0_18px_40px_-15px_rgba(36,85,245,0.35)]"
          : "border-[#E7ECF5] bg-white text-[#111B35] dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-100 hover:border-[#2455F5]/45 hover:shadow-[0_18px_40px_-15px_rgba(16,28,58,0.12)]",
        className
      )}
    >
      <div
        className={cn(
          "relative aspect-[4/3] w-full overflow-hidden border-b p-5 flex items-center justify-center",
          isDark
            ? "border-white/10 bg-slate-950/60"
            : "border-[#E7ECF5] bg-[#F6F8FC] dark:border-white/5 dark:bg-white/[0.02]"
        )}
      >
        {discount > 0 && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-[#2455F5] px-2.5 py-1 text-[10px] font-bold tracking-wide text-white shadow-sm">
            {discount}% OFF
          </span>
        )}

        {hasStockField && (
          <span
            className={cn(
              "absolute right-3 top-3 z-10 rounded-full px-2.5 py-1 text-[10px] font-semibold",
              !inStock
                ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                : lowStock
                ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                : "bg-[#16A36A]/15 text-[#16A36A] dark:text-emerald-300"
            )}
          >
            {!inStock ? "Out of stock" : lowStock ? `Only ${product.stock} left` : "In stock"}
          </span>
        )}

        <Link
          href={`/products/${product.id}`}
          className="relative flex h-full w-full items-center justify-center"
          aria-label={`View ${product.title}`}
        >
          <img
            src={getSafeImageSrc(product.image)}
            alt={product.title}
            loading="lazy"
            decoding="async"
            width={320}
            height={240}
            className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Quick hover actions */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-end gap-2 opacity-100 md:opacity-0 md:translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0">
          {onToggleWishlist && (
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
              className={cn(
                "pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-colors",
                isWishlisted
                  ? "border-rose-500/40 bg-rose-500/15 text-rose-500"
                  : isDark
                  ? "border-white/15 bg-slate-900/90 text-slate-200 hover:text-white"
                  : "border-[#E7ECF5] bg-white text-[#111B35] hover:text-[#2455F5]"
              )}
            >
              <Heart className={cn("h-4 w-4", isWishlisted && "fill-current")} />
            </button>
          )}
          <Link
            href={`/products/${product.id}`}
            aria-label={`Inspect ${product.title}`}
            className={cn(
              "pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-colors",
              isDark
                ? "border-white/15 bg-slate-900/90 text-slate-200 hover:text-white"
                : "border-[#E7ECF5] bg-white text-[#111B35] hover:text-[#2455F5]"
            )}
          >
            <Eye className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span
            className={cn(
              "truncate text-[11px] font-bold uppercase tracking-wider",
              isDark ? "text-sky-400" : "text-[#2455F5] dark:text-sky-400"
            )}
          >
            {product.brand || product.category.replaceAll("_", " ")}
          </span>
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold",
              isDark ? "text-emerald-400" : "text-[#16A36A] dark:text-emerald-400"
            )}
          >
            <ShieldCheck className="h-3.5 w-3.5" /> Certified
          </span>
        </div>

        <Link
          href={`/products/${product.id}`}
          className={cn(
            "line-clamp-2 min-h-[2.75rem] text-sm font-bold leading-snug transition-colors",
            isDark
              ? "text-white hover:text-sky-300"
              : "text-[#101C3A] dark:text-slate-100 hover:text-[#2455F5]"
          )}
        >
          {product.title}
        </Link>

        {specEntries.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {specEntries.map(([key, value]) => (
              <span
                key={key}
                className={cn(
                  "max-w-full truncate rounded-md px-2 py-0.5 text-[11px] font-medium",
                  isDark
                    ? "bg-white/5 text-slate-300"
                    : "bg-[#F6F8FC] text-[#64718A] dark:bg-white/5 dark:text-slate-300"
                )}
              >
                {value}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto pt-4">
          <div className="flex items-baseline gap-2">
            {price > 0 ? (
              <span
                className={cn(
                  "text-lg font-extrabold tracking-tight",
                  isDark ? "text-white" : "text-[#101C3A] dark:text-white"
                )}
              >
                ₹{price.toLocaleString("en-IN")}
              </span>
            ) : (
              <span
                className={cn(
                  "text-sm font-bold",
                  isDark ? "text-sky-300" : "text-[#2455F5]"
                )}
              >
                Request quote
              </span>
            )}
            {compareAtPrice > price && price > 0 && (
              <span className="text-xs text-[#64718A] line-through">
                ₹{compareAtPrice.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
            <button
              type="button"
              disabled={!inStock}
              onClick={handleAdd}
              className={cn(
                "inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50",
                justAdded
                  ? "bg-[#16A36A] text-white"
                  : isDark
                  ? "bg-[#2455F5] text-white hover:bg-[#386CF6]"
                  : "bg-[#101C3A] text-white hover:bg-[#2455F5] dark:bg-[#2455F5] dark:hover:bg-[#386CF6]"
              )}
            >
              {justAdded ? <Check className="h-3.5 w-3.5" /> : <ShoppingBag className="h-3.5 w-3.5" />}
              {!inStock ? "Unavailable" : justAdded ? "Added" : "Add to Cart"}
            </button>
            <Link
              href={`/products/${product.id}`}
              className={cn(
                "inline-flex h-10 items-center justify-center rounded-xl border px-3 text-xs font-semibold transition-colors",
                isDark
                  ? "border-white/15 text-slate-200 hover:bg-white/10"
                  : "border-[#E7ECF5] text-[#111B35] hover:border-[#2455F5]/40 hover:bg-[#F6F8FC] dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5"
              )}
            >
              View
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
