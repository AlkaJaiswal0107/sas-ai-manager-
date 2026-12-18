import {
  Coffee,
  Milk,
  Package,
  ShoppingBasket,
  Sparkles,
  SprayCan,
} from 'lucide-react';
import { cn } from '@/utils/cn';

const CATEGORY_VISUALS = {
  Groceries: {
    icon: ShoppingBasket,
    bg: 'bg-amber-50 border-amber-200/80 text-amber-700',
  },
  Dairy: {
    icon: Milk,
    bg: 'bg-electric-50 border-electric-200/80 text-electric-700',
  },
  Beverages: {
    icon: Coffee,
    bg: 'bg-teal-50 border-teal-200/80 text-teal-700',
  },
  'Snacks & Sweets': {
    icon: Sparkles,
    bg: 'bg-rose-50 border-rose-200/80 text-rose-700',
  },
  'Personal Care': {
    icon: Sparkles,
    bg: 'bg-indigo-50 border-indigo-200/80 text-indigo-700',
  },
  Household: {
    icon: SprayCan,
    bg: 'bg-slate-100 border-slate-200 text-slate-700',
  },
};

const SIZE_MAP = {
  sm: 'h-9 w-9 rounded-lg',
  md: 'h-11 w-11 rounded-lg',
  lg: 'h-16 w-16 rounded-xl',
};

const ICON_SIZE_MAP = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-7 w-7',
};

/**
 * Displays uploaded product image or a clean category-coded product thumbnail.
 */
export function ProductThumbnail({ product, size = 'md', className }) {
  const visual = CATEGORY_VISUALS[product?.category] || {
    icon: Package,
    bg: 'bg-navy-50 border-navy-200/70 text-navy-700',
  };
  const Icon = visual.icon;

  if (product?.image) {
    return (
      <div
        className={cn(
          'shrink-0 overflow-hidden border border-slate-200 bg-white',
          SIZE_MAP[size] || SIZE_MAP.md,
          className
        )}
      >
        <img
          src={product.image}
          alt={product.name || 'Product'}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center border',
        visual.bg,
        SIZE_MAP[size] || SIZE_MAP.md,
        className
      )}
      aria-hidden="true"
    >
      <Icon className={ICON_SIZE_MAP[size] || ICON_SIZE_MAP.md} />
    </div>
  );
}
