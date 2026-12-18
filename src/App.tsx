import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, X } from 'lucide-react';
import {
  CAMPAIGN_BANNER_IMAGE,
  CATALOG,
  COLLECTION_TABS,
  DEFAULT_HERO_SLIDES,
  EYEWEAR_IDS,
  HERO_BANNER_IMAGE,
  type HeroSlide,
  LINHA_BASICS_IDS,
  LOOK_HOTSPOTS,
  MAIS_VENDIDOS_IDS,
  RESORT_CAROUSEL_IDS,
  STORY_VIDEOS,
  type StoryVideo,
  getProductById,
} from './data/catalog';
import { CartItem, CollectionKey, Product } from './utils/storeLogic';
import { Header } from './components/Header';
import { HeroBannerCarousel } from './components/HeroBannerCarousel';
import { ProductCard } from './components/ProductCard';
import { VideoStoriesCarousel } from './components/VideoStoriesCarousel';
import { BestSellerPdp } from './components/BestSellerPdp';
import { Footer } from './components/Footer';
import { WhatsAppGlyph } from './components/LummiIcons';
import {
  CartDrawer,
  InfoModal,
  MenuDrawer,
  ProductModal,
  SearchModal,
  ZoomModal,
} from './components/DrawersAndModals';
import { BulkMediaModal } from './components/BulkMediaModal';

function HorizontalProgressCarousel({
  products,
  approvedIds,
  onSelect,
  onQuickAdd,
  desktopCols = 4,
}: {
  products: Product[];
  approvedIds: Set<string>;
  onSelect: (p: Product) => void;
  onQuickAdd: (p: Product) => void;
  desktopCols?: 3 | 4;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0.28);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setProgress(1);
      return;
    }
    const ratio = el.scrollLeft / maxScroll;
    setProgress(0.25 + ratio * 0.75);
  };

  return (
    <div>
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className={`flex gap-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory px-4 md:px-8 lg:grid ${
          desktopCols === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
        } lg:gap-6 lg:overflow-visible`}
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="shrink-0 w-[72vw] sm:w-[44vw] md:w-[30vw] lg:w-auto snap-start"
          >
            <ProductCard
              product={product}
              isApproved={approvedIds.has(product.id)}
              onSelect={onSelect}
              onQuickAdd={onQuickAdd}
            />
          </div>
        ))}
      </div>

      {/* Subtle carousel progress indicator */}
      <div className="px-4 md:px-8 mt-4 lg:hidden">
        <div className="w-full h-[2px] bg-[#ececec] overflow-hidden">
          <div
            className="h-full bg-[#b5b5b5] transition-all duration-150"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [isOverHero, setIsOverHero] = useState(true);
  const [activeCollection, setActiveCollection] = useState<CollectionKey>('VERAO');
  const [showAllBestSellers, setShowAllBestSellers] = useState(false);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>('look-tubarao-becool');

  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [bulkMediaOpen, setBulkMediaOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [customProducts, setCustomProducts] = useState<Product[]>([]);
  const [customStories, setCustomStories] = useState<StoryVideo[]>([]);
  const [customHeroSlides, setCustomHeroSlides] = useState<HeroSlide[]>([]);

  const [selectedProduct, setSelectedProduct] = useState<{
    product: Product;
    color?: string;
  } | null>(null);
  const [zoomImage, setZoomImage] = useState<{ url: string; alt: string } | null>(null);
  const [infoTopic, setInfoTopic] = useState<
    'pedidos' | 'historia' | 'trocas' | 'whatsapp' | null
  >(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/catalog')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { products?: Product[]; stories?: StoryVideo[]; heroSlides?: HeroSlide[] } | null) => {
        if (cancelled || !data) return;
        if (Array.isArray(data.products)) setCustomProducts(data.products);
        if (Array.isArray(data.stories)) setCustomStories(data.stories);
        if (Array.isArray(data.heroSlides)) setCustomHeroSlides(data.heroSlides);
      })
      .catch(() => {
        // Storefront continues cleanly with bundled catalog
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const allProducts = useMemo(
    () => [...customProducts, ...CATALOG],
    [customProducts],
  );

  const allStories = useMemo(
    () => [...customStories, ...STORY_VIDEOS],
    [customStories],
  );

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('afetokids_cart');
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('afetokids_cart', JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const approvedProductIds = useMemo(
    () => new Set(cartItems.map((item) => item.productId)),
    [cartItems],
  );

  const lastOverHeroRef = useRef(true);
  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY < 160;
      if (lastOverHeroRef.current !== next) {
        lastOverHeroRef.current = next;
        setIsOverHero(next);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const totalCartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const collectionProducts = useMemo(
    () => allProducts.filter((p) => p.collection === activeCollection).slice(0, 8),
    [allProducts, activeCollection],
  );

  const resortProducts = useMemo(
    () => RESORT_CAROUSEL_IDS.map(getProductById),
    [],
  );

  const maisVendidosProducts = useMemo(() => {
    const base = [...customProducts, ...MAIS_VENDIDOS_IDS.map(getProductById)];
    if (!showAllBestSellers) return base;
    const seen = new Set(base.map((p) => p.id));
    const extras = allProducts.filter((p) => !seen.has(p.id));
    return [...base, ...extras];
  }, [customProducts, allProducts, showAllBestSellers]);

  const basicsProducts = useMemo(() => LINHA_BASICS_IDS.map(getProductById), []);
  const eyewearProducts = useMemo(() => EYEWEAR_IDS.map(getProductById), []);

  const activeHotspot =
    LOOK_HOTSPOTS.find((h) => h.id === activeHotspotId) ?? LOOK_HOTSPOTS[0];
  const lookProduct = getProductById(activeHotspot.productId);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  };

  const handleAddToCart = (
    product: Product,
    size = product.sizes[1] ?? product.sizes[0] ?? '4',
    color = product.colors[0]?.name ?? 'Padrão',
    quantity = 1,
  ) => {
    const key = `${product.id}-${size}-${color}`;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + quantity } : item,
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          image: (product.gallery && product.gallery[0]) || product.image,
          price: product.price,
          cardPrice: product.cardPrice,
          size,
          color,
          quantity,
        },
      ];
    });
    setCartOpen(true);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  return (
    <div id="top" className="min-h-screen w-full overflow-x-clip bg-white text-[#1a1a1a]">
      <Header
        isOverHero={isOverHero}
        cartCount={totalCartCount}
        onOpenMenu={() => setMenuOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onNavigateSection={scrollToSection}
      />

      <main className="w-full overflow-x-clip">
        {/* 1. HERO SECTION (Afeto Kids Moda Infantil Masculino 2 a 12 anos) */}
        <HeroBannerCarousel
          slides={customHeroSlides.length > 0 ? customHeroSlides : DEFAULT_HERO_SLIDES}
          onExploreCollection={() => {
            setActiveCollection('VERAO');
            scrollToSection('colecoes');
          }}
        />

        {/* 2. COLEÇÕES SECTION (Atacado a partir de 1 unidade · 2 a 12 anos) */}
        <section id="colecoes" className="cv-auto py-10 md:py-14 bg-[#f9f9f9]">
          <div className="max-w-[1280px] mx-auto">
            <div className="text-center px-4">
              <p className="text-[10.5px] font-bold tracking-[0.18em] uppercase text-emerald-700 mb-1">
                PREÇO DE ATACADO A PARTIR DE 1 UNIDADE · 2 A 12 ANOS
              </p>
              <h2 className="text-[12.5px] font-medium tracking-[0.22em] uppercase text-[#1a1a1a]">
                COLEÇÕES EM DESTAQUE
              </h2>
              <div className="w-7 h-[1.5px] bg-neutral-400 mx-auto mt-2.5" />
            </div>

            {/* Filter Tabs */}
            <div
              role="tablist"
              aria-label="Coleções Afeto Kids"
              className="flex flex-wrap items-center justify-center gap-2 sm:gap-5 mt-6 mb-7 px-3 sm:px-4"
            >
              {COLLECTION_TABS.map((tab) => {
                const active = activeCollection === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCollection(tab.key)}
                    className={`px-3.5 sm:px-5 py-2 rounded-full text-[10px] sm:text-[11px] tracking-[0.12em] sm:tracking-[0.18em] uppercase transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#132642] text-white font-semibold'
                        : 'bg-transparent text-[#555555] font-medium hover:text-black'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <HorizontalProgressCarousel
              products={collectionProducts}
              approvedIds={approvedProductIds}
              onSelect={(product) => setSelectedProduct({ product })}
              onQuickAdd={(product) => handleAddToCart(product)}
              desktopCols={collectionProducts.length <= 3 ? 3 : 4}
            />
          </div>
        </section>

        {/* 5. MID-PAGE CAMPAIGN BANNER + URBAN/SOCIAL CAROUSEL */}
        <section className="cv-auto py-6 md:py-10 bg-white">
          <div className="max-w-[1280px] mx-auto">
            <div className="relative w-full max-w-[780px] mx-auto aspect-[16/11] sm:aspect-[16/9] overflow-hidden mb-5 md:mb-8 bg-[#f4efe8] rounded-xl">
              <img
                src={CAMPAIGN_BANNER_IMAGE}
                alt="Coleção Afeto Kids — Kits Atacado 2 a 12 anos"
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-top block"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-5 sm:bottom-7 px-5 sm:px-8 flex flex-col items-center text-center text-white">
                <span className="text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-white/95 font-semibold">
                  Afeto Kids · Meninos 2 a 12 anos · Atacado 1+ Unid.
                </span>
                <p className="mt-1 font-['Playfair_Display',serif] italic text-[24px] sm:text-[32px] leading-tight">
                  Kits & Conjuntos Premium
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setSelectedProduct({ product: getProductById('kit-3-looks-urban-cargo-093') })
                }
                aria-label="Explorar Kit 3 Looks Urban Calça Cargo"
                className="absolute inset-0 w-full h-full cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
              />
            </div>

            <HorizontalProgressCarousel
              products={resortProducts}
              approvedIds={approvedProductIds}
              onSelect={(product) => setSelectedProduct({ product })}
              onQuickAdd={(product) => handleAddToCart(product)}
              desktopCols={3}
            />
          </div>
        </section>

        {/* 6. MAIS VENDIDOS SECTION (FULL DRIVE CATALOG WITH SHOW MORE) */}
        <section id="mais-vendidos" className="cv-auto py-10 md:py-14 bg-white">
          <div className="max-w-[1280px] mx-auto px-4 md:px-8">
            <div className="text-center mb-7">
              <p className="text-[10.5px] font-bold tracking-[0.18em] uppercase text-[#B91C1C] mb-1">
                LOTE DE NATAL LIMITADO · PIX ATACADO R$ 34,99 A R$ 69,99 · CARTÃO/ENTREGA DESDE R$ 50
              </p>
              <h2 className="text-[12.5px] font-medium tracking-[0.22em] uppercase text-[#1a1a1a]">
                CATÁLOGO COMPLETO · MAIS VENDIDOS
              </h2>
              <div className="w-7 h-[1.5px] bg-neutral-400 mx-auto mt-2.5" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 md:gap-6">
              {maisVendidosProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isApproved={approvedProductIds.has(product.id)}
                  compact
                  onSelect={(p) => setSelectedProduct({ product: p })}
                  onQuickAdd={(p) => handleAddToCart(p)}
                />
              ))}
            </div>

            <div className="text-center mt-8">
              <button
                type="button"
                onClick={() => setShowAllBestSellers((v) => !v)}
                className="inline-flex items-center justify-center min-h-[44px] rounded-full border-2 border-[#132642] bg-white px-9 py-2.5 text-[12px] font-semibold tracking-[0.12em] uppercase text-[#132642] shadow-[0_3px_0_#4FB5DF] hover:-translate-y-0.5 hover:bg-[#132642] hover:text-white hover:shadow-[0_4px_0_#F7D131] active:translate-y-0 transition-all duration-200"
              >
                {showAllBestSellers
                  ? 'Ver Menos'
                  : `Ver Todos os ${allProducts.length} Produtos do Catálogo`}
              </button>
            </div>
          </div>
        </section>

        {/* 6. VIDEO STORIES CAROUSEL (Mid-page below catalog products) */}
        <VideoStoriesCarousel
          stories={allStories}
          products={allProducts}
          onShopProduct={(product) => setSelectedProduct({ product })}
        />

        {/* 7. COMPRE O LOOK SECTION */}
        <section id="compre-o-look" className="cv-auto py-8 md:py-14 bg-white">
          <div className="max-w-[1280px] mx-auto md:px-8">
            <div className="lg:grid lg:grid-cols-12 lg:gap-10 lg:items-center">
              {/* Editorial Look Photo with Interactive Hotspots */}
              <div className="min-w-0 lg:col-span-7 relative overflow-hidden bg-[#eeebe6]">
                <img
                  src={HERO_BANNER_IMAGE}
                  alt="Compre o Look — Conjuntos Verão Afeto Kids"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto block"
                />

                {LOOK_HOTSPOTS.map((spot) => {
                  const isActive = activeHotspotId === spot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() =>
                        setActiveHotspotId(isActive ? null : spot.id)
                      }
                      aria-label={spot.label}
                      aria-pressed={isActive}
                      style={{
                        left: `${spot.xPercent}%`,
                        top: `${spot.yPercent}%`,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-transform hover:scale-110 ${
                        isActive
                          ? 'bg-white text-black ring-4 ring-white/40'
                          : 'bg-white/90 text-black'
                      }`}
                    >
                      {isActive ? (
                        <X className="w-3.5 h-3.5" strokeWidth={2} />
                      ) : (
                        <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Linked Look Product Card */}
              <div className="min-w-0 lg:col-span-5 pt-8 pb-4 px-5 md:px-0">
                <div className="text-center mb-6">
                  <h2 className="text-[12.5px] font-medium tracking-[0.22em] uppercase text-[#1a1a1a]">
                    COMPRE O LOOK
                  </h2>
                  <div className="w-7 h-[1.5px] bg-neutral-400 mx-auto mt-2.5" />
                </div>

                <div className="max-w-[300px] mx-auto">
                  <ProductCard
                    product={lookProduct}
                    isApproved={approvedProductIds.has(lookProduct.id)}
                    onSelect={(p) =>
                      setSelectedProduct({
                        product: p,
                        color: activeHotspot.color,
                      })
                    }
                    onQuickAdd={(p) =>
                      handleAddToCart(p, p.sizes[1] ?? p.sizes[0], activeHotspot.color, 1)
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. POLO, SOCIAL & MOLETOM SECTION */}
        <section id="linha-basics" className="cv-auto py-10 md:py-14 bg-[#f9f9f9]">
          <div className="max-w-[1280px] mx-auto">
            <div className="text-center px-4 mb-7">
              <h2 className="text-[12.5px] font-medium tracking-[0.22em] uppercase text-[#1a1a1a]">
                POLO, SOCIAL & MOLETOM (2 A 12 ANOS)
              </h2>
              <div className="w-7 h-[1.5px] bg-neutral-400 mx-auto mt-2.5" />
            </div>

            <HorizontalProgressCarousel
              products={basicsProducts}
              approvedIds={approvedProductIds}
              onSelect={(product) => setSelectedProduct({ product })}
              onQuickAdd={(product) => handleAddToCart(product)}
              desktopCols={4}
            />
          </div>
        </section>

        {/* 9. BEST SELLER INLINE PDP */}
        <BestSellerPdp
          onAddToCart={handleAddToCart}
          onZoomImage={(url, alt) => setZoomImage({ url, alt })}
          isApproved={approvedProductIds.has('kit-4-conjuntos-safari-dino-051')}
        />

        {/* 10. VITRINE KIDS SECTION */}
        <section id="vitrine-dezembro" className="cv-auto py-10 md:py-14 bg-white border-t border-neutral-100">
          <div className="max-w-[1280px] mx-auto">
            <div className="text-center px-4 mb-7">
              <h2 className="text-[12.5px] font-medium tracking-[0.22em] uppercase text-[#1a1a1a]">
                VITRINE ATACADO KIDS
              </h2>
              <div className="w-7 h-[1.5px] bg-neutral-400 mx-auto mt-2.5" />
            </div>

            <HorizontalProgressCarousel
              products={eyewearProducts}
              approvedIds={approvedProductIds}
              onSelect={(product) => setSelectedProduct({ product })}
              onQuickAdd={(product) => handleAddToCart(product)}
              desktopCols={3}
            />
          </div>
        </section>
      </main>

      {/* 11. NEWSLETTER + FABRICS BANNER + FOOTER */}
      <Footer
        onOpenInfo={setInfoTopic}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenBulkMedia={() => setBulkMediaOpen(true)}
      />

      {/* 12. FLOATING WHATSAPP ACTION BUTTON */}
      <button
        type="button"
        onClick={() => setInfoTopic('whatsapp')}
        aria-label="Atendimento via WhatsApp (62) 99320-8226"
        className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-30 w-14 h-14 rounded-full bg-[#25D366] text-white shadow-[0_6px_20px_rgba(37,211,102,0.38)] flex items-center justify-center hover:scale-105 transition-transform"
      >
        <WhatsAppGlyph className="w-7 h-7" />
      </button>

      {/* MODALS & DRAWERS */}
      <MenuDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigateSection={scrollToSection}
        onSelectCollection={setActiveCollection}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenBulkMedia={() => setBulkMediaOpen(true)}
        onOpenInfo={setInfoTopic}
      />
      <CartDrawer
        open={cartOpen}
        items={cartItems}
        catalog={allProducts}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />
      <ProductModal
        product={selectedProduct?.product ?? null}
        initialColor={selectedProduct?.color}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />
      <SearchModal
        open={searchOpen}
        catalog={allProducts}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(p) => setSelectedProduct({ product: p })}
      />
      <BulkMediaModal
        open={bulkMediaOpen}
        adminToken={adminToken}
        onSetAdminToken={setAdminToken}
        customProducts={customProducts}
        customStories={customStories}
        customHeroSlides={customHeroSlides}
        allProducts={allProducts}
        onClose={() => setBulkMediaOpen(false)}
        onCatalogUpdated={(next) => {
          setCustomProducts(next.products);
          setCustomStories(next.stories);
          setCustomHeroSlides(next.heroSlides ?? []);
        }}
      />
      <InfoModal topic={infoTopic} onClose={() => setInfoTopic(null)} />
      <ZoomModal image={zoomImage} onClose={() => setZoomImage(null)} />
    </div>
  );
}
