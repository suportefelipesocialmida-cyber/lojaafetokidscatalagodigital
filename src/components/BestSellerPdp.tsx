import React, { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Flame, Minus, Plus, Search, Star } from 'lucide-react';
import { getProductById } from '../data/catalog';
import {
  Product,
  calculateInstallmentText,
  formatBRL,
  getCardPriceForProduct,
  getProductScarcity,
} from '../utils/storeLogic';
import { MiniCardIcon, PixDiamondIcon } from './LummiIcons';
import { ShopeeReviews } from './ShopeeReviews';

interface BestSellerPdpProps {
  onAddToCart: (product: Product, size: string, color: string, quantity: number) => void;
  onZoomImage: (imageUrl: string, alt: string) => void;
  isApproved?: boolean;
}

export function BestSellerPdp({
  onAddToCart,
  onZoomImage,
  isApproved = false,
}: BestSellerPdpProps) {
  const product = getProductById('kit-4-conjuntos-safari-dino-051');
  const gallery = product.gallery ?? [product.image];
  const cardPrice = getCardPriceForProduct(product.price, product.cardPrice);
  const scarcity = getProductScarcity(product);

  const [selectedSize, setSelectedSize] = useState(product.sizes[2] ?? product.sizes[0]);
  const [selectedColor, setSelectedColor] = useState(product.colors[0].name);
  const [quantity, setQuantity] = useState(1);
  const [expandedDesc, setExpandedDesc] = useState(false);
  const [justApproved, setJustApproved] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<'desc' | 'char' | 'comp' | null>('desc');

  const toggleAccordion = (key: 'desc' | 'char' | 'comp') => {
    setOpenAccordion((prev) => (prev === key ? null : key));
  };

  const approvedActive = isApproved || justApproved;

  return (
    <section id="best-seller" className="cv-auto py-10 md:py-16 bg-white">
      <div className="max-w-[1280px] mx-auto px-0 md:px-8">
        {/* Heading */}
        <div className="text-center mb-6 md:mb-10 px-4">
          <p className="text-[10.5px] font-bold tracking-[0.2em] uppercase text-emerald-700 mb-1">
            DESTAQUE ATACADO · 2 A 12 ANOS
          </p>
          <h2 className="text-[12.5px] font-medium tracking-[0.22em] uppercase text-[#1a1a1a]">
            MAIS PEDIDO NO PIX ATACADO
          </h2>
          <div className="w-7 h-[1.5px] bg-neutral-400 mx-auto mt-2.5" />
        </div>

        <div className="lg:grid lg:grid-cols-12 lg:gap-12 lg:items-start">
          {/* Gallery */}
          <div className="min-w-0 lg:col-span-6">
            <div className="px-4 md:px-0">
              {gallery.map((imgUrl, index) => (
                <div
                  key={imgUrl}
                  className="relative w-full max-w-[480px] mx-auto aspect-[4/5] rounded-2xl bg-[#EAEAEA] overflow-hidden shadow-sm"
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} — vista ${index + 1}`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className={`w-full h-full object-cover ${
                      index === 0 ? (product.imagePosition ?? 'object-top') : 'object-top'
                    }`}
                  />
                  {approvedActive && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow">
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                      APROVADO
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      onZoomImage(imgUrl, `${product.name} — vista ${index + 1}`)
                    }
                    aria-label={`Ampliar foto ${index + 1} de ${product.name}`}
                    className="absolute bottom-3 left-3 w-9 h-9 rounded-full bg-white text-neutral-700 shadow-sm flex items-center justify-center hover:bg-black hover:text-white transition-colors"
                  >
                    <Search className="w-4 h-4" strokeWidth={1.8} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Purchase Module */}
          <div className="min-w-0 lg:col-span-6 px-4 md:px-0 mt-5 lg:mt-0">
            <div className="flex items-center gap-2 text-[12px] text-[#EE4D2D] font-semibold mb-1.5">
              <span className="inline-flex items-center gap-0.5">
                <Star className="w-3.5 h-3.5 fill-[#EE4D2D]" />
                {(product.rating ?? 4.9).toFixed(1)}
              </span>
              <span className="text-neutral-300">|</span>
              <span className="text-neutral-600">{product.soldCount ?? 619} vendidos</span>
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded text-[10.5px] font-bold">
                Atacado a partir de 1 unid.
              </span>
            </div>

            <h3 className="text-[18px] md:text-[22px] font-semibold tracking-[0.04em] uppercase text-[#1a1a1a]">
              {product.name}
            </h3>

            {/* Wholesale vs Card/Delivery Box */}
            <div className="mt-3 p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/60 space-y-1">
              <div className="flex items-baseline gap-2.5 tabular-nums flex-wrap">
                {product.originalPrice && product.originalPrice > cardPrice && (
                  <span className="text-[12.5px] text-[#888888] line-through">
                    Varejo {formatBRL(product.originalPrice)}
                  </span>
                )}
                <p className="text-[22px] font-bold text-emerald-700">
                  {formatBRL(product.price)}
                </p>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                  <PixDiamondIcon className="w-2.5 h-2.5 shrink-0" />
                  Atacado no PIX (1+ peça)
                </span>
              </div>
              <p className="flex items-center gap-1.5 text-[12px] text-[#333333] tabular-nums">
                <MiniCardIcon className="w-3.5 h-3 shrink-0" />
                <span>
                  Cartão ou Pagamento na Entrega:{' '}
                  <strong>{formatBRL(cardPrice)}</strong> ({calculateInstallmentText(cardPrice)})
                </span>
              </p>
            </div>

            {/* Size Selector (2 a 12 anos) */}
            <div className="mt-5">
              <div className="flex items-center gap-3 text-[11.5px] uppercase tracking-[0.12em] mb-2.5">
                <span className="text-[#1a1a1a] font-semibold">TAMANHO (2 A 12 ANOS)</span>
                <span className="text-emerald-700 font-bold">{selectedSize} anos</span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={active}
                      className={`h-11 text-[12px] tracking-[0.06em] uppercase border rounded-lg transition-colors ${
                        active
                          ? 'bg-[#132642] text-white border-[#132642] font-semibold'
                          : 'bg-white text-[#1a1a1a] border-[#e0e0e0] hover:border-black'
                      }`}
                    >
                      {size} anos
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Color Selector */}
            <div className="mt-5">
              <div className="flex items-center gap-3 text-[11.5px] uppercase tracking-[0.12em] mb-2.5">
                <span className="text-[#1a1a1a] font-medium">COR</span>
                <span className="text-[#777777]">{selectedColor}</span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {product.colors.map((color) => {
                  const active = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color.name)}
                      aria-label={`Cor ${color.name}`}
                      aria-pressed={active}
                      title={color.name}
                      className={`w-7 h-7 rounded-full transition-all ${
                        active ? 'ring-2 ring-offset-2 ring-[#132642]' : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.hex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper */}
            <div className="mt-5 flex items-center gap-4">
              <div className="inline-flex items-center border border-[#e0e0e0] h-11 rounded-lg">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Diminuir quantidade"
                  className="w-10 h-full flex items-center justify-center text-neutral-600 hover:text-black transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span
                  aria-label="Quantidade"
                  className="w-10 text-center text-[13px] tabular-nums"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Aumentar quantidade"
                  className="w-10 h-full flex items-center justify-center text-neutral-600 hover:text-black transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[11px] font-bold tracking-[0.06em] uppercase text-[#B91C1C]">
                Restam apenas {scarcity.remainingUnits} unid. no lote de Natal
              </p>
            </div>

            {/* Scarcity Urgency Meter */}
            <div className="mt-3.5 rounded-xl border border-red-200 bg-red-50/75 p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#B91C1C]">
                <span className="inline-flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 fill-red-500 text-red-600 shrink-0" />
                  {scarcity.viewersNow} clientes vendo este kit agora
                </span>
                <span>{scarcity.soldPercent}% vendido</span>
              </div>
              <div className="w-full h-1.5 bg-red-200/80 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#DC2626] to-[#F59E0B] rounded-full"
                  style={{ width: `${scarcity.soldPercent}%` }}
                />
              </div>
            </div>

            {/* Primary Add to Cart CTA */}
            <button
              type="button"
              onClick={() => {
                setJustApproved(true);
                onAddToCart(product, selectedSize, selectedColor, quantity);
              }}
              className={`w-full h-12 mt-4 rounded-full text-white text-[12.5px] font-semibold tracking-[0.08em] uppercase inline-flex items-center justify-center gap-2 transition-all duration-200 ${
                approvedActive
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-[0_3px_0_#047857]'
                  : 'bg-[#132642] shadow-[0_3px_0_#4FB5DF,0_6px_14px_rgba(19,38,66,0.18)] hover:-translate-y-0.5 hover:bg-[#1B365D] hover:shadow-[0_4px_0_#F7D131,0_8px_18px_rgba(19,38,66,0.22)]'
              }`}
            >
              {approvedActive ? (
                <>
                  <Check className="w-4 h-4" strokeWidth={2.5} />
                  <span>APROVADO · ADICIONAR MAIS</span>
                </>
              ) : (
                <span>Aprovar & Comprar no Atacado</span>
              )}
            </button>

            {/* Accordions */}
            <div className="mt-6 border-t border-neutral-200 divide-y divide-neutral-200">
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion('desc')}
                  aria-expanded={openAccordion === 'desc'}
                  className="w-full py-3.5 flex items-center justify-between text-left text-[11.5px] font-medium tracking-[0.15em] uppercase text-[#1a1a1a]"
                >
                  <span>DESCRIÇÃO</span>
                  {openAccordion === 'desc' ? (
                    <ChevronUp className="w-4 h-4 text-neutral-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-neutral-500" />
                  )}
                </button>
                {openAccordion === 'desc' && (
                  <div className="pb-4 text-[12.5px] leading-[1.65] text-[#4a4a4a]">
                    <p>
                      {expandedDesc
                        ? product.description
                        : `${product.description.slice(0, 215)}`}
                    </p>
                    <button
                      type="button"
                      onClick={() => setExpandedDesc((v) => !v)}
                      className="mt-1.5 underline text-[#1a1a1a] hover:opacity-70 transition-opacity text-[12px]"
                    >
                      {expandedDesc ? 'Ver Menos' : 'Consulte Mais Informação'}
                    </button>
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion('char')}
                  aria-expanded={openAccordion === 'char'}
                  className="w-full py-3.5 flex items-center justify-between text-left text-[11.5px] font-medium tracking-[0.15em] uppercase text-[#1a1a1a]"
                >
                  <span>CARACTERÍSTICAS</span>
                  {openAccordion === 'char' ? (
                    <ChevronUp className="w-4 h-4 text-neutral-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-neutral-500" />
                  )}
                </button>
                {openAccordion === 'char' && (
                  <ul className="pb-4 space-y-2 text-[12.5px] text-[#4a4a4a]">
                    {product.characteristics.map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <span className="mt-1.5 w-1 h-1 rounded-full bg-neutral-700 shrink-0" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion('comp')}
                  aria-expanded={openAccordion === 'comp'}
                  className="w-full py-3.5 flex items-center justify-between text-left text-[11.5px] font-medium tracking-[0.15em] uppercase text-[#1a1a1a]"
                >
                  <span>COMPOSIÇÃO</span>
                  {openAccordion === 'comp' ? (
                    <ChevronUp className="w-4 h-4 text-neutral-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-neutral-500" />
                  )}
                </button>
                {openAccordion === 'comp' && (
                  <p className="pb-4 text-[12.5px] text-[#4a4a4a]">{product.composition}</p>
                )}
              </div>
            </div>

            {/* Shopee-style reviews inline */}
            <div className="mt-6">
              <ShopeeReviews product={product} compact />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
