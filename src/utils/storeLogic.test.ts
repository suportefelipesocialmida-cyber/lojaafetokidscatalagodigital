import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatBRL,
  getCardPriceForProduct,
  getUnitPriceForMethod,
  getProductScarcity,
  calculateInstallmentText,
  validateCoupon,
  calculateCartSummary,
  validateLeadForm,
  filterProducts,
  buildWhatsAppOrderUrl,
  STORE_WHATSAPP_NUMBER,
  type Product,
  type CartItem,
} from './storeLogic';

test('formatBRL formats Brazilian currency with comma', () => {
  assert.equal(formatBRL(34.99), 'R$ 34,99');
  assert.equal(formatBRL(39.99), 'R$ 39,99');
  assert.equal(formatBRL(69.99), 'R$ 69,99');
  assert.equal(formatBRL(50), 'R$ 50,00');
  assert.equal(formatBRL(0), 'R$ 0,00');
});

test('wholesale PIX vs Card/Delivery pricing enforces >= R$ 50,00 for Card and Delivery', () => {
  assert.equal(getCardPriceForProduct(34.99), 50);
  assert.equal(getCardPriceForProduct(34.99, 45), 50);
  assert.equal(getCardPriceForProduct(39.99), 50);
  assert.equal(getCardPriceForProduct(49.99, 59.9), 59.9);
  assert.equal(getUnitPriceForMethod(34.99, 50, 'pix'), 34.99);
  assert.equal(getUnitPriceForMethod(34.99, 50, 'card'), 50);
  assert.equal(getUnitPriceForMethod(34.99, 50, 'delivery'), 50);
});

test('getProductScarcity returns bounded low-stock and live viewer counts', () => {
  const s = getProductScarcity({ id: 'regata-teia-aranha-014', stock: 5, soldCount: 446 });
  assert.ok(s.remainingUnits >= 2 && s.remainingUnits <= 9);
  assert.ok(s.viewersNow >= 7);
  assert.ok(s.soldPercent >= 86 && s.soldPercent <= 97);
});

test('installments match storefront display', () => {
  assert.equal(calculateInstallmentText(60), '6x de R$ 10,00 sem juros');
  assert.equal(calculateInstallmentText(89.9), '6x de R$ 14,98 sem juros');
});

test('calculateCartSummary switches cleanly between PIX wholesale and Card/Delivery', () => {
  const items: CartItem[] = [
    {
      key: 'kit-4-Anos-Verde',
      productId: 'kit-4-conjuntos',
      name: 'Kit 4 Conjuntos Safari & Dino',
      image: '/kit.webp',
      price: 69.99,
      cardPrice: 84.9,
      size: '6',
      color: 'Padrão',
      quantity: 2,
    },
  ];

  const pixSummary = calculateCartSummary(items, '', 'pix');
  assert.equal(pixSummary.subtotal, 139.98);
  assert.equal(pixSummary.pixSavingsVsCard, 29.82);

  const cardSummary = calculateCartSummary(items, '', 'card');
  assert.equal(cardSummary.subtotal, 169.8);
  assert.equal(cardSummary.pixSavingsVsCard, 0);

  const deliverySummary = calculateCartSummary(items, 'PRIMEIRACOMPRA', 'delivery');
  assert.equal(deliverySummary.subtotal, 169.8);
  assert.equal(deliverySummary.couponDiscount, 16.98);
});

test('coupon PRIMEIRACOMPRA and AFETOKIDS10 apply 10% off and check free shipping', () => {
  const valid = validateCoupon('afetokids10');
  assert.equal(valid.valid, true);
  assert.equal(valid.discountRate, 0.1);

  const summary = calculateCartSummary(
    [
      {
        key: 'dino-6-Verde Limão',
        productId: 'conjunto-dino',
        name: 'Conjunto Dino Tamanhos 2 a 12',
        image: '/dino.webp',
        price: 49.99,
        cardPrice: 59.9,
        size: '6',
        color: 'Verde Limão',
        quantity: 8,
      },
    ],
    'PRIMEIRACOMPRA',
    'pix',
  );

  assert.equal(summary.subtotal, 399.92);
  assert.equal(summary.couponDiscount, 39.99);
  assert.equal(summary.freeShipping, false); // 359.93 < 399 threshold
  assert.equal(summary.totalItems, 8);
});

test('buildWhatsAppOrderUrl targets 5562993208226 with approved status and delivery confirmation', () => {
  const items: CartItem[] = [
    {
      key: 'regata-4-Azul',
      productId: 'regata-surf',
      name: 'Conjunto Regata Surf',
      image: '/surf.webp',
      price: 39.99,
      cardPrice: 50,
      size: '4',
      color: 'Azul',
      quantity: 1,
    },
  ];
  const summary = calculateCartSummary(items, '', 'pix');
  const url = buildWhatsAppOrderUrl({
    orderNumber: 'AFK-7721',
    items,
    paymentMethod: 'pix',
    summary,
    customerName: 'Mariana Souza',
    deliveryAddress: 'Setor Bueno, Goiânia',
  });

  assert.ok(url.startsWith(`https://wa.me/${STORE_WHATSAPP_NUMBER}?text=`));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.match(decoded, /AFK-7721/);
  assert.match(decoded, /PEDIDO APROVADO/);
  assert.match(decoded, /Saiu para Entrega/);
  assert.match(decoded, /Conjunto Regata Surf/);
  assert.match(decoded, /PIX/);
  assert.match(decoded, /Mariana Souza/);
});

test('lead form validation enforces email, whatsapp, and consent', () => {
  assert.equal(validateLeadForm('', '62993208226', true).valid, false);
  assert.equal(validateLeadForm('mae@afetokids.com.br', '123', true).valid, false);
  assert.equal(validateLeadForm('mae@afetokids.com.br', '62993208226', false).valid, false);
  assert.equal(validateLeadForm('mae@afetokids.com.br', '(62) 99320-8226', true).valid, true);
});

test('filterProducts narrows by query and kids collection (2 a 12 anos)', () => {
  const sample: Product[] = [
    {
      id: '1',
      slug: 'dino',
      name: 'Conjunto Dino',
      price: 44.99,
      cardPrice: 54.9,
      image: '/a.webp',
      collection: 'VERAO',
      category: 'Verão Meninos',
      sizes: ['2', '4', '6', '8', '10', '12'],
      colors: [{ name: 'Verde', hex: '#4B8B3B' }],
      stock: 15,
      description: 'Algodão macio 2 a 12 anos',
      characteristics: [],
      composition: '100% Algodão',
    },
    {
      id: '2',
      slug: 'spider',
      name: 'Conjunto Aranha',
      price: 49.99,
      cardPrice: 59.9,
      image: '/b.webp',
      collection: 'TEMATICOS',
      category: 'Temáticos',
      sizes: ['2', '4', '6', '8', '10', '12'],
      colors: [{ name: 'Vermelho', hex: '#C81E1E' }],
      stock: 12,
      description: 'Moda infantil masculino',
      characteristics: [],
      composition: '100% Algodão',
    },
  ];
  assert.equal(filterProducts(sample, 'dino').length, 1);
  assert.equal(filterProducts(sample, '', 'TEMATICOS').length, 1);
});
