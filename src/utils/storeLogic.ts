export type CollectionKey = 'VERAO' | 'TEMATICOS' | 'BASICOS';
export type PaymentMethod = 'pix' | 'card' | 'delivery';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  sizeBought: string;
  comment: string;
  date: string;
  helpfulCount: number;
  verified: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  /** Preço de atacado no PIX (a partir de 1 unidade): R$ 34,99 a R$ 69,99 */
  price: number;
  /** Preço no Cartão ou Pagamento na Entrega (mínimo R$ 50,00) */
  cardPrice?: number;
  /** Referência de preço médio de varejo */
  originalPrice?: number;
  image: string;
  gallery?: string[];
  cropBottomBadge?: boolean;
  imagePosition?: string;
  collection?: CollectionKey;
  category: string;
  /** Faixa etária atendida: 2 até 12 anos */
  sizes: string[];
  colors: ProductColor[];
  stock: number;
  rating?: number;
  soldCount?: number;
  reviews?: ProductReview[];
  description: string;
  characteristics: string[];
  composition: string;
}

export interface ProductScarcity {
  remainingUnits: number;
  viewersNow: number;
  soldPercent: number;
  isCritical: boolean;
}

export function getProductScarcity(product: Pick<Product, 'id' | 'stock' | 'soldCount'>): ProductScarcity {
  const seed = product.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const cappedStock = Math.max(2, Math.min(product.stock, 9));
  const remainingUnits = product.stock <= 7 ? product.stock : 2 + (seed % 5);
  const viewersNow = 7 + (seed % 16);
  const soldPercent = 86 + (seed % 11);
  return {
    remainingUnits: Math.max(2, Math.min(cappedStock, remainingUnits)),
    viewersNow,
    soldPercent,
    isCritical: remainingUnits <= 4,
  };
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  image: string;
  /** Preço unitário no PIX (atacado) */
  price: number;
  /** Preço unitário no Cartão / Pagamento na Entrega (>= R$ 50,00) */
  cardPrice?: number;
  size: string;
  color: string;
  quantity: number;
}

export interface CouponResult {
  valid: boolean;
  code: string;
  discountRate: number;
  label: string;
  error?: string;
}

export interface CartSummary {
  subtotal: number;
  pixSubtotal: number;
  cardSubtotal: number;
  pixSavingsVsCard: number;
  couponDiscount: number;
  pixDiscount: number;
  shippingCost: number;
  freeShipping: boolean;
  remainingForFreeShipping: number;
  total: number;
  totalItems: number;
  installmentText: string;
}

export const FREE_SHIPPING_THRESHOLD = 399;
export const STANDARD_SHIPPING_COST = 24.9;
export const MIN_CARD_OR_DELIVERY_PRICE = 50;
export const STORE_WHATSAPP_NUMBER = '5562993208226';
export const STORE_WHATSAPP_DISPLAY = '(62) 99320-8226';

export function formatBRL(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  return `R$ ${safe.toFixed(2).replace('.', ',')}`;
}

/**
 * Garante que o preço no cartão ou pagamento na entrega seja sempre >= R$ 50,00.
 */
export function getCardPriceForProduct(pixPrice: number, explicitCardPrice?: number): number {
  if (typeof explicitCardPrice === 'number' && Number.isFinite(explicitCardPrice)) {
    return Math.max(MIN_CARD_OR_DELIVERY_PRICE, Math.round(explicitCardPrice * 100) / 100);
  }
  if (!Number.isFinite(pixPrice) || pixPrice <= 0) {
    return MIN_CARD_OR_DELIVERY_PRICE;
  }
  const scaled = Math.max(MIN_CARD_OR_DELIVERY_PRICE, pixPrice + 10);
  return Math.round(scaled * 100) / 100;
}

export function getUnitPriceForMethod(
  pixPrice: number,
  explicitCardPrice: number | undefined,
  paymentMethod: PaymentMethod,
): number {
  if (paymentMethod === 'pix') {
    return Number.isFinite(pixPrice) ? Math.max(0, Math.round(pixPrice * 100) / 100) : 0;
  }
  return getCardPriceForProduct(pixPrice, explicitCardPrice);
}

export function calculateInstallmentValue(price: number, count = 6): number {
  if (!Number.isFinite(price) || price <= 0 || count <= 0) return 0;
  return Math.round((price / count) * 100) / 100;
}

export function calculateInstallmentText(price: number, count = 6): string {
  return `${count}x de ${formatBRL(calculateInstallmentValue(price, count))} sem juros`;
}

export function calculatePixPrice(price: number, discountPercent = 5): number {
  if (!Number.isFinite(price) || price <= 0) return 0;
  return Math.round(price * (1 - discountPercent / 100) * 100) / 100;
}

export function validateCoupon(rawCode: string): CouponResult {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, code: '', discountRate: 0, label: '' };
  }
  if (
    normalized === 'PRIMEIRACOMPRA' ||
    normalized === 'AFETOKIDS10' ||
    normalized === 'AFETO10'
  ) {
    return {
      valid: true,
      code: normalized,
      discountRate: 0.1,
      label: '10% OFF aplicado',
    };
  }
  return {
    valid: false,
    code: normalized,
    discountRate: 0,
    label: '',
    error: 'Cupom inválido. Experimente PRIMEIRACOMPRA.',
  };
}

export function calculateShipping(amountAfterDiscount: number): {
  freeShipping: boolean;
  shippingCost: number;
  remainingForFreeShipping: number;
} {
  const safe = Math.max(0, amountAfterDiscount);
  if (safe === 0) {
    return {
      freeShipping: false,
      shippingCost: 0,
      remainingForFreeShipping: FREE_SHIPPING_THRESHOLD,
    };
  }
  if (safe >= FREE_SHIPPING_THRESHOLD) {
    return {
      freeShipping: true,
      shippingCost: 0,
      remainingForFreeShipping: 0,
    };
  }
  return {
    freeShipping: false,
    shippingCost: STANDARD_SHIPPING_COST,
    remainingForFreeShipping: Math.round((FREE_SHIPPING_THRESHOLD - safe) * 100) / 100,
  };
}

export function calculateCartSummary(
  items: CartItem[],
  couponCode = '',
  paymentMethod: PaymentMethod = 'pix',
): CartSummary {
  const pixSubtotal =
    Math.round(
      items.reduce(
        (acc, item) => acc + Math.max(0, item.price) * Math.max(1, item.quantity),
        0,
      ) * 100,
    ) / 100;

  const cardSubtotal =
    Math.round(
      items.reduce(
        (acc, item) =>
          acc +
          getCardPriceForProduct(item.price, item.cardPrice) * Math.max(1, item.quantity),
        0,
      ) * 100,
    ) / 100;

  const subtotal = paymentMethod === 'pix' ? pixSubtotal : cardSubtotal;
  const totalItems = items.reduce((acc, item) => acc + Math.max(1, item.quantity), 0);

  const coupon = validateCoupon(couponCode);
  const couponDiscount = coupon.valid
    ? Math.round(subtotal * coupon.discountRate * 100) / 100
    : 0;
  const afterCoupon = Math.max(0, Math.round((subtotal - couponDiscount) * 100) / 100);

  const pixSavingsVsCard =
    paymentMethod === 'pix'
      ? Math.max(0, Math.round((cardSubtotal - pixSubtotal) * 100) / 100)
      : 0;

  const shipping = calculateShipping(afterCoupon);
  const total = Math.round((afterCoupon + shipping.shippingCost) * 100) / 100;

  return {
    subtotal,
    pixSubtotal,
    cardSubtotal,
    pixSavingsVsCard,
    couponDiscount,
    pixDiscount: 0,
    shippingCost: shipping.shippingCost,
    freeShipping: shipping.freeShipping,
    remainingForFreeShipping: shipping.remainingForFreeShipping,
    total,
    totalItems,
    installmentText: calculateInstallmentText(total, 6),
  };
}

export function filterProducts(
  products: Product[],
  query: string,
  collection?: CollectionKey,
): Product[] {
  const q = query.trim().toLowerCase();
  return products.filter((product) => {
    if (collection && product.collection !== collection) return false;
    if (!q) return true;
    return (
      product.name.toLowerCase().includes(q) ||
      product.category.toLowerCase().includes(q) ||
      product.description.toLowerCase().includes(q)
    );
  });
}

export function validateLeadForm(
  email: string,
  whatsapp: string,
  consent: boolean,
): { valid: boolean; error?: string } {
  const cleanEmail = email.trim();
  const digits = whatsapp.replace(/\D/g, '');
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { valid: false, error: 'Informe um e-mail válido.' };
  }
  if (digits.length < 10) {
    return { valid: false, error: 'Informe um WhatsApp válido com DDD.' };
  }
  if (!consent) {
    return {
      valid: false,
      error: 'Confirme que deseja receber promoções e novidades.',
    };
  }
  return { valid: true };
}

export function getPaymentMethodLabel(method: PaymentMethod): string {
  if (method === 'pix') return 'PIX (Preço de Atacado a partir de 1 unid.)';
  if (method === 'card') return 'Cartão de Crédito (até 6x s/ juros)';
  return 'Pagamento na Entrega (Delivery)';
}

export function buildWhatsAppOrderUrl(params: {
  orderNumber: string;
  items: CartItem[];
  paymentMethod: PaymentMethod;
  summary: CartSummary;
  customerName?: string;
  deliveryAddress?: string;
}): string {
  const {
    orderNumber,
    items,
    paymentMethod,
    summary,
    customerName,
    deliveryAddress,
  } = params;

  const lines: string[] = [
    `*AFETO KIDS · MODA INFANTIL MASCULINO (2 a 12 ANOS)*`,
    `✅ *PEDIDO APROVADO:* #${orderNumber}`,
    `🚚 *STATUS:* Entrega Confirmada · Saiu para Entrega`,
    ``,
    `*Itens Aprovados (${summary.totalItems}):*`,
  ];

  items.forEach((item) => {
    const unit = getUnitPriceForMethod(item.price, item.cardPrice, paymentMethod);
    lines.push(
      `• ${item.quantity}x ${item.name} (Tam: ${item.size} anos | Cor: ${item.color}) — ${formatBRL(unit * item.quantity)}`,
    );
  });

  lines.push('');
  lines.push(`💳 *Forma de Pagamento:* ${getPaymentMethodLabel(paymentMethod)}`);
  if (summary.couponDiscount > 0) {
    lines.push(`🎟️ *Desconto Cupom:* -${formatBRL(summary.couponDiscount)}`);
  }
  lines.push(
    `📦 *Frete:* ${summary.freeShipping ? 'Grátis' : formatBRL(summary.shippingCost)}`,
  );
  lines.push(`💰 *TOTAL APROVADO:* ${formatBRL(summary.total)}`);

  if (customerName?.trim()) {
    lines.push(`👤 *Cliente:* ${customerName.trim()}`);
  }
  if (deliveryAddress?.trim()) {
    lines.push(`📍 *Endereço/Entrega:* ${deliveryAddress.trim()}`);
  }

  lines.push('');
  lines.push('Olá! Acabei de aprovar meu pedido no site Afeto Kids e gostaria de confirmar que está tudo ok para entrega.');

  return `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}
