import React, { useState } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronUp, Instagram, MessageCircle } from 'lucide-react';
import { LummiWaveEmblem } from './LummiIcons';
import { FABRICS_BANNER_IMAGE } from '../data/catalog';
import { validateLeadForm } from '../utils/storeLogic';

interface FooterProps {
  onOpenInfo: (topic: 'pedidos' | 'historia' | 'trocas' | 'whatsapp') => void;
  onOpenSearch: () => void;
  onOpenBulkMedia?: () => void;
}

export function Footer({ onOpenInfo, onOpenSearch, onOpenBulkMedia }: FooterProps) {
  const [communityEmail, setCommunityEmail] = useState('');
  const [communityWhatsapp, setCommunityWhatsapp] = useState('');
  const [communityConsent, setCommunityConsent] = useState(false);
  const [communityError, setCommunityError] = useState<string | null>(null);
  const [communitySubmitted, setCommunitySubmitted] = useState(false);

  const [footerNewsletterEmail, setFooterNewsletterEmail] = useState('');
  const [footerSubscribed, setFooterSubscribed] = useState(false);

  const [openInfo, setOpenInfo] = useState(false);
  const [openAtendimento, setOpenAtendimento] = useState(false);
  const [openPromessa, setOpenPromessa] = useState(true);

  const handleCommunitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateLeadForm(communityEmail, communityWhatsapp, communityConsent);
    if (!check.valid) {
      setCommunityError(check.error ?? 'Preencha os campos obrigatórios.');
      return;
    }
    setCommunityError(null);
    setCommunitySubmitted(true);
  };

  const handleFooterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!footerNewsletterEmail.trim().includes('@')) return;
    setFooterSubscribed(true);
  };

  return (
    <>
      {/* Community Signup Section (in place of pre-banner Newsletter) */}
      <section id="comunidade" className="cv-auto py-10 md:py-12 px-5 bg-white">
        <div className="max-w-[400px] mx-auto">
          {!communitySubmitted ? (
            <form onSubmit={handleCommunitySubmit} noValidate>
              <h2 className="text-[15.5px] leading-[1.35] font-semibold tracking-[0.12em] uppercase text-[#111111] mb-5">
                JUNTE-SE À NOSSA COMUNIDADE.
                <br />
                NÃO PERCA AS MELHORES PROMOÇÕES!
              </h2>

              <div className="space-y-3.5">
                <div>
                  <label htmlFor="community-email" className="sr-only">
                    E-mail
                  </label>
                  <input
                    id="community-email"
                    type="email"
                    required
                    value={communityEmail}
                    onChange={(e) => setCommunityEmail(e.target.value)}
                    placeholder="E-mail*"
                    className="w-full h-12 px-3.5 rounded-[5px] border border-[#d4d4d4] text-[13.5px] text-[#1a1a1a] placeholder:text-[#737373] focus:outline-none focus:border-black transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="community-whatsapp" className="sr-only">
                    WhatsApp
                  </label>
                  <input
                    id="community-whatsapp"
                    type="tel"
                    required
                    value={communityWhatsapp}
                    onChange={(e) => setCommunityWhatsapp(e.target.value)}
                    placeholder="WhatsApp*"
                    className="w-full h-12 px-3.5 rounded-[5px] border border-[#d4d4d4] text-[13.5px] text-[#1a1a1a] placeholder:text-[#737373] focus:outline-none focus:border-black transition-colors"
                  />
                </div>

                <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={communityConsent}
                    onChange={(e) => setCommunityConsent(e.target.checked)}
                    className="mt-0.5 w-[18px] h-[18px] rounded-[3px] border border-neutral-600 accent-black shrink-0"
                  />
                  <span className="text-[11.5px] leading-[1.35] text-[#2a2a2a]">
                    Deseja receber promoções e novidades através dos nossos canais de comunicação?*
                  </span>
                </label>

                {communityError && (
                  <p role="alert" className="text-[12px] text-red-700 font-medium">
                    {communityError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full h-12 mt-1 bg-black text-white text-[12px] font-semibold tracking-[0.16em] uppercase hover:bg-neutral-800 transition-colors"
                >
                  ENVIAR
                </button>
              </div>
            </form>
          ) : (
            <div className="py-4 text-center space-y-3">
              <div className="w-10 h-10 mx-auto rounded-full bg-black text-white flex items-center justify-center">
                <Check className="w-5 h-5" />
              </div>
              <h2 className="text-[14px] font-semibold tracking-[0.12em] uppercase text-[#111111]">
                BEM-VINDO À AFETO KIDS
              </h2>
              <p className="text-[12.5px] text-neutral-600 leading-relaxed">
                Cadastro confirmado. Utilize o cupom{' '}
                <strong className="text-black">PRIMEIRACOMPRA</strong> na sacola para 10% OFF.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Editorial Fabrics Banner */}
      <div className="cv-auto relative w-full h-[180px] sm:h-[240px] md:h-[300px] overflow-hidden bg-neutral-200">
        <img
          src={FABRICS_BANNER_IMAGE}
          alt="Tecidos 100% algodão macio Afeto Kids"
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/20 flex flex-col items-center justify-center text-white px-4">
          <LummiWaveEmblem className="w-16 h-8 drop-shadow" />
          <p className="mt-1.5 text-[10.5px] tracking-[0.24em] uppercase font-medium drop-shadow-sm">
            Afeto Kids · 100% Algodão
          </p>
        </div>
      </div>

      {/* Main Gray Footer */}
      <footer className="cv-auto bg-[#f2f2f2] text-[#1a1a1a] pt-10 pb-12 px-5 md:px-10">
        <div className="max-w-[1280px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10">
            {/* Newsletter Left Column */}
            <div className="md:col-span-4">
              <h3 className="text-[12px] font-medium tracking-[0.18em] uppercase mb-3">
                NEWSLETTER
              </h3>
              <p className="text-[12.5px] text-[#555555] leading-relaxed mb-4">
                Cadastre-se para receber ofertas especiais, brindes e promoções imperdíveis.
              </p>

              {!footerSubscribed ? (
                <form
                  onSubmit={handleFooterSubmit}
                  className="flex items-center border-b border-neutral-400 pb-2"
                >
                  <label htmlFor="newsletter-footer" className="sr-only">
                    Informe seu e-mail no rodapé
                  </label>
                  <input
                    id="newsletter-footer"
                    type="email"
                    required
                    value={footerNewsletterEmail}
                    onChange={(e) => setFooterNewsletterEmail(e.target.value)}
                    placeholder="Informe seu e-mail"
                    className="flex-1 bg-transparent text-[12.5px] text-[#1a1a1a] placeholder:text-neutral-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Enviar e-mail para newsletter"
                    className="p-1 text-neutral-700 hover:text-black transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
                  </button>
                </form>
              ) : (
                <p className="text-[12px] font-medium text-[#1a1a1a] py-1">
                  Obrigado por se cadastrar na Afeto Kids!
                </p>
              )}
            </div>

            {/* Accordion / Columns */}
            <div className="md:col-span-8 divide-y divide-neutral-300 border-t border-b border-neutral-300 md:border-none md:divide-y-0 md:grid md:grid-cols-3 md:gap-8">
              {/* INFORMAÇÕES */}
              <div>
                <button
                  type="button"
                  onClick={() => setOpenInfo((v) => !v)}
                  aria-expanded={openInfo}
                  className="w-full py-4 md:py-0 md:mb-3 flex items-center justify-between text-[11.5px] font-medium tracking-[0.16em] uppercase text-left"
                >
                  <span>INFORMAÇÕES</span>
                  <span className="md:hidden">
                    {openInfo ? (
                      <ChevronUp className="w-4 h-4 text-neutral-600" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-neutral-600" />
                    )}
                  </span>
                </button>
                <ul
                  className={`pb-4 md:pb-0 space-y-2 text-[12.5px] text-[#555555] ${
                    openInfo ? 'block' : 'hidden md:block'
                  }`}
                >
                  <li>
                    <button
                      type="button"
                      onClick={() => onOpenInfo('pedidos')}
                      className="hover:text-black transition-colors"
                    >
                      Meus Pedidos
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onOpenInfo('historia')}
                      className="hover:text-black transition-colors"
                    >
                      Nossa História
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onOpenInfo('trocas')}
                      className="hover:text-black transition-colors"
                    >
                      Trocas e Devoluções
                    </button>
                  </li>
                </ul>
              </div>

              {/* ATENDIMENTO */}
              <div>
                <button
                  type="button"
                  onClick={() => setOpenAtendimento((v) => !v)}
                  aria-expanded={openAtendimento}
                  className="w-full py-4 md:py-0 md:mb-3 flex items-center justify-between text-[11.5px] font-medium tracking-[0.16em] uppercase text-left"
                >
                  <span>ATENDIMENTO</span>
                  <span className="md:hidden">
                    {openAtendimento ? (
                      <ChevronUp className="w-4 h-4 text-neutral-600" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-neutral-600" />
                    )}
                  </span>
                </button>
                <div
                  className={`pb-4 md:pb-0 space-y-1.5 text-[12.5px] text-[#555555] ${
                    openAtendimento ? 'block' : 'hidden md:block'
                  }`}
                >
                  <p>Atendimento Rápido · Segunda a Sábado</p>
                  <p>WhatsApp: (62) 99320-8226</p>
                  <a
                    href="https://wa.me/5562993208226"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block underline font-medium text-[#1a1a1a] hover:opacity-70"
                  >
                    Confirmar Pedido no WhatsApp
                  </a>
                </div>
              </div>

              {/* NOSSA PROMESSA */}
              <div>
                <button
                  type="button"
                  onClick={() => setOpenPromessa((v) => !v)}
                  aria-expanded={openPromessa}
                  className="w-full py-4 md:py-0 md:mb-3 flex items-center justify-between text-[11.5px] font-medium tracking-[0.16em] uppercase text-left"
                >
                  <span>NOSSA PROMESSA</span>
                  <span className="md:hidden">
                    {openPromessa ? (
                      <ChevronUp className="w-4 h-4 text-neutral-600" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-neutral-600" />
                    )}
                  </span>
                </button>
                <div
                  className={`pb-4 md:pb-0 space-y-3 text-[12px] leading-[1.6] text-[#555555] ${
                    openPromessa ? 'block' : 'hidden md:block'
                  }`}
                >
                  <p>
                    Na Afeto Kids — Moda Infantil Masculino, você compra com{' '}
                    <strong>preço de atacado a partir de 1 unidade</strong> (R$ 34,99 a R$ 69,99 no
                    PIX, ou Cartão / Pagamento na Entrega a partir de R$ 50,00).
                  </p>
                  <p>
                    Atendemos exclusivamente meninos de <strong>2 a 12 anos</strong> com malha 100%
                    algodão macio, pedidos aprovados na hora e entrega confirmada tipo delivery.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Social Row */}
          <div className="mt-8 pt-6 border-t border-neutral-200/80">
            <h4 className="text-[12px] font-medium tracking-[0.18em] uppercase mb-3">
              ATENDIMENTO
            </h4>
            <div className="flex items-center gap-4 text-[#4a4a4a]">
              <button
                type="button"
                onClick={() => onOpenInfo('historia')}
                aria-label="Instagram Afeto Kids"
                className="hover:text-black transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenInfo('whatsapp')}
                aria-label="WhatsApp Afeto Kids"
                className="hover:text-black transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bottom Legal Links */}
          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10.5px] tracking-[0.14em] uppercase text-[#777777]">
            <span>© AFETO KIDS 2026</span>
            <button
              type="button"
              onClick={() => onOpenInfo('pedidos')}
              className="hover:text-black transition-colors"
            >
              MEUS PEDIDOS
            </button>
            <button
              type="button"
              onClick={() => onOpenInfo('historia')}
              className="hover:text-black transition-colors"
            >
              NOSSA HISTÓRIA
            </button>
            <button
              type="button"
              onClick={() => onOpenInfo('trocas')}
              className="hover:text-black transition-colors"
            >
              TROCAS E DEVOLUÇÕES
            </button>
            <button
              type="button"
              onClick={onOpenSearch}
              className="hover:text-black transition-colors"
            >
              BUSCA
            </button>
            {onOpenBulkMedia && (
              <button
                type="button"
                onClick={onOpenBulkMedia}
                className="hover:text-black transition-colors"
              >
                IMPORTAR MÍDIA
              </button>
            )}
          </div>
        </div>
      </footer>
    </>
  );
}
