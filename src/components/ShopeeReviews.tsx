import React, { useMemo, useState } from 'react';
import { CheckCircle2, Star, ThumbsUp } from 'lucide-react';
import { Product } from '../utils/storeLogic';
import { getProductReviews } from '../data/catalog';

interface ShopeeReviewsProps {
  product: Product;
  compact?: boolean;
}

export function ShopeeReviews({ product, compact = false }: ShopeeReviewsProps) {
  const reviews = useMemo(() => getProductReviews(product), [product]);
  const [filter, setFilter] = useState<'all' | '5star'>('all');
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});

  const ratingScore = product.rating ?? 4.9;
  const soldCount = product.soldCount ?? 248;

  const filtered = useMemo(() => {
    if (filter === '5star') return reviews.filter((r) => r.rating === 5);
    return reviews;
  }, [reviews, filter]);

  const toggleLike = (id: string) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div
      data-testid="shopee-reviews"
      className={`border border-[#FDE2D4] bg-[#FFFBF9] rounded-xl ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F8E2D7]">
        <div>
          <p className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#EE4D2D]">
            Avaliações de Clientes (2 a 12 anos)
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[20px] font-bold text-[#EE4D2D] tabular-nums leading-none">
              {ratingScore.toFixed(1)}
            </span>
            <span className="text-[11px] text-[#777]">de 5</span>
            <div className="flex items-center gap-0.5 text-[#EE4D2D]" aria-label={`Nota ${ratingScore} de 5`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className="w-3.5 h-3.5 fill-[#EE4D2D] text-[#EE4D2D]" />
              ))}
            </div>
            <span className="text-[11px] text-neutral-600 tabular-nums">
              · {soldCount}+ vendidos
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors ${
              filter === 'all'
                ? 'border-[#EE4D2D] bg-[#EE4D2D] text-white'
                : 'border-[#F3D1C3] bg-white text-[#555]'
            }`}
          >
            Tudo ({reviews.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('5star')}
            className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors ${
              filter === '5star'
                ? 'border-[#EE4D2D] bg-[#EE4D2D] text-white'
                : 'border-[#F3D1C3] bg-white text-[#555]'
            }`}
          >
            5 Estrelas
          </button>
        </div>
      </div>

      <div className="divide-y divide-[#F6E6DF] mt-2">
        {filtered.map((rev) => {
          const liked = !!likedIds[rev.id];
          const count = rev.helpfulCount + (liked ? 1 : 0);
          return (
            <div key={rev.id} className="py-3 first:pt-2 last:pb-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-[#132642] text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                    {rev.author.slice(0, 1)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[12px] font-semibold text-[#1a1a1a]">
                        {rev.author}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        Compra Verificada
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <div className="flex items-center gap-0.5 text-[#F59E0B]">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`w-3 h-3 ${
                              n <= rev.rating
                                ? 'fill-[#F59E0B] text-[#F59E0B]'
                                : 'text-neutral-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[10.5px] text-neutral-500">
                        {rev.date} · {rev.city} · {rev.sizeBought}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-[12px] text-[#333] leading-relaxed mt-2">
                {rev.comment}
              </p>

              <div className="flex items-center justify-between mt-2">
                <span className="text-[10px] text-emerald-700 font-medium">
                  ✓ Preço de atacado · Entrega confirmada
                </span>
                <button
                  type="button"
                  onClick={() => toggleLike(rev.id)}
                  className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded transition-colors ${
                    liked
                      ? 'text-[#EE4D2D] bg-[#FFF0EC] font-medium'
                      : 'text-neutral-500 hover:text-black'
                  }`}
                >
                  <ThumbsUp className="w-3 h-3" />
                  <span>Útil ({count})</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
