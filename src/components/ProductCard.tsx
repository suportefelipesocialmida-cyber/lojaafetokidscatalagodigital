import React from 'react';
import { Check, Clock, Eye, ShoppingBag, ShoppingCart, Star } from 'lucide-react';
import {
  Product,
  formatBRL,
  getCardPriceForProduct,
  getProductScarcity,
  calculateInstallmentValue,
} from '../utils/storeLogic';
import { MiniCardIcon, PixDiamondIcon } from './LummiIcons';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  isApproved?: boolean;
  compact?: boolean;
}

export function ProductCard({
  product,
  onSelect,
  onQuickAdd,
  isApproved = false,
  compact = false,
}: ProductCardProps) {
  const cardPrice = getCardPriceForProduct(product.price, product.cardPrice);
  const rating = product.rating ?? 4.9;
  const soldCount = product.soldCount ?? 248;
  const scarcity = getProductScarcity(product);

  return (
    <article
      className={`group flex flex-col h-full rounded-xl transition-all duration-200 ${
        isApproved ? 'ring-2 ring-emerald-500/80 bg-emerald-50/30 p-1.5 -m-1.5' : ''
      }`}
    >
      <div className="relative bg-[#ECE9E4] rounded-xl overflow-hidden aspect-[4/5]">
        <button
          type="button"
          onClick={() => onSelect(product)}
          aria-label={`Ver detalhes de ${product.name}`}
          className="block w-full h-full text-left focus-visible:outline-2 focus-visible:outline-[#132642]"
        >
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            className={`w-full h-full object-cover ${
              product.imagePosition ?? 'object-top'
            } transition-transform duration-300 ${
              product.cropBottomBadge
                ? 'origin-top scale-[1.16] group-hover:scale-[1.19]'
                : 'group-hover:scale-[1.03]'
            }`}
          />
        </button>

        {/* Top-left Wholesale / Approved status badge */}
        <div className="pointer-events-none absolute top-2 left-2 flex flex-col items-start gap-1">
          <span className="bg-[#132642]/90 text-white text-[9.5px] font-bold tracking-[0.06em] uppercase px-2 py-0.5 rounded-md shadow-xs">
            Atacado 1+ Unid.
          </span>
          {isApproved && (
            <span
              data-testid={`approved-badge-${product.id}`}
              className="inline-flex items-center gap-1 bg-emerald-600 text-white text-[9.5px] font-bold tracking-[0.08em] uppercase px-2 py-0.5 rounded-md shadow-sm"
            >
              <Check className="w-3 h-3" strokeWidth={2.6} />
              APROVADO
            </span>
          )}
        </div>

        {/* Top-right Urgent Scarcity Badge */}
        <span
          className={`pointer-events-none absolute top-2 right-2 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.04em] px-2 py-0.5 rounded-md shadow-xs ${
            scarcity.isCritical
              ? 'bg-[#DC2626] text-white'
              : 'bg-amber-500 text-[#111827]'
          }`}
        >
          <Clock className="w-2.5 h-2.5 shrink-0" />
          Só {scarcity.remainingUnits} unid.
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onQuickAdd(product);
          }}
          aria-label={
            isApproved
              ? `${product.name} aprovado na sacola`
              : `Aprovar e adicionar ${product.name} à sacola`
          }
          className={`absolute bottom-2.5 right-2.5 rounded-xl border shadow-[0_3px_10px_rgba(0,0,0,0.14)] flex items-center justify-center transition-colors ${
            isApproved
              ? 'bg-emerald-600 text-white border-emerald-500 hover:bg-emerald-700'
              : 'bg-white/95 backdrop-blur-xs text-[#132642] border-[#132642]/10 hover:bg-[#132642] hover:text-white'
          } ${compact ? 'w-9 h-9' : 'w-10 h-10'}`}
        >
          {isApproved ? (
            <Check className="w-4 h-4" strokeWidth={2.5} />
          ) : (
            <ShoppingCart className="w-4 h-4" strokeWidth={1.8} />
          )}
        </button>
      </div>

      <div className="pt-2.5 pb-1 text-center flex-1 flex flex-col px-1">
        <div className="space-y-1 flex-1">
          {/* Shopee-style star rating & sold count */}
          <div className="flex items-center justify-center gap-1 text-[10.5px] text-neutral-600">
            <span className="inline-flex items-center gap-0.5 font-semibold text-[#EE4D2D] tabular-nums">
              <Star className="w-3 h-3 fill-[#EE4D2D] text-[#EE4D2D]" />
              {rating.toFixed(1)}
            </span>
            <span className="text-neutral-300">|</span>
            <span className="tabular-nums">{soldCount} vendidos</span>
            <span className="text-neutral-300">·</span>
            <span className="font-medium text-[#132642]">2-12a</span>
          </div>

          <button
            type="button"
            onClick={() => onSelect(product)}
            className={`block w-full text-center font-semibold text-[#1a1a1a] hover:text-[#132642] transition-colors leading-snug line-clamp-2 ${
              compact ? 'text-[12px]' : 'text-[13px]'
            }`}
          >
            {product.name}
          </button>

          {/* Wholesale PIX Primary Price (R$ 34,99 - R$ 69,99) */}
          <div className="pt-0.5">
            <div className="flex items-baseline justify-center gap-1.5 tabular-nums flex-wrap">
              {product.originalPrice && product.originalPrice > cardPrice && (
                <span className="text-[#999999] line-through text-[10.5px]">
                  {formatBRL(product.originalPrice)}
                </span>
              )}
              <span
                className={`font-bold text-emerald-700 ${
                  compact ? 'text-[15px]' : 'text-[16.5px]'
                }`}
              >
                {formatBRL(product.price)}
              </span>
            </div>
            <p className="inline-flex items-center justify-center gap-1 text-[10.5px] font-bold text-emerald-700">
              <PixDiamondIcon className="w-2.5 h-2.5 shrink-0" />
              <span>Atacado no PIX (a partir de 1 unid.)</span>
            </p>
          </div>

          {/* Card / Pay on Delivery Price (>= R$ 50,00) */}
          <p
            className={`flex items-center justify-center gap-1 text-[#555555] tabular-nums ${
              compact ? 'text-[10px]' : 'text-[11px]'
            }`}
          >
            <MiniCardIcon className="w-3.5 h-3 shrink-0" />
            <span>
              Cartão/Entrega: <strong>{formatBRL(cardPrice)}</strong> (6x{' '}
              {formatBRL(calculateInstallmentValue(cardPrice, 6))})
            </span>
          </p>

          {/* Scarcity bar */}
          <div className="pt-1 px-1">
            <div className="flex items-center justify-between text-[9.5px] font-semibold text-[#B91C1C] tabular-nums mb-0.5">
              <span className="inline-flex items-center gap-1">
                <Eye className="w-2.5 h-2.5 shrink-0" />
                {scarcity.viewersNow} vendo agora
              </span>
              <span>{scarcity.soldPercent}% vendido</span>
            </div>
            <div className="w-full h-1 bg-red-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#DC2626] to-[#F59E0B] rounded-full"
                style={{ width: `${scarcity.soldPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="pt-2.5">
          <button
            type="button"
            onClick={() => onSelect(product)}
            aria-label={`Comprar ${product.name}`}
            className={`w-full rounded-full font-semibold tracking-[0.04em] whitespace-nowrap inline-flex items-center justify-center gap-1.5 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#132642] ${
              isApproved
                ? 'bg-emerald-600 text-white shadow-[0_3px_0_#047857] hover:bg-emerald-700'
                : 'bg-[#132642] text-white shadow-[0_3px_0_#4FB5DF,0_6px_14px_rgba(19,38,66,0.16)] hover:-translate-y-0.5 hover:bg-[#1B365D] hover:shadow-[0_4px_0_#F7D131,0_8px_18px_rgba(19,38,66,0.22)] active:translate-y-0'
            } ${compact ? 'min-h-[38px] px-3 py-1.5 text-[11px]' : 'min-h-[42px] px-4 py-2 text-[12px]'}`}
          >
            {isApproved ? (
              <>
                <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />
                <span>Aprovado · Ver</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                <span>Comprar no Atacado</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
