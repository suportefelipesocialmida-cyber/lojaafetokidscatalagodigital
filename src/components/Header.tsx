import React from 'react';
import { Menu, Search, ShoppingBag, Tag } from 'lucide-react';
import { LummiLogo } from './LummiIcons';

interface HeaderProps {
  isOverHero: boolean;
  cartCount: number;
  onOpenMenu: () => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onNavigateSection: (sectionId: string) => void;
}

const MARQUEE_ITEMS = [
  'ESPECIAL DE NATAL ATACADO · A PARTIR DE R$ 34,99 NO PIX (1+ UNIDADE)',
  'ÚLTIMAS UNIDADES DO LOTE DE NATAL · MENINOS 2 A 12 ANOS',
  'ENTREGA CONFIRMADA · DELIVERY RÁPIDO · WHATSAPP (62) 99320-8226',
  'CARTÃO 6X OU NA ENTREGA A PARTIR DE R$ 50,00 · CUPOM PRIMEIRACOMPRA',
];

const BULB_POSITIONS = [
  { x: 40, color: '#EF4444', cls: 'animate-xmas-bulb-a' },
  { x: 115, color: '#FACC15', cls: 'animate-xmas-bulb-b' },
  { x: 190, color: '#22C55E', cls: 'animate-xmas-bulb-a' },
  { x: 265, color: '#38BDF8', cls: 'animate-xmas-bulb-b' },
  { x: 340, color: '#EF4444', cls: 'animate-xmas-bulb-a' },
  { x: 415, color: '#FACC15', cls: 'animate-xmas-bulb-b' },
  { x: 490, color: '#22C55E', cls: 'animate-xmas-bulb-a' },
  { x: 565, color: '#38BDF8', cls: 'animate-xmas-bulb-b' },
  { x: 640, color: '#EF4444', cls: 'animate-xmas-bulb-a' },
  { x: 715, color: '#FACC15', cls: 'animate-xmas-bulb-b' },
  { x: 790, color: '#22C55E', cls: 'animate-xmas-bulb-a' },
  { x: 865, color: '#38BDF8', cls: 'animate-xmas-bulb-b' },
  { x: 940, color: '#EF4444', cls: 'animate-xmas-bulb-a' },
  { x: 1015, color: '#FACC15', cls: 'animate-xmas-bulb-b' },
  { x: 1090, color: '#22C55E', cls: 'animate-xmas-bulb-a' },
  { x: 1165, color: '#EF4444', cls: 'animate-xmas-bulb-b' },
];

function ChristmasHeaderOrnament() {
  return (
    <div
      aria-hidden="true"
      data-testid="christmas-header-ornament"
      className="pointer-events-none relative w-full h-[18px] overflow-hidden -mt-[1px] select-none"
    >
      <svg
        viewBox="0 0 1200 22"
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        {/* Subtle pine garland swags along top */}
        <path
          d="M0 1 Q75 11 150 2 Q225 11 300 2 Q375 11 450 2 Q525 11 600 2 Q675 11 750 2 Q825 11 900 2 Q975 11 1050 2 Q1125 11 1200 1"
          fill="none"
          stroke="#166534"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.88"
        />
        <path
          d="M0 3 Q75 13 150 4 Q225 13 300 4 Q375 13 450 4 Q525 13 600 4 Q675 13 750 4 Q825 13 900 4 Q975 13 1050 4 Q1125 13 1200 3"
          fill="none"
          stroke="#15803D"
          strokeWidth="1.2"
          strokeDasharray="3 5"
          opacity="0.7"
        />
        {/* Holly berries at left & right corners */}
        <g transform="translate(18, 5)">
          <ellipse cx="-4" cy="2" rx="4.5" ry="2.2" transform="rotate(-20 -4 2)" fill="#15803D" />
          <ellipse cx="4" cy="2" rx="4.5" ry="2.2" transform="rotate(20 4 2)" fill="#166534" />
          <circle cx="0" cy="4" r="2.2" fill="#DC2626" />
          <circle cx="-2.5" cy="5.5" r="1.9" fill="#EF4444" />
          <circle cx="2.5" cy="5.5" r="1.9" fill="#DC2626" />
        </g>
        <g transform="translate(1182, 5)">
          <ellipse cx="-4" cy="2" rx="4.5" ry="2.2" transform="rotate(-20 -4 2)" fill="#15803D" />
          <ellipse cx="4" cy="2" rx="4.5" ry="2.2" transform="rotate(20 4 2)" fill="#166534" />
          <circle cx="0" cy="4" r="2.2" fill="#DC2626" />
          <circle cx="-2.5" cy="5.5" r="1.9" fill="#EF4444" />
          <circle cx="2.5" cy="5.5" r="1.9" fill="#DC2626" />
        </g>
        {/* Twinkling fairy light bulbs */}
        {BULB_POSITIONS.map((b, i) => {
          const cy = i % 2 === 0 ? 11 : 13.5;
          return (
            <g key={b.x} className={b.cls} style={{ color: b.color }}>
              <rect x={b.x - 1.6} y={cy - 6} width="3.2" height="3" rx="0.6" fill="#1F2937" />
              <ellipse cx={b.x} cy={cy} rx="3.4" ry="4.8" fill={b.color} />
              <circle cx={b.x - 1} cy={cy - 1.4} r="1" fill="#FFFFFF" opacity="0.7" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function SantaSleighBackdrop() {
  return (
    <div
      aria-hidden="true"
      data-testid="christmas-santa-sleigh"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none z-0"
    >
      {/* Frosted winter sky snowflakes & curved sled tracks matching reference winter scene */}
      <svg
        viewBox="0 0 1200 68"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full block"
      >
        <defs>
          <linearGradient id="afeto-winter-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#CBE4FB" />
            <stop offset="55%" stopColor="#E5F3FF" />
            <stop offset="100%" stopColor="#F5FAFF" />
          </linearGradient>
          <linearGradient id="afeto-snow-track" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#94C5EC" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#94C5EC" stopOpacity="0.15" />
          </linearGradient>
        </defs>

        <rect width="1200" height="68" fill="url(#afeto-winter-sky)" />

        {/* Soft snow bank swells along bottom of header */}
        <path
          d="M0 54 Q180 42 360 52 T720 50 T1080 54 T1200 48 L1200 68 L0 68 Z"
          fill="#FFFFFF"
          fillOpacity="0.62"
        />

        {/* Sweeping ski/sled tracks in the snow */}
        <path
          d="M-20 46 Q240 58 520 44 T1020 49 T1220 44"
          fill="none"
          stroke="url(#afeto-snow-track)"
          strokeWidth="2"
          strokeDasharray="8 6"
        />
        <path
          d="M-20 51 Q240 63 520 49 T1020 54 T1220 49"
          fill="none"
          stroke="#A8D0F0"
          strokeWidth="1.3"
          strokeDasharray="6 7"
          opacity="0.7"
        />

        {/* Frosted pine branches tucked in left & right edges like the reference */}
        <g stroke="#8FB8D8" strokeWidth="1.3" strokeLinecap="round" opacity="0.65">
          <path d="M0 10 L26 22 M12 4 L28 16 M4 22 L20 26" />
          <path d="M1200 10 L1174 22 M1188 4 L1172 16 M1196 22 L1180 26" />
        </g>

        {/* Subtle falling snowflakes across winter sky */}
        <g fill="#FFFFFF" opacity="0.88">
          <circle cx="95" cy="14" r="1.8" />
          <circle cx="170" cy="28" r="1.3" />
          <circle cx="245" cy="11" r="2" />
          <circle cx="330" cy="36" r="1.4" />
          <circle cx="460" cy="16" r="1.7" />
          <circle cx="585" cy="10" r="1.5" />
          <circle cx="715" cy="22" r="2" />
          <circle cx="840" cy="12" r="1.6" />
          <circle cx="935" cy="32" r="1.4" />
          <circle cx="1040" cy="15" r="1.9" />
          <circle cx="1130" cy="25" r="1.4" />
        </g>
      </svg>

      {/* Animated Santa Claus on Sleigh pulled by Reindeer gliding across the header */}
      <div className="animate-santa-glide absolute bottom-[2px] md:bottom-[3px] left-0 flex items-center">
        <div className="animate-sleigh-bob flex items-center">
          <svg
            viewBox="0 0 184 52"
            className="w-[118px] md:w-[152px] h-auto"
          >
            {/* Trailing snow sparkles behind sleigh */}
            <circle cx="6" cy="40" r="1.8" fill="#FFFFFF" opacity="0.95" />
            <circle cx="14" cy="34" r="1.3" fill="#FFFFFF" opacity="0.8" />
            <circle cx="21" cy="43" r="1.5" fill="#FDE68A" opacity="0.9" />

            {/* Gift boxes stacked in rear of sleigh */}
            <rect x="28" y="18" width="11" height="10" rx="1.5" fill="#22C55E" />
            <rect x="32.5" y="18" width="2" height="10" fill="#FACC15" />
            <rect x="38" y="15" width="9" height="12" rx="1.5" fill="#3B82F6" />
            <rect x="41.5" y="15" width="2" height="12" fill="#FFFFFF" />

            {/* Santa Claus */}
            {/* Santa hat & white pom-pom */}
            <path d="M49 12 C51 4, 60 3, 63 11 Z" fill="#DC2626" />
            <circle cx="47.5" cy="10.5" r="2.2" fill="#FFFFFF" />
            <rect x="50" y="10.5" width="12.5" height="3" rx="1.5" fill="#FFFFFF" />
            {/* Santa face & fluffy white beard */}
            <circle cx="56.5" cy="16" r="4.2" fill="#FDBA74" />
            <path d="M52 17 C53 23, 61 23, 61.5 17 Z" fill="#FFFFFF" />
            {/* Santa red coat & arm */}
            <path d="M49 21 C50 18, 62 18, 63 29 L48 29 Z" fill="#DC2626" />
            <circle cx="65" cy="24" r="2" fill="#FFFFFF" />

            {/* Classic Red & Gold Sleigh */}
            <path
              d="M23 26 Q24 38 36 39 L67 39 Q74 39 76 30 L72 28 Q70 32 63 32 L33 27 Z"
              fill="#B91C1C"
              stroke="#F59E0B"
              strokeWidth="1.4"
            />
            {/* Gold Sleigh Runner */}
            <path
              d="M20 43 Q25 45 31 44 L73 44 Q81 44 82 37"
              fill="none"
              stroke="#D97706"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path d="M35 39 L34 44 M64 39 L65 44" stroke="#D97706" strokeWidth="2" />

            {/* Golden Reins connecting sleigh to both reindeer */}
            <path
              d="M65 24 Q90 28 112 22 L152 21"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="1.3"
              strokeLinecap="round"
            />

            {/* Back Reindeer */}
            <g transform="translate(96, 11)">
              {/* Legs */}
              <path d="M9 21 L4 30 M13 21 L12 31 M22 21 L26 30 M25 21 L30 28" stroke="#78350F" strokeWidth="2.1" strokeLinecap="round" />
              {/* Body & Neck */}
              <ellipse cx="17" cy="18" rx="10" ry="5.5" fill="#92400E" />
              <path d="M23 16 L28 9 L33 10 L31 15 L25 19 Z" fill="#92400E" />
              {/* Red festive collar */}
              <path d="M23 14 L27 17" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
              {/* Head & Antlers */}
              <ellipse cx="32" cy="10.5" rx="4.2" ry="3" fill="#B45309" />
              <path d="M29 8 L27 2 M28 5 L25 4 M31 8 L33 2 M32 5 L35 4" stroke="#451A03" strokeWidth="1.4" strokeLinecap="round" />
              <circle cx="35.8" cy="10.5" r="1.4" fill="#451A03" />
              {/* Tail */}
              <circle cx="6.5" cy="16" r="1.8" fill="#FEF3C7" />
            </g>

            {/* Lead Reindeer (Rudolph with glowing red nose!) */}
            <g transform="translate(136, 9)">
              {/* Bounding Legs */}
              <path d="M9 21 L3 29 M13 21 L11 31 M22 21 L28 28 M25 21 L32 26" stroke="#78350F" strokeWidth="2.1" strokeLinecap="round" />
              {/* Body & Neck */}
              <ellipse cx="17" cy="18" rx="10.2" ry="5.6" fill="#A16207" />
              <path d="M23 16 L28 9 L33 10 L31 15 L25 19 Z" fill="#A16207" />
              {/* Red collar + gold bell */}
              <path d="M23 14 L27 17" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="27.2" cy="17.5" r="1.6" fill="#FACC15" />
              {/* Head & Antlers */}
              <ellipse cx="32.5" cy="10.5" rx="4.3" ry="3.1" fill="#B45309" />
              <path d="M29 8 L27 1.5 M28 4.8 L24.5 3.8 M31.5 8 L33.5 1.5 M32.5 4.8 L35.5 3.8" stroke="#451A03" strokeWidth="1.4" strokeLinecap="round" />
              {/* Glowing Red Nose */}
              <circle cx="37" cy="10.5" r="2.2" fill="#EF4444" />
              <circle cx="36.5" cy="9.9" r="0.7" fill="#FFFFFF" opacity="0.85" />
              {/* Tail */}
              <circle cx="6.5" cy="16" r="1.8" fill="#FEF3C7" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}

export function Header({
  isOverHero,
  cartCount,
  onOpenMenu,
  onOpenCart,
  onOpenSearch,
  onNavigateSection,
}: HeaderProps) {
  return (
    <div className="fixed top-0 left-0 right-0 z-40 w-full overflow-x-clip">
      {/* Announcement Bar */}
      <div
        className={`h-[30px] overflow-hidden flex items-center border-b transition-colors duration-200 ${
          isOverHero
            ? 'bg-[#991B1B] text-white border-red-800/40'
            : 'bg-black text-white border-white/10'
        }`}
      >
        <div className="animate-lummi-marquee flex items-center text-[10.5px] font-medium tracking-[0.14em] uppercase whitespace-nowrap">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
            <span key={idx} className="inline-flex items-center gap-2 mx-6 shrink-0">
              <Tag
                className="w-3 h-3 shrink-0 text-amber-300"
                strokeWidth={1.8}
              />
              <span>{text}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Main Navigation Bar: transparent over hero at top, frosted winter Santa sleigh when scrolling down */}
      <header
        data-scrolled={!isOverHero ? 'true' : 'false'}
        className={`relative transition-colors duration-300 ${
          isOverHero
            ? 'bg-transparent text-white border-b border-transparent'
            : 'bg-[#DCEEFF] text-[#132642] border-b border-[#B7D7F4] shadow-[0_4px_14px_rgba(19,38,66,0.08)]'
        }`}
      >
        {!isOverHero && <SantaSleighBackdrop />}

        <div className="relative z-10 max-w-[1320px] mx-auto px-4 md:px-8 h-14 md:h-16 flex items-center justify-between gap-4">
          {/* Left: Hamburger + Desktop Links */}
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Abrir menu de navegação"
              className={`p-2 -ml-2 rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isOverHero
                  ? 'text-white hover:bg-white/10 focus-visible:outline-white'
                  : 'text-[#132642] hover:bg-white/60 focus-visible:outline-[#132642]'
              }`}
            >
              <Menu className="w-6 h-6" strokeWidth={1.8} />
            </button>

            <nav
              aria-label="Navegação principal"
              className={`hidden lg:flex items-center gap-5 text-[11px] font-semibold tracking-[0.15em] uppercase transition-colors ${
                isOverHero
                  ? 'text-white'
                  : 'text-[#132642] bg-[#E5F3FF]/90 px-3 py-1.5 rounded-full'
              }`}
            >
              <button
                type="button"
                onClick={() => onNavigateSection('colecoes')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  isOverHero ? 'hover:opacity-75' : 'hover:text-[#991B1B]'
                }`}
              >
                Coleções
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('mais-vendidos')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  isOverHero ? 'hover:opacity-75' : 'hover:text-[#991B1B]'
                }`}
              >
                Mais Vendidos
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('linha-basics')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  isOverHero ? 'hover:opacity-75' : 'hover:text-[#991B1B]'
                }`}
              >
                Polo &amp; Social
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('best-seller')}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  isOverHero ? 'hover:opacity-75' : 'hover:text-[#991B1B]'
                }`}
              >
                Mais Pedido PIX
              </button>
            </nav>
          </div>

          {/* Center: Signature Afeto Kids Wordmark + Festive Santa Hat Accent */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="Afeto Kids — Página inicial"
            className="relative lg:absolute lg:left-1/2 lg:-translate-x-1/2 flex items-center justify-center shrink-0"
          >
            {/* Mini Santa Hat perched neatly above the first letter */}
            <svg
              aria-hidden="true"
              viewBox="0 0 28 24"
              className="pointer-events-none absolute -top-2.5 -left-2.5 w-6 h-5 -rotate-12 drop-shadow-sm"
            >
              <path d="M5 17 C7 6, 17 2, 23 9 L19 17 Z" fill="#DC2626" />
              <circle cx="24" cy="10" r="2.6" fill="#FFFFFF" />
              <rect x="3" y="15.5" width="17" height="4.2" rx="2.1" fill="#FFFFFF" />
            </svg>
            <LummiLogo className="h-7 md:h-8 w-auto" />
          </a>

          {/* Right: Search (desktop) + Shopping Bag */}
          <div
            className={`flex items-center gap-2 transition-colors ${
              isOverHero
                ? ''
                : 'bg-[#E5F3FF]/90 rounded-full px-1.5 py-0.5'
            }`}
          >
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Buscar produtos"
              className={`hidden sm:inline-flex p-2 rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isOverHero
                  ? 'text-white hover:bg-white/10 focus-visible:outline-white'
                  : 'text-[#132642] hover:bg-white/60 focus-visible:outline-[#132642]'
              }`}
            >
              <Search className="w-5 h-5" strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Abrir sacola de compras (${cartCount} ${cartCount === 1 ? 'item' : 'itens'})`}
              className={`relative p-2 -mr-2 rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isOverHero
                  ? 'text-white hover:bg-white/10 focus-visible:outline-white'
                  : 'text-[#132642] hover:bg-white/60 focus-visible:outline-[#132642]'
              }`}
            >
              <ShoppingBag className="w-[22px] h-[22px]" strokeWidth={1.8} />
              {cartCount > 0 && (
                <span
                  data-testid="cart-badge"
                  className={`absolute top-1 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full text-[10px] font-semibold flex items-center justify-center tabular-nums ${
                    isOverHero
                      ? 'bg-white text-black'
                      : 'bg-[#132642] text-white'
                  }`}
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Festive Christmas Garland & Fairy Lights */}
        <ChristmasHeaderOrnament />
      </header>
    </div>
  );
}
