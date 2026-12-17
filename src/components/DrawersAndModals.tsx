import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Flame,
  MapPin,
  Minus,
  PackageCheck,
  Search,
  Star,
  Trash2,
  Truck,
  User,
  X,
  Plus,
} from 'lucide-react';
import {
  CartItem,
  CartSummary,
  CollectionKey,
  PaymentMethod,
  Product,
  STORE_WHATSAPP_DISPLAY,
  STORE_WHATSAPP_NUMBER,
  buildWhatsAppOrderUrl,
  calculateCartSummary,
  calculateInstallmentText,
  filterProducts,
  formatBRL,
  getCardPriceForProduct,
  getPaymentMethodLabel,
  getProductScarcity,
  getUnitPriceForMethod,
  validateCoupon,
} from '../utils/storeLogic';
import { CATALOG, COLLECTION_TABS } from '../data/catalog';
import { MiniCardIcon, MotoboyIcon, PixDiamondIcon, WhatsAppGlyph } from './LummiIcons';
import { ShopeeReviews } from './ShopeeReviews';

/* ---------------- MENU DRAWER ---------------- */
interface MenuDrawerProps {
  open: boolean;
  onClose: () => void;
  onNavigateSection: (sectionId: string) => void;
  onSelectCollection: (col: CollectionKey) => void;
  onOpenSearch: () => void;
  onOpenBulkMedia: () => void;
  onOpenInfo: (topic: 'pedidos' | 'historia' | 'trocas' | 'whatsapp') => void;
}

export function MenuDrawer({
  open,
  onClose,
  onNavigateSection,
  onSelectCollection,
  onOpenSearch,
  onOpenBulkMedia,
  onOpenInfo,
}: MenuDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="fixed inset-0 bg-black/45" onClick={onClose} />
      <aside className="relative z-10 w-[300px] max-w-[85vw] bg-white h-full flex flex-col justify-between p-6 overflow-y-auto">
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
            <div>
              <span className="text-[12px] font-semibold tracking-[0.2em] uppercase">MENU</span>
              <p className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                Meninos 2 a 12 anos · Atacado 1+ unid.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar menu"
              className="p-1.5 text-neutral-600 hover:text-black"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="mt-5 space-y-1">
            <p className="text-[10.5px] font-medium tracking-[0.18em] uppercase text-neutral-400 pb-1">
              Coleções
            </p>
            {COLLECTION_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  onSelectCollection(tab.key);
                  onClose();
                  onNavigateSection('colecoes');
                }}
                className="block w-full text-left py-2.5 text-[13px] tracking-[0.12em] uppercase hover:opacity-65"
              >
                {tab.label}
              </button>
            ))}

            <div className="border-t border-neutral-100 my-3 pt-3 space-y-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateSection('mais-vendidos');
                }}
                className="block w-full text-left py-2.5 text-[13px] tracking-[0.12em] uppercase hover:opacity-65"
              >
                Mais Vendidos
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateSection('compre-o-look');
                }}
                className="block w-full text-left py-2.5 text-[13px] tracking-[0.12em] uppercase hover:opacity-65"
              >
                Compre o Look
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateSection('linha-basics');
                }}
                className="block w-full text-left py-2.5 text-[13px] tracking-[0.12em] uppercase hover:opacity-65"
              >
                Polo, Social & Urban
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateSection('best-seller');
                }}
                className="block w-full text-left py-2.5 text-[13px] tracking-[0.12em] uppercase hover:opacity-65"
              >
                Mais Pedido no PIX
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSearch();
                }}
                className="block w-full text-left py-2.5 text-[13px] tracking-[0.12em] uppercase hover:opacity-65"
              >
                Buscar Peças
              </button>
            </div>
          </nav>
        </div>

        <div className="pt-5 border-t border-neutral-100 space-y-2 text-[11.5px] text-neutral-600">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenInfo('pedidos');
            }}
            className="block w-full text-left hover:text-black"
          >
            Meus Pedidos & Rastreio Delivery
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenInfo('historia');
            }}
            className="block w-full text-left hover:text-black"
          >
            Nossa História
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenInfo('trocas');
            }}
            className="block w-full text-left hover:text-black"
          >
            Trocas e Devoluções
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenBulkMedia();
            }}
            className="block w-full text-left font-medium text-[#111] pt-2 border-t border-neutral-100 hover:opacity-70"
          >
            Importar Mídia em Massa
          </button>
        </div>
      </aside>
    </div>
  );
}

/* ---------------- CART DRAWER ---------------- */
interface ConfirmedOrderSnapshot {
  orderNumber: string;
  items: CartItem[];
  paymentMethod: PaymentMethod;
  summary: CartSummary;
  customerName: string;
  deliveryAddress: string;
  whatsappUrl: string;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  catalog?: Product[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onOrderConfirmed?: (orderNumber: string) => void;
}

export function CartDrawer({
  open,
  items,
  catalog = CATALOG,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderConfirmed,
}: CartDrawerProps) {
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [customerName, setCustomerName] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrderSnapshot | null>(null);
  const [reserveSeconds, setReserveSeconds] = useState(598);

  React.useEffect(() => {
    if (!open || items.length === 0 || confirmedOrder) return;
    const timer = window.setInterval(() => {
      setReserveSeconds((prev) => (prev > 1 ? prev - 1 : 598));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, items.length, confirmedOrder]);

  const reserveMins = String(Math.floor(reserveSeconds / 60)).padStart(2, '0');
  const reserveSecs = String(reserveSeconds % 60).padStart(2, '0');

  const summary = useMemo(
    () => calculateCartSummary(items, appliedCoupon, paymentMethod),
    [items, appliedCoupon, paymentMethod],
  );

  if (!open) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateCoupon(couponInput);
    if (res.valid) {
      setAppliedCoupon(res.code);
      setCouponMessage(`${res.code}: ${res.label}`);
    } else {
      setAppliedCoupon('');
      setCouponMessage(res.error ?? 'Cupom inválido.');
    }
  };

  const handleCheckout = () => {
    const orderNumber = `AFK-${Math.floor(1000 + Math.random() * 9000)}`;
    const snapshotItems = [...items];
    const whatsappUrl = buildWhatsAppOrderUrl({
      orderNumber,
      items: snapshotItems,
      paymentMethod,
      summary,
      customerName,
      deliveryAddress,
    });
    setConfirmedOrder({
      orderNumber,
      items: snapshotItems,
      paymentMethod,
      summary,
      customerName,
      deliveryAddress,
      whatsappUrl,
    });
    onClearCart();
    onOrderConfirmed?.(orderNumber);
  };

  const freeProgress = Math.min(100, Math.round((summary.subtotal / 399) * 100));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Sacola de compras"
    >
      <div className="fixed inset-0 bg-black/45" onClick={onClose} />
      <aside className="relative z-10 w-full max-w-[420px] bg-white h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-100">
          <div>
            <h2 className="text-[12.5px] font-semibold tracking-[0.18em] uppercase">
              SUA SACOLA ({confirmedOrder ? confirmedOrder.summary.totalItems : summary.totalItems})
            </h2>
            <p className="text-[10.5px] font-semibold text-emerald-700 mt-0.5">
              Atacado a partir de 1 unidade · Meninos 2 a 12 anos
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              onClose();
            }}
            aria-label="Fechar sacola"
            className="p-1.5 text-neutral-600 hover:text-black"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scarcity Reservation Countdown + Free shipping progress bar */}
        {items.length > 0 && !confirmedOrder && (
          <>
            <div className="px-5 py-2 bg-red-50 border-b border-red-200 flex items-center justify-center gap-2 text-[11px] font-bold text-[#B91C1C]">
              <Clock className="w-3.5 h-3.5 shrink-0 animate-pulse" />
              <span>
                Reserva garantida por{' '}
                <span className="tabular-nums underline">
                  {reserveMins}:{reserveSecs}
                </span>{' '}
                · Últimas peças do lote de Natal!
              </span>
            </div>
            <div className="px-5 py-2.5 bg-[#fafafa] border-b border-neutral-100">
              <p className="text-[11.5px] text-[#333] text-center mb-1.5">
                {summary.freeShipping ? (
                  <span>
                    Você ganhou <strong>FRETE GRÁTIS</strong> para todo o Brasil!
                  </span>
                ) : (
                  <span>
                    Faltam <strong>{formatBRL(summary.remainingForFreeShipping)}</strong> para ganhar
                    Frete Grátis
                  </span>
                )}
              </p>
              <div className="w-full h-1 bg-neutral-200 overflow-hidden rounded-full">
                <div
                  className="h-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${freeProgress}%` }}
                />
              </div>
            </div>
          </>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {confirmedOrder ? (
            <div data-testid="order-approved-screen" className="py-4 space-y-4">
              {/* Green Approved Hero Banner */}
              <div className="rounded-2xl bg-emerald-600 text-white p-4 text-center shadow-sm">
                <div className="w-11 h-11 mx-auto rounded-full bg-white text-emerald-600 flex items-center justify-center mb-2 shadow-xs">
                  <Check className="w-6 h-6" strokeWidth={3} />
                </div>
                <span className="inline-block bg-emerald-700/90 border border-emerald-400/50 text-[10px] font-bold tracking-[0.14em] uppercase px-2.5 py-0.5 rounded-full">
                  ✓ PEDIDO APROVADO
                </span>
                <h3 className="text-[16px] font-bold tracking-[0.06em] uppercase mt-1.5">
                  Pedido #{confirmedOrder.orderNumber}
                </h3>
                <p className="text-[12px] text-emerald-50 mt-1 leading-snug">
                  Seu pedido já foi aprovado em nosso sistema e liberado para entrega rápida!
                </p>
              </div>

              {/* Delivery Status Tracker */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-3">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-emerald-800">
                  Status Delivery em Tempo Real
                </p>
                <div className="space-y-2.5 text-[12px]">
                  <div className="flex items-center gap-2.5 text-emerald-800 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>1. Pedido Aprovado ✓</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-emerald-800 font-semibold">
                    <PackageCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>2. Separação & Conferência OK ✓</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-emerald-900 font-bold bg-white border border-emerald-300 rounded-lg p-2">
                    <MotoboyIcon className="w-5 h-5 text-emerald-600 shrink-0 animate-pulse" />
                    <span>3. Pedido já saiu para rota com o motoboy</span>
                  </div>
                </div>
              </div>

              {/* Summary Card */}
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 text-[12px] space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-neutral-600">Pagamento:</span>
                  <span className="font-semibold text-right">
                    {getPaymentMethodLabel(confirmedOrder.paymentMethod)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-600">Itens aprovados:</span>
                  <span className="font-semibold">{confirmedOrder.summary.totalItems} unid.</span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-neutral-200 text-[14px] font-bold text-emerald-700">
                  <span>Total Aprovado</span>
                  <span>{formatBRL(confirmedOrder.summary.total)}</span>
                </div>
              </div>

              {/* Direct WhatsApp Redirect to 62993208226 */}
              <div className="space-y-2 pt-1">
                <a
                  href={confirmedOrder.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="whatsapp-confirm-link"
                  className="w-full min-h-[48px] px-3.5 py-3 rounded-full bg-[#25D366] text-white text-[11.5px] sm:text-[12px] font-bold tracking-[0.04em] uppercase flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(37,211,102,0.35)] hover:bg-[#1fb857] transition-colors"
                >
                  <WhatsAppGlyph className="w-5 h-5 shrink-0" />
                  <span className="whitespace-nowrap">Confirmar no WhatsApp {STORE_WHATSAPP_DISPLAY}</span>
                </a>
                <p className="text-[11px] text-center text-neutral-500 leading-snug">
                  Clique acima para enviar seu pedido pronto direto para nosso WhatsApp e confirmar
                  o horário da entrega.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(null);
                    onClose();
                  }}
                  className="w-full h-10 rounded-full border border-neutral-300 text-neutral-700 text-[11px] font-semibold tracking-[0.14em] uppercase hover:border-black hover:text-black transition-colors"
                >
                  CONTINUAR COMPRANDO
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="text-[13px] text-neutral-500">Sua sacola está vazia.</p>
              <button
                type="button"
                onClick={onClose}
                className="inline-block rounded-full border border-black px-6 py-2.5 text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-black hover:text-white transition-colors"
              >
                EXPLORAR CATÁLOGO (2 A 12 ANOS)
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <ul className="divide-y divide-neutral-100">
                {items.map((item) => {
                  const prodPos =
                    catalog.find((p) => p.id === item.productId)?.imagePosition ?? 'object-top';
                  const unitPrice = getUnitPriceForMethod(
                    item.price,
                    item.cardPrice,
                    paymentMethod,
                  );
                  return (
                    <li key={item.key} className="py-3.5 flex gap-3.5">
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className={`w-20 h-24 rounded-lg object-cover ${prodPos} bg-[#f5f3ef] shrink-0`}
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="inline-flex items-center gap-1 rounded bg-emerald-600 text-white text-[9.5px] font-bold uppercase tracking-wider px-1.5 py-0.5">
                              <Check className="w-2.5 h-2.5" strokeWidth={3} />
                              APROVADO
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`Remover ${item.name}`}
                              className="text-neutral-400 hover:text-black p-0.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-[12.5px] font-semibold text-[#1a1a1a] leading-snug">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-neutral-500 mt-0.5">
                            Tamanho: {item.size} anos · Cor: {item.color}
                          </p>
                        </div>

                        <div className="flex items-center justify-between mt-2.5">
                          <div className="inline-flex items-center border border-neutral-200 rounded h-8">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, -1)}
                              aria-label={`Diminuir quantidade de ${item.name}`}
                              className="w-7 h-full flex items-center justify-center text-neutral-600 hover:text-black"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center text-[12px] tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, 1)}
                              aria-label={`Aumentar quantidade de ${item.name}`}
                              className="w-7 h-full flex items-center justify-center text-neutral-600 hover:text-black"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="text-right tabular-nums">
                            <span className="block text-[13.5px] font-bold text-emerald-700">
                              {formatBRL(unitPrice * item.quantity)}
                            </span>
                            <span className="block text-[9.5px] text-neutral-500">
                              {paymentMethod === 'pix' ? 'Atacado PIX' : 'Cartão / Entrega'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Delivery quick info */}
              <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3 space-y-2">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#132642]">
                  Dados para Entrega & Confirmação
                </p>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Seu nome completo"
                    aria-label="Seu nome completo"
                    className="w-full h-9 pl-8 pr-3 bg-white border border-neutral-200 rounded-lg text-[12px] focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Cidade / Bairro / Rua para entrega"
                    aria-label="Endereço ou bairro para entrega"
                    className="w-full h-9 pl-8 pr-3 bg-white border border-neutral-200 rounded-lg text-[12px] focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && !confirmedOrder && (
          <div className="border-t border-neutral-200 p-4 sm:p-5 bg-[#fafafa] space-y-3">
            {/* Coupon */}
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <label htmlFor="cart-coupon" className="sr-only">
                Cupom de desconto
              </label>
              <input
                id="cart-coupon"
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Cupom (ex: PRIMEIRACOMPRA)"
                className="flex-1 h-9 px-3 bg-white border border-neutral-200 rounded-lg text-[12px] uppercase focus:outline-none focus:border-black"
              />
              <button
                type="submit"
                className="px-4 h-9 rounded-lg bg-neutral-900 text-white text-[10.5px] font-semibold tracking-[0.14em] uppercase hover:bg-black"
              >
                APLICAR
              </button>
            </form>
            {couponMessage && (
              <p className="text-[11px] text-[#333] font-medium">{couponMessage}</p>
            )}

            {/* Payment selector: PIX Atacado vs Cartão 6x vs Pagamento na Entrega (>= R$ 50) */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-500 mb-1.5">
                Escolha a forma de pagamento:
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('pix')}
                  className={`py-2 px-1.5 rounded-lg text-[10.5px] font-bold border leading-tight transition-colors ${
                    paymentMethod === 'pix'
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-emerald-500'
                  }`}
                >
                  <span className="block">PIX Atacado</span>
                  <span className="block text-[9px] font-normal opacity-90">
                    {formatBRL(summary.pixSubtotal)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`py-2 px-1.5 rounded-lg text-[10.5px] font-bold border leading-tight transition-colors ${
                    paymentMethod === 'card'
                      ? 'border-[#132642] bg-[#132642] text-white shadow-xs'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-[#132642]'
                  }`}
                >
                  <span className="block">Cartão 6x</span>
                  <span className="block text-[9px] font-normal opacity-90">
                    {formatBRL(summary.cardSubtotal)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('delivery')}
                  className={`py-2 px-1.5 rounded-lg text-[10.5px] font-bold border leading-tight transition-colors ${
                    paymentMethod === 'delivery'
                      ? 'border-[#132642] bg-[#132642] text-white shadow-xs'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-[#132642]'
                  }`}
                >
                  <span className="block">Na Entrega</span>
                  <span className="block text-[9px] font-normal opacity-90">
                    {formatBRL(summary.cardSubtotal)}
                  </span>
                </button>
              </div>
            </div>

            <div className="space-y-1 text-[12px] text-neutral-600 tabular-nums">
              <div className="flex justify-between">
                <span>Subtotal ({paymentMethod === 'pix' ? 'Atacado PIX' : 'Cartão / Entrega'})</span>
                <span>{formatBRL(summary.subtotal)}</span>
              </div>
              {summary.pixSavingsVsCard > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Economia no PIX Atacado</span>
                  <span>-{formatBRL(summary.pixSavingsVsCard)}</span>
                </div>
              )}
              {summary.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Cupom {appliedCoupon}</span>
                  <span>-{formatBRL(summary.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Frete</span>
                <span>
                  {summary.freeShipping ? 'Grátis' : formatBRL(summary.shippingCost)}
                </span>
              </div>
              <div className="flex justify-between text-[14.5px] font-bold text-black pt-1.5 border-t border-neutral-200">
                <span>Total</span>
                <span className="text-emerald-700">{formatBRL(summary.total)}</span>
              </div>
              {paymentMethod === 'card' && (
                <p className="text-[11px] text-neutral-500 text-right">
                  ou {summary.installmentText}
                </p>
              )}
              {paymentMethod === 'delivery' && (
                <p className="text-[11px] text-emerald-700 font-medium text-right">
                  ✓ Pague somente quando o entregador chegar (≥ R$ 50/peça)
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full h-12 rounded-full bg-emerald-600 text-white text-[12px] font-bold tracking-[0.1em] uppercase hover:bg-emerald-700 shadow-[0_4px_14px_rgba(5,150,105,0.32)] flex items-center justify-center gap-2 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Aprovar Pedido & Confirmar Entrega</span>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

/* ---------------- PRODUCT DETAIL MODAL ---------------- */
interface ProductModalProps {
  product: Product | null;
  initialColor?: string;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, color: string, quantity: number) => void;
}

export function ProductModal({
  product,
  initialColor,
  onClose,
  onAddToCart,
}: ProductModalProps) {
  const [size, setSize] = useState(product?.sizes[1] ?? product?.sizes[0] ?? '4');
  const [color, setColor] = useState(initialColor ?? product?.colors[0]?.name ?? 'Padrão');
  const [qty, setQty] = useState(1);
  const [approvedNow, setApprovedNow] = useState(false);

  React.useEffect(() => {
    if (product) {
      setSize(product.sizes[1] ?? product.sizes[0] ?? '4');
      setColor(initialColor ?? product.colors[0]?.name ?? 'Padrão');
      setQty(1);
      setApprovedNow(false);
    }
  }, [product, initialColor]);

  if (!product) return null;

  const cardPrice = getCardPriceForProduct(product.price, product.cardPrice);
  const rating = product.rating ?? 4.9;
  const soldCount = product.soldCount ?? 248;
  const scarcity = getProductScarcity(product);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="relative bg-white w-full max-w-[880px] max-h-[92vh] overflow-y-auto rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes do produto"
          className="sticky top-3 float-right mr-3 z-20 w-9 h-9 rounded-full bg-white/95 shadow text-black flex items-center justify-center hover:bg-black hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="bg-[#f3f0eb] aspect-[4/5] md:aspect-auto overflow-hidden relative">
            <img
              src={(product.gallery && product.gallery[0]) || product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover ${
                product.imagePosition ?? 'object-top'
              } ${product.cropBottomBadge ? 'origin-top scale-[1.16]' : ''}`}
            />
            {approvedNow && (
              <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-600 text-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider shadow">
                <Check className="w-3.5 h-3.5" strokeWidth={3} />
                PRODUTO APROVADO
              </div>
            )}
          </div>

          <div className="p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] bg-[#132642] text-white px-2 py-0.5 rounded">
                  Atacado 1+ Unidade
                </span>
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-neutral-500">
                  {product.category}
                </span>
              </div>

              <h3 className="text-[17px] sm:text-[19px] font-semibold tracking-[0.03em] text-[#1a1a1a] mt-2 leading-snug">
                {product.name}
              </h3>

              {/* Shopee Rating Row */}
              <div className="flex items-center gap-2 mt-1.5 text-[12px]">
                <span className="inline-flex items-center gap-1 font-bold text-[#EE4D2D]">
                  <Star className="w-3.5 h-3.5 fill-[#EE4D2D]" />
                  {rating.toFixed(1)}
                </span>
                <span className="text-neutral-300">|</span>
                <span className="text-neutral-600 font-medium">{soldCount}+ vendidos</span>
                <span className="text-neutral-300">|</span>
                <span className="text-emerald-700 font-semibold">2 a 12 anos</span>
              </div>

              {/* Dual Wholesale Pricing Box */}
              <div className="mt-3 p-3 rounded-xl border border-emerald-200 bg-emerald-50/70 space-y-1">
                <div className="flex items-baseline gap-2 tabular-nums flex-wrap">
                  {product.originalPrice && product.originalPrice > cardPrice && (
                    <span className="text-[12px] text-neutral-400 line-through">
                      {formatBRL(product.originalPrice)}
                    </span>
                  )}
                  <p className="text-[22px] font-bold text-emerald-700">
                    {formatBRL(product.price)}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                    <PixDiamondIcon className="w-2.5 h-2.5" />
                    Atacado no PIX (a partir de 1 unid.)
                  </span>
                </div>
                <p className="flex items-center gap-1.5 text-[11.5px] text-neutral-700 tabular-nums">
                  <MiniCardIcon className="w-3.5 h-3 shrink-0" />
                  <span>
                    Cartão (6x) ou Pagamento na Entrega:{' '}
                    <strong>{formatBRL(cardPrice)}</strong> ({calculateInstallmentText(cardPrice)})
                  </span>
                </p>
              </div>

              {/* Scarcity Urgency Alert */}
              <div className="mt-2.5 rounded-xl border border-red-200 bg-red-50/80 px-3 py-2 space-y-1">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#B91C1C]">
                  <span className="inline-flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 fill-red-500 text-red-600 shrink-0" />
                    {scarcity.viewersNow} pessoas vendo · Só {scarcity.remainingUnits} unid.!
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

              {/* Size (2 a 12 anos) */}
              <div className="mt-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] mb-2">
                  TAMANHO (2 A 12 ANOS):{' '}
                  <span className="text-emerald-700 font-bold">{size} anos</span>
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={`h-9 px-2 text-[11.5px] rounded-lg border transition-colors ${
                        size === s
                          ? 'bg-[#132642] text-white border-[#132642] font-semibold'
                          : 'bg-white text-black border-neutral-200 hover:border-black'
                      }`}
                    >
                      {s} anos
                    </button>
                  ))}
                </div>
              </div>

              {/* Color */}
              <div className="mt-4">
                <p className="text-[11px] uppercase tracking-[0.12em] mb-2">
                  COR: <span className="text-neutral-600 font-medium">{color}</span>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setColor(c.name)}
                      aria-label={`Selecionar cor ${c.name}`}
                      className={`w-6 h-6 rounded-full border border-neutral-300 ${
                        color === c.name ? 'ring-2 ring-offset-2 ring-[#132642]' : ''
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>

              <p className="mt-3.5 text-[12px] text-neutral-600 leading-relaxed">
                {product.description}
              </p>
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center border border-neutral-200 rounded-lg h-10">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Diminuir quantidade"
                    className="w-9 h-full flex items-center justify-center"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-[13px] tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                    aria-label="Aumentar quantidade"
                    className="w-9 h-full flex items-center justify-center"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#B91C1C]">
                  Restam {scarcity.remainingUnits} no Lote de Natal
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setApprovedNow(true);
                  onAddToCart(product, size, color, qty);
                  onClose();
                }}
                className={`w-full h-12 rounded-full text-white text-[12px] font-bold tracking-[0.1em] uppercase flex items-center justify-center gap-2 transition-colors ${
                  approvedNow
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-emerald-600 hover:bg-emerald-700 shadow-[0_4px_14px_rgba(5,150,105,0.3)]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>APROVAR PRODUTO & COMPRAR</span>
              </button>
            </div>
          </div>
        </div>

        {/* Full Shopee-style Reviews Block below Product Specs */}
        <div className="p-4 sm:p-6 border-t border-neutral-100">
          <ShopeeReviews product={product} />
        </div>
      </div>
    </div>
  );
}

/* ---------------- SEARCH MODAL ---------------- */
export function SearchModal({
  open,
  catalog = CATALOG,
  onClose,
  onSelectProduct,
}: {
  open: boolean;
  catalog?: Product[];
  onClose: () => void;
  onSelectProduct: (p: Product) => void;
}) {
  const [query, setQuery] = useState('');
  const results = useMemo(() => filterProducts(catalog, query), [catalog, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 pt-16 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Buscar produtos"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[640px] bg-white rounded-2xl p-5 shadow-2xl max-h-[78vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-neutral-200 pb-3">
          <Search className="w-4 h-4 text-neutral-500" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar conjuntos, kit atacado, dino, aranha, polo, moletom..."
            className="flex-1 text-[13.5px] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar busca"
            className="p-1 text-neutral-500 hover:text-black"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-3">
          {results.slice(0, 12).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                onClose();
                onSelectProduct(p);
              }}
              className="text-left group"
            >
              <div className="aspect-[4/5] rounded-lg bg-[#f4f1ec] overflow-hidden">
                <img
                  src={p.image}
                  alt={p.name}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover ${
                    p.imagePosition ?? 'object-top'
                  } transition-transform ${
                    p.cropBottomBadge
                      ? 'origin-top scale-[1.16] group-hover:scale-[1.2]'
                      : 'group-hover:scale-105'
                  }`}
                />
              </div>
              <p className="text-[12px] font-medium mt-1.5 truncate">{p.name}</p>
              <p className="text-[12px] font-bold text-emerald-700 tabular-nums">
                {formatBRL(p.price)} no PIX
              </p>
              <p className="text-[10.5px] text-neutral-500 tabular-nums">
                Cartão/Entrega: {formatBRL(getCardPriceForProduct(p.price, p.cardPrice))}
              </p>
            </button>
          ))}
          {results.length === 0 && (
            <p className="col-span-full text-center py-8 text-[13px] text-neutral-500">
              Nenhuma peça encontrada para "{query}".
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- INFO & ZOOM MODALS ---------------- */
export function InfoModal({
  topic,
  onClose,
}: {
  topic: 'pedidos' | 'historia' | 'trocas' | 'whatsapp' | null;
  onClose: () => void;
}) {
  if (!topic) return null;

  const content = {
    pedidos: {
      title: 'ACOMPANHAMENTO · ROTA MOTOBOY',
      body: `Na Afeto Kids, seu pedido entra em separação imediata e já sai para rota com nosso motoboy. Confirme ou acompanhe direto no nosso WhatsApp ${STORE_WHATSAPP_DISPLAY}.`,
    },
    historia: {
      title: 'AFETO KIDS · ATACADO 2 A 12 ANOS',
      body: 'Atendemos exclusivamente Moda Infantil Masculino para meninos de 2 a 12 anos, oferecendo preço real de atacado já a partir de 1 unidade no PIX (de R$ 34,99 a R$ 69,99) ou parcelamento em até 6x / pagamento na entrega a partir de R$ 50,00.',
    },
    trocas: {
      title: 'TROCAS E GARANTIA',
      body: 'Sua primeira troca de tamanho (entre 2 e 12 anos) é simples e rápida pelo nosso WhatsApp de atendimento.',
    },
    whatsapp: {
      title: `WHATSAPP OFICIAL ${STORE_WHATSAPP_DISPLAY}`,
      body: 'Fale direto conosco para aprovar seu pedido, tirar dúvidas sobre tamanhos de 2 a 12 anos ou combinar sua entrega tipo delivery com pagamento no PIX, Cartão ou na Entrega.',
    },
  }[topic];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative bg-white rounded-2xl max-w-[430px] w-full p-6 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela informativa"
          className="absolute top-3 right-3 p-1.5 text-neutral-500 hover:text-black"
        >
          <X className="w-4 h-4" />
        </button>
        <h3 className="text-[13px] font-bold tracking-[0.14em] uppercase">{content.title}</h3>
        <p className="text-[13px] text-neutral-600 leading-relaxed">{content.body}</p>
        <a
          href={`https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(
            'Olá! Vim do site Afeto Kids (Moda Infantil Masculino 2 a 12 anos) e gostaria de atendimento.',
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full h-11 rounded-full bg-[#25D366] text-white text-[12px] font-bold tracking-[0.08em] uppercase flex items-center justify-center gap-2 hover:bg-[#1fb857] transition-colors"
        >
          <WhatsAppGlyph className="w-4 h-4 shrink-0" />
          <span>Chamar no WhatsApp {STORE_WHATSAPP_DISPLAY}</span>
        </a>
        <button
          type="button"
          onClick={onClose}
          className="w-full h-10 rounded-full border border-neutral-300 text-neutral-700 text-[11px] font-semibold tracking-[0.14em] uppercase"
        >
          FECHAR
        </button>
      </div>
    </div>
  );
}

export function ZoomModal({
  image,
  onClose,
}: {
  image: { url: string; alt: string } | null;
  onClose: () => void;
}) {
  if (!image) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar ampliação"
        className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white text-black flex items-center justify-center"
      >
        <X className="w-5 h-5" />
      </button>
      <img
        src={image.url}
        alt={image.alt}
        referrerPolicy="no-referrer"
        className="max-h-[90vh] max-w-full object-contain"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}
