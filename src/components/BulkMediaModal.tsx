import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Film,
  ImagePlus,
  Link2,
  Lock,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import type { HeroSlide, StoryVideo } from '../data/catalog';
import { CollectionKey, Product, formatBRL } from '../utils/storeLogic';
import {
  MediaQueueItem,
  MediaQueueTarget,
  calculateSavingsPercent,
  compressImageToWebP,
  extractVideoPoster,
  formatBytes,
  parseBulkMediaLines,
  slugifyTitle,
  titleFromFilename,
} from '../utils/mediaOptimizer';

interface CustomCatalogPayload {
  products: Product[];
  stories: StoryVideo[];
  heroSlides: HeroSlide[];
}

interface BulkMediaModalProps {
  open: boolean;
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  customProducts: Product[];
  customStories: StoryVideo[];
  customHeroSlides: HeroSlide[];
  allProducts: Product[];
  onClose: () => void;
  onCatalogUpdated: (next: CustomCatalogPayload) => void;
}

const COLOR_PRESETS = [
  { name: 'Azul Turquesa', hex: '#4CD3D9' },
  { name: 'Verde Limão', hex: '#B4EA5E' },
  { name: 'Azul Marinho', hex: '#233154' },
  { name: 'Bege Areia', hex: '#DFC5A4' },
  { name: 'Vermelho Corrida', hex: '#C61A1E' },
  { name: 'Grafite Urbano', hex: '#5A5D62' },
];

export function BulkMediaModal({
  open,
  adminToken,
  onSetAdminToken,
  customProducts,
  customStories,
  customHeroSlides,
  allProducts,
  onClose,
  onCatalogUpdated,
}: BulkMediaModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [authMode, setAuthMode] = useState<'loading' | 'unclaimed' | 'claimed' | 'env'>('loading');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<'upload' | 'links' | 'manage'>('upload');
  const [isDragging, setIsDragging] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [queue, setQueue] = useState<MediaQueueItem[]>([]);

  const [batchDestination, setBatchDestination] = useState<'catalog' | 'hero'>('catalog');
  const [defaultPrice, setDefaultPrice] = useState('69.90');
  const [defaultCollection, setDefaultCollection] = useState<CollectionKey>('VERAO');
  const [defaultColorName, setDefaultColorName] = useState(COLOR_PRESETS[0].name);
  const [defaultColorHex, setDefaultColorHex] = useState(COLOR_PRESETS[0].hex);

  const [bulkLinksText, setBulkLinksText] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishMessage, setPublishMessage] = useState<string | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || adminToken) return;
    let cancelled = false;
    setAuthMode('loading');
    setAuthError(null);
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: { mode?: 'unclaimed' | 'claimed' | 'env' }) => {
        if (!cancelled) {
          setAuthMode(data.mode ?? 'claimed');
        }
      })
      .catch(() => {
        if (!cancelled) setAuthMode('claimed');
      });
    return () => {
      cancelled = true;
    };
  }, [open, adminToken]);

  const queueStats = useMemo(() => {
    const images = queue.filter((q) => q.kind === 'image');
    const videos = queue.filter((q) => q.kind === 'video');
    const origImgBytes = images.reduce((acc, q) => acc + q.originalBytes, 0);
    const optImgBytes = images.reduce((acc, q) => acc + q.optimizedBytes, 0);
    return {
      total: queue.length,
      imageCount: images.length,
      videoCount: videos.length,
      origImgBytes,
      optImgBytes,
      savingsPct: calculateSavingsPercent(origImgBytes, optImgBytes),
    };
  }, [queue]);

  if (!open) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (authMode === 'unclaimed') {
      if (password.trim().length < 6) {
        setAuthError('Crie uma senha com pelo menos 6 caracteres.');
        return;
      }
      if (password !== confirmPassword) {
        setAuthError('As senhas digitadas não conferem.');
        return;
      }
    } else if (!password.trim()) {
      setAuthError('Informe a senha de acesso.');
      return;
    }

    setAuthBusy(true);
    try {
      const endpoint = authMode === 'unclaimed' ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error ?? 'Não foi possível autenticar.');
        return;
      }
      onSetAdminToken(data.token);
      setPassword('');
      setConfirmPassword('');
    } catch {
      setAuthError('Erro de conexão ao autenticar.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setPublishError(null);
    setPublishMessage(null);
    setIsOptimizing(true);

    const files = Array.from(fileList).slice(0, 60);
    const created: MediaQueueItem[] = [];

    for (const file of files) {
      const isVideo = file.type.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(file.name);
      const isImage = file.type.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(file.name);
      if (!isVideo && !isImage) continue;

      const localId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const parsedTitle = titleFromFilename(file.name);

      if (isImage) {
        try {
          const { blob, width, height, previewUrl } = await compressImageToWebP(file, 1000, 0.82);
          created.push({
            localId,
            fileName: file.name,
            kind: 'image',
            originalBytes: file.size,
            optimizedBytes: blob.size,
            width,
            height,
            previewUrl,
            uploadBlob: blob,
            title: parsedTitle,
            price: defaultPrice,
            collection: defaultCollection,
            colorName: defaultColorName,
            colorHex: defaultColorHex,
            target: batchDestination === 'hero' ? 'hero' : 'product',
            status: 'ready',
          });
        } catch {
          // Skip unreadable image file
        }
      } else {
        const { posterBlob, posterPreviewUrl, width, height, durationSec } =
          await extractVideoPoster(file, 640);
        created.push({
          localId,
          fileName: file.name,
          kind: 'video',
          originalBytes: file.size,
          optimizedBytes: file.size,
          width,
          height,
          durationSec,
          previewUrl: posterPreviewUrl ?? '',
          posterPreviewUrl,
          uploadBlob: file,
          posterBlob,
          title: parsedTitle,
          price: defaultPrice,
          collection: defaultCollection,
          colorName: defaultColorName,
          colorHex: defaultColorHex,
          target: batchDestination === 'hero' ? 'hero' : 'both',
          status: 'ready',
        });
      }
    }

    setQueue((prev) => [...prev, ...created]);
    setIsOptimizing(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const applyDefaultsToQueue = () => {
    setQueue((prev) =>
      prev.map((item) => ({
        ...item,
        price: defaultPrice,
        collection: defaultCollection,
        colorName: defaultColorName,
        colorHex: defaultColorHex,
        target:
          batchDestination === 'hero'
            ? 'hero'
            : item.kind === 'video'
              ? item.target === 'story'
                ? 'story'
                : 'both'
              : 'product',
      })),
    );
  };

  const removeQueueItem = (localId: string) => {
    setQueue((prev) => {
      const target = prev.find((i) => i.localId === localId);
      if (target?.previewUrl.startsWith('blob:')) URL.revokeObjectURL(target.previewUrl);
      if (target?.posterPreviewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(target.posterPreviewUrl);
      }
      return prev.filter((i) => i.localId !== localId);
    });
  };

  const uploadBinary = async (blob: Blob, fallbackMime: string): Promise<string> => {
    const mime = (blob.type || fallbackMime).toLowerCase();
    const res = await fetch('/api/media/upload', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${adminToken ?? ''}`,
        'Content-Type': 'application/octet-stream',
        'X-Media-Mime': mime,
      },
      body: blob,
    });
    if (res.status === 401) {
      onSetAdminToken(null);
      throw new Error('Sessão expirada. Faça login novamente.');
    }
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      throw new Error(data.error ?? 'Falha ao enviar arquivo.');
    }
    return data.url;
  };

  const handlePublishFiles = async () => {
    if (queue.length === 0 || !adminToken) return;
    setIsPublishing(true);
    setPublishError(null);
    setPublishMessage(null);

    const productsPayload: Array<Record<string, unknown>> = [];
    const storiesPayload: Array<Record<string, unknown>> = [];
    const heroSlidesPayload: Array<Record<string, unknown>> = [];

    try {
      for (const item of queue) {
        setQueue((prev) =>
          prev.map((q) => (q.localId === item.localId ? { ...q, status: 'uploading' } : q)),
        );

        const parsedPrice = Number(item.price.replace(',', '.'));
        const safePrice = Number.isFinite(parsedPrice) && parsedPrice > 0 ? parsedPrice : 69.9;
        const slug = slugifyTitle(item.title);
        const generatedProductId = `${slug}-${item.localId.slice(-5)}`;

        if (item.kind === 'image') {
          const uploadedUrl = await uploadBinary(item.uploadBlob, 'image/webp');
          if (item.target === 'hero') {
            heroSlidesPayload.push({
              kind: 'image',
              mediaUrl: uploadedUrl,
              title: item.title,
            });
          } else {
            productsPayload.push({
              id: generatedProductId,
              slug,
              name: item.title,
              price: safePrice,
              image: uploadedUrl,
              collection: item.collection,
              colorName: item.colorName,
              colorHex: item.colorHex,
            });
          }
        } else {
          const videoUrl = await uploadBinary(item.uploadBlob, 'video/mp4');
          const posterUrl = item.posterBlob
            ? await uploadBinary(item.posterBlob, 'image/webp')
            : allProducts[0]?.image || '/src/assets/images/afeto_dino_roarr_1797128231727.jpg';

          if (item.target === 'hero') {
            heroSlidesPayload.push({
              kind: 'video',
              mediaUrl: videoUrl,
              posterUrl,
              title: item.title,
            });
          } else {
            if (item.target === 'both') {
              productsPayload.push({
                id: generatedProductId,
                slug,
                name: item.title,
                price: safePrice,
                image: posterUrl,
                collection: item.collection,
                colorName: item.colorName,
                colorHex: item.colorHex,
              });
            }

            storiesPayload.push({
              videoUrl,
              posterUrl,
              thumbUrl: posterUrl,
              productId: item.target === 'both' ? generatedProductId : allProducts[0]?.id,
              shortTitle: item.title,
              price: safePrice,
            });
          }
        }

        setQueue((prev) =>
          prev.map((q) => (q.localId === item.localId ? { ...q, status: 'done' } : q)),
        );
      }

      const bulkRes = await fetch('/api/catalog/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          products: productsPayload,
          stories: storiesPayload,
          heroSlides: heroSlidesPayload,
        }),
      });

      if (bulkRes.status === 401) {
        onSetAdminToken(null);
        throw new Error('Sessão expirada. Faça login novamente.');
      }

      const bulkData = (await bulkRes.json()) as {
        addedProducts?: number;
        addedStories?: number;
        addedHeroSlides?: number;
        catalog?: CustomCatalogPayload;
        error?: string;
      };
      if (!bulkRes.ok || !bulkData.catalog) {
        throw new Error(bulkData.error ?? 'Erro ao salvar catálogo.');
      }

      onCatalogUpdated(bulkData.catalog);
      queue.forEach((item) => {
        if (item.previewUrl.startsWith('blob:')) URL.revokeObjectURL(item.previewUrl);
        if (item.posterPreviewUrl?.startsWith('blob:')) {
          URL.revokeObjectURL(item.posterPreviewUrl);
        }
      });
      setQueue([]);
      setPublishMessage(
        `Publicação concluída: ${bulkData.addedHeroSlides ?? 0} mídia(s) no banner, ${bulkData.addedProducts ?? 0} produto(s) e ${bulkData.addedStories ?? 0} vídeo(s) adicionados.`,
      );
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : 'Erro inesperado no envio.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handlePublishLinks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setPublishError(null);
    setPublishMessage(null);

    const parsedPrice = Number(defaultPrice.replace(',', '.'));
    const fallbackPrice = Number.isFinite(parsedPrice) && parsedPrice > 0 ? parsedPrice : 69.9;
    const { items, errors } = parseBulkMediaLines(bulkLinksText, {
      price: fallbackPrice,
      collection: defaultCollection,
      colorName: defaultColorName,
      colorHex: defaultColorHex,
    });

    if (errors.length > 0) {
      setPublishError(errors[0]);
      return;
    }
    if (items.length === 0) {
      setPublishError('Cole pelo menos um link ou linha para importar.');
      return;
    }

    setIsPublishing(true);
    try {
      const productsPayload: Array<Record<string, unknown>> = [];
      const storiesPayload: Array<Record<string, unknown>> = [];
      const heroSlidesPayload: Array<Record<string, unknown>> = [];

      items.forEach((entry, idx) => {
        const slug = slugifyTitle(entry.title);
        const prodId = `${slug}-${Date.now().toString().slice(-4)}-${idx}`;
        if (batchDestination === 'hero') {
          heroSlidesPayload.push({
            kind: entry.kind,
            mediaUrl: entry.mediaUrl,
            ...(entry.posterUrl ? { posterUrl: entry.posterUrl } : {}),
            title: entry.title,
          });
        } else if (entry.kind === 'image') {
          productsPayload.push({
            id: prodId,
            slug,
            name: entry.title,
            price: entry.price,
            image: entry.mediaUrl,
            collection: entry.collection,
            colorName: entry.colorName,
            colorHex: entry.colorHex,
          });
        } else {
          storiesPayload.push({
            videoUrl: entry.mediaUrl,
            posterUrl:
              entry.posterUrl ||
              allProducts[0]?.image ||
              '/src/assets/images/afeto_dino_roarr_1797128231727.jpg',
            thumbUrl:
              entry.posterUrl ||
              allProducts[0]?.image ||
              '/src/assets/images/afeto_dino_roarr_1797128231727.jpg',
            productId: allProducts[0]?.id ?? 'conjunto-tubarao-be-cool',
            shortTitle: entry.title,
            price: entry.price,
          });
        }
      });

      const bulkRes = await fetch('/api/catalog/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          products: productsPayload,
          stories: storiesPayload,
          heroSlides: heroSlidesPayload,
        }),
      });
      if (bulkRes.status === 401) {
        onSetAdminToken(null);
        throw new Error('Sessão expirada. Faça login novamente.');
      }
      const bulkData = (await bulkRes.json()) as {
        addedProducts?: number;
        addedStories?: number;
        addedHeroSlides?: number;
        catalog?: CustomCatalogPayload;
        error?: string;
      };
      if (!bulkRes.ok || !bulkData.catalog) {
        throw new Error(bulkData.error ?? 'Erro ao importar links.');
      }

      onCatalogUpdated(bulkData.catalog);
      setBulkLinksText('');
      setPublishMessage(
        `Links importados: ${bulkData.addedHeroSlides ?? 0} no banner, ${bulkData.addedProducts ?? 0} produto(s) e ${bulkData.addedStories ?? 0} vídeo(s).`,
      );
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : 'Erro ao importar links.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleDeleteCustomItem = async (id: string, kind: 'product' | 'story' | 'hero') => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/catalog/items/${encodeURIComponent(id)}?kind=${kind}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        onSetAdminToken(null);
        return;
      }
      if (res.ok) {
        const nextCatalog = (await res.json()) as CustomCatalogPayload;
        onCatalogUpdated(nextCatalog);
      }
    } catch {
      // Ignore transient delete error
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Importação em massa de fotos e vídeos"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[960px] max-h-[92vh] bg-white text-[#1a1a1a] border border-neutral-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-neutral-200 bg-white">
          <div className="min-w-0">
            <h2 className="text-[14px] sm:text-[15px] font-semibold tracking-[0.12em] uppercase text-[#111]">
              Importação em Massa de Mídias
            </h2>
            <p className="text-[12px] text-neutral-500 mt-0.5">
              Otimização automática em WebP no navegador e streaming leve de vídeos sob demanda.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel de importação"
            className="p-2 text-neutral-500 hover:text-black transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auth Gate or Workspace */}
        {!adminToken ? (
          <div className="p-6 sm:p-10 max-w-[440px] mx-auto w-full my-6">
            <div className="flex items-center gap-2.5 mb-3">
              <Lock className="w-4 h-4 text-neutral-700" />
              <h3 className="text-[13px] font-semibold tracking-[0.14em] uppercase">
                {authMode === 'unclaimed' ? 'Criar Senha do Lojista' : 'Acesso do Lojista'}
              </h3>
            </div>
            <p className="text-[12.5px] text-neutral-600 leading-relaxed mb-5">
              {authMode === 'unclaimed'
                ? 'Defina uma senha para proteger os envios em massa e o gerenciamento do catálogo da Afeto Kids.'
                : 'Digite sua senha de administrador para enviar fotos e vídeos em massa.'}
            </p>

            {authMode === 'loading' ? (
              <p className="text-[12.5px] text-neutral-500 py-4">Verificando acesso...</p>
            ) : (
              <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                <div>
                  <label htmlFor="admin-pass" className="block text-[11px] uppercase tracking-[0.12em] text-neutral-600 mb-1">
                    Senha de acesso
                  </label>
                  <input
                    id="admin-pass"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={authMode === 'unclaimed' ? 'Mínimo de 6 caracteres' : 'Sua senha'}
                    className="w-full h-11 px-3 border border-neutral-300 text-[13px] focus:outline-none focus:border-black"
                  />
                </div>

                {authMode === 'unclaimed' && (
                  <div>
                    <label htmlFor="admin-pass-confirm" className="block text-[11px] uppercase tracking-[0.12em] text-neutral-600 mb-1">
                      Confirmar senha
                    </label>
                    <input
                      id="admin-pass-confirm"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repita a senha"
                      className="w-full h-11 px-3 border border-neutral-300 text-[13px] focus:outline-none focus:border-black"
                    />
                  </div>
                )}

                {authError && (
                  <p role="alert" className="text-[12px] text-red-700 font-medium">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full h-11 bg-black text-white text-[11.5px] font-semibold tracking-[0.16em] uppercase hover:bg-neutral-800 disabled:opacity-50 transition-colors"
                >
                  {authBusy
                    ? 'VALIDANDO...'
                    : authMode === 'unclaimed'
                      ? 'SALVAR SENHA E ENTRAR'
                      : 'ENTRAR NO PAINEL'}
                </button>
              </form>
            )}
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div
              role="tablist"
              aria-label="Opções de importação em massa"
              className="flex items-center gap-1 px-3 sm:px-5 py-2.5 border-b border-neutral-200 bg-[#fafafa] overflow-x-auto no-scrollbar"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'upload'}
                onClick={() => setActiveTab('upload')}
                className={`px-2.5 sm:px-3.5 py-2 text-[10.5px] sm:text-[11.5px] font-medium tracking-[0.06em] sm:tracking-[0.1em] uppercase whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === 'upload'
                    ? 'bg-black text-white'
                    : 'text-neutral-600 hover:text-black'
                }`}
              >
                Enviar Arquivos
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'links'}
                onClick={() => setActiveTab('links')}
                className={`px-2.5 sm:px-3.5 py-2 text-[10.5px] sm:text-[11.5px] font-medium tracking-[0.06em] sm:tracking-[0.1em] uppercase whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === 'links'
                    ? 'bg-black text-white'
                    : 'text-neutral-600 hover:text-black'
                }`}
              >
                Links / Planilha
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'manage'}
                onClick={() => setActiveTab('manage')}
                className={`px-2.5 sm:px-3.5 py-2 text-[10.5px] sm:text-[11.5px] font-medium tracking-[0.06em] sm:tracking-[0.1em] uppercase whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                  activeTab === 'manage'
                    ? 'bg-black text-white'
                    : 'text-neutral-600 hover:text-black'
                }`}
              >
                Importados ({customProducts.length + customStories.length + customHeroSlides.length})
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {publishMessage && (
                <div className="flex items-center gap-2.5 px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-[12.5px]">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{publishMessage}</span>
                </div>
              )}

              {publishError && (
                <div
                  role="alert"
                  className="px-4 py-3 bg-red-50 border border-red-200 text-red-800 text-[12.5px]"
                >
                  {publishError}
                </div>
              )}

              {activeTab === 'upload' && (
                <>
                  {/* Batch Defaults Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pb-4 border-b border-neutral-200">
                    <div>
                      <label htmlFor="bulk-destination" className="block text-[10.5px] uppercase tracking-[0.12em] text-neutral-500 mb-1">
                        Destino na loja
                      </label>
                      <select
                        id="bulk-destination"
                        value={batchDestination}
                        onChange={(e) => setBatchDestination(e.target.value as 'catalog' | 'hero')}
                        className="w-full h-10 px-3 border border-neutral-300 bg-white text-[13px] focus:outline-none focus:border-black"
                      >
                        <option value="catalog">Catálogo / Stories</option>
                        <option value="hero">Banner Principal (Logo)</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="bulk-price" className="block text-[10.5px] uppercase tracking-[0.12em] text-neutral-500 mb-1">
                        Preço padrão (R$)
                      </label>
                      <input
                        id="bulk-price"
                        type="text"
                        value={defaultPrice}
                        onChange={(e) => setDefaultPrice(e.target.value)}
                        className="w-full h-10 px-3 border border-neutral-300 text-[13px] tabular-nums focus:outline-none focus:border-black"
                      />
                    </div>

                    <div>
                      <label htmlFor="bulk-collection" className="block text-[10.5px] uppercase tracking-[0.12em] text-neutral-500 mb-1">
                        Coleção padrão
                      </label>
                      <select
                        id="bulk-collection"
                        value={defaultCollection}
                        onChange={(e) => setDefaultCollection(e.target.value as CollectionKey)}
                        className="w-full h-10 px-3 border border-neutral-300 bg-white text-[13px] focus:outline-none focus:border-black"
                      >
                        <option value="VERAO">Verão Meninos</option>
                        <option value="TEMATICOS">Temáticos</option>
                        <option value="BASICOS">Algodão & Kits</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="bulk-color" className="block text-[10.5px] uppercase tracking-[0.12em] text-neutral-500 mb-1">
                        Cor padrão
                      </label>
                      <select
                        id="bulk-color"
                        value={defaultColorName}
                        onChange={(e) => {
                          const found = COLOR_PRESETS.find((c) => c.name === e.target.value);
                          if (found) {
                            setDefaultColorName(found.name);
                            setDefaultColorHex(found.hex);
                          }
                        }}
                        className="w-full h-10 px-3 border border-neutral-300 bg-white text-[13px] focus:outline-none focus:border-black"
                      >
                        {COLOR_PRESETS.map((c) => (
                          <option key={c.name} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={applyDefaultsToQueue}
                        disabled={queue.length === 0}
                        className="w-full h-10 border border-black text-[11px] font-medium tracking-[0.12em] uppercase hover:bg-black hover:text-white disabled:opacity-40 transition-colors"
                      >
                        Aplicar na fila
                      </button>
                    </div>
                  </div>

                  {/* Drag-and-Drop Multi-File Zone */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      void handleFilesSelected(e.dataTransfer.files);
                    }}
                    className={`border border-dashed px-6 py-8 text-center transition-colors ${
                      isDragging
                        ? 'border-black bg-neutral-100'
                        : 'border-neutral-300 bg-[#fafafa]'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                      onChange={(e) => void handleFilesSelected(e.target.files)}
                      className="sr-only"
                      id="bulk-file-input"
                    />
                    <UploadCloud className="w-8 h-8 mx-auto text-neutral-700 mb-2.5" strokeWidth={1.5} />
                    <p className="text-[13.5px] font-medium text-[#111]">
                      Arraste dezenas de fotos e vídeos aqui
                    </p>
                    <p className="text-[12px] text-neutral-500 mt-1">
                      Fotos são convertidas automaticamente para WebP leve (máx. 1000px). Vídeos geram capa automática e carregam sob demanda.
                    </p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isOptimizing}
                      className="mt-4 inline-flex items-center gap-2 bg-black text-white px-5 py-2.5 text-[11px] font-semibold tracking-[0.14em] uppercase hover:bg-neutral-800 disabled:opacity-50 transition-colors"
                    >
                      <ImagePlus className="w-4 h-4" />
                      <span>{isOptimizing ? 'OTIMIZANDO ARQUIVOS...' : 'SELECIONAR ARQUIVOS'}</span>
                    </button>
                  </div>

                  {/* Queue Summary & Editable Rows */}
                  {queue.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-neutral-600 tabular-nums border-b border-neutral-200 pb-2">
                        <span>
                          <strong>{queueStats.total}</strong> arquivo(s) na fila
                          {queueStats.imageCount > 0 && (
                            <>
                              {' '}
                              · Fotos: {formatBytes(queueStats.origImgBytes)} →{' '}
                              <strong className="text-emerald-700">
                                {formatBytes(queueStats.optImgBytes)} WebP (-{queueStats.savingsPct}%)
                              </strong>
                            </>
                          )}
                          {queueStats.videoCount > 0 && (
                            <> · {queueStats.videoCount} vídeo(s) com capa leve</>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQueue([])}
                          className="text-neutral-500 hover:text-black underline text-[11.5px]"
                        >
                          Limpar fila
                        </button>
                      </div>

                      <div className="divide-y divide-neutral-200 border border-neutral-200">
                        {queue.map((item) => {
                          const savings = calculateSavingsPercent(
                            item.originalBytes,
                            item.optimizedBytes,
                          );
                          return (
                            <div
                              key={item.localId}
                              className="p-3 flex flex-col sm:flex-row sm:items-center gap-3 bg-white"
                            >
                              <div className="flex items-center gap-3 min-w-0 sm:w-[220px] shrink-0">
                                <div className="w-14 h-20 bg-neutral-100 overflow-hidden shrink-0 flex items-center justify-center">
                                  {item.previewUrl ? (
                                    <img
                                      src={item.previewUrl}
                                      alt={item.title}
                                      className="w-full h-full object-cover object-top"
                                    />
                                  ) : (
                                    <Film className="w-5 h-5 text-neutral-400" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-neutral-500">
                                    {item.kind === 'image' ? 'Foto WebP' : 'Vídeo Story'}
                                  </p>
                                  <p className="text-[11.5px] text-neutral-700 tabular-nums mt-0.5">
                                    {item.kind === 'image' ? (
                                      <>
                                        {formatBytes(item.originalBytes)} →{' '}
                                        <span className="text-emerald-700 font-medium">
                                          {formatBytes(item.optimizedBytes)}
                                        </span>
                                        {savings > 0 ? ` (-${savings}%)` : ''}
                                      </>
                                    ) : (
                                      <>
                                        {formatBytes(item.originalBytes)}
                                        {item.durationSec ? ` · ${item.durationSec}s` : ''}
                                      </>
                                    )}
                                  </p>
                                  <p className="text-[10.5px] text-neutral-400 truncate mt-0.5">
                                    {item.width}×{item.height}
                                  </p>
                                </div>
                              </div>

                              <div className="flex-1 grid grid-cols-1 sm:grid-cols-4 gap-2">
                                <input
                                  type="text"
                                  aria-label={`Nome de ${item.fileName}`}
                                  value={item.title}
                                  onChange={(e) =>
                                    setQueue((prev) =>
                                      prev.map((q) =>
                                        q.localId === item.localId
                                          ? { ...q, title: e.target.value }
                                          : q,
                                      ),
                                    )
                                  }
                                  className="sm:col-span-2 h-9 px-2.5 border border-neutral-200 text-[12.5px] focus:outline-none focus:border-black"
                                />
                                <input
                                  type="text"
                                  aria-label={`Preço de ${item.title}`}
                                  value={item.price}
                                  onChange={(e) =>
                                    setQueue((prev) =>
                                      prev.map((q) =>
                                        q.localId === item.localId
                                          ? { ...q, price: e.target.value }
                                          : q,
                                      ),
                                    )
                                  }
                                  className="h-9 px-2.5 border border-neutral-200 text-[12.5px] tabular-nums focus:outline-none focus:border-black"
                                />
                                {item.kind === 'video' ? (
                                  <select
                                    aria-label={`Destino de ${item.title}`}
                                    value={item.target}
                                    onChange={(e) =>
                                      setQueue((prev) =>
                                        prev.map((q) =>
                                          q.localId === item.localId
                                            ? {
                                                ...q,
                                                target: e.target.value as MediaQueueTarget,
                                              }
                                            : q,
                                        ),
                                      )
                                    }
                                    className="h-9 px-2 border border-neutral-200 bg-white text-[12px]"
                                  >
                                    <option value="both">Story + Produto</option>
                                    <option value="story">Somente Story</option>
                                    <option value="hero">Banner Principal</option>
                                  </select>
                                ) : (
                                  <select
                                    aria-label={`Destino ou coleção de ${item.title}`}
                                    value={item.target === 'hero' ? 'HERO' : item.collection}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setQueue((prev) =>
                                        prev.map((q) =>
                                          q.localId === item.localId
                                            ? val === 'HERO'
                                              ? { ...q, target: 'hero' }
                                              : {
                                                  ...q,
                                                  target: 'product',
                                                  collection: val as CollectionKey,
                                                }
                                            : q,
                                        ),
                                      );
                                    }}
                                    className="h-9 px-2 border border-neutral-200 bg-white text-[12px]"
                                  >
                                    <option value="HERO">Banner Principal</option>
                                    <option value="VERAO">Catálogo · Verão</option>
                                    <option value="TEMATICOS">Catálogo · Temáticos</option>
                                    <option value="BASICOS">Catálogo · Algodão</option>
                                  </select>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => removeQueueItem(item.localId)}
                                aria-label={`Remover ${item.title} da fila`}
                                className="self-end sm:self-center p-2 text-neutral-400 hover:text-black"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}

              {activeTab === 'links' && (
                <form onSubmit={handlePublishLinks} className="space-y-4">
                  <div className="flex items-start gap-2.5 text-[12.5px] text-neutral-600 leading-relaxed">
                    <Link2 className="w-4 h-4 shrink-0 mt-0.5 text-neutral-700" />
                    <div>
                      <p>
                        Já tem fotos ou vídeos hospedados em CDN (Cloudinary, Cloudflare R2, Bunny)?
                        Cole um link por linha ou use o formato:
                      </p>
                      <p className="font-mono text-[11.5px] text-neutral-800 mt-1">
                        Nome da Peça; Preço; Coleção (VERAO/TEMATICOS/BASICOS); URL_da_Foto_ou_MP4
                      </p>
                    </div>
                  </div>

                  <textarea
                    rows={7}
                    value={bulkLinksText}
                    onChange={(e) => setBulkLinksText(e.target.value)}
                    placeholder={
                      'Conjunto Dino Safari; 69,90; VERAO; https://sua-cdn.com/dino.webp\nhttps://sua-cdn.com/desfile-verao.mp4'
                    }
                    className="w-full p-3 border border-neutral-300 text-[12.5px] font-mono focus:outline-none focus:border-black"
                  />

                  <button
                    type="submit"
                    disabled={isPublishing}
                    className="h-11 px-7 bg-black text-white text-[11.5px] font-semibold tracking-[0.16em] uppercase hover:bg-neutral-800 disabled:opacity-50 transition-colors"
                  >
                    {isPublishing ? 'IMPORTANDO LINKS...' : 'IMPORTAR LINKS EM MASSA'}
                  </button>
                </form>
              )}

              {activeTab === 'manage' && (
                <div className="space-y-5">
                  {customProducts.length === 0 &&
                  customStories.length === 0 &&
                  customHeroSlides.length === 0 ? (
                    <div className="py-12 text-center space-y-3 border border-neutral-200 bg-[#fafafa]">
                      <p className="text-[13px] text-neutral-600">
                        Nenhuma foto ou vídeo importado manualmente ainda.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('upload')}
                        className="inline-block border border-black px-5 py-2 text-[11px] font-medium tracking-[0.14em] uppercase hover:bg-black hover:text-white transition-colors"
                      >
                        Enviar Mídias Agora
                      </button>
                    </div>
                  ) : (
                    <>
                      {customHeroSlides.length > 0 && (
                        <div>
                          <h3 className="text-[11.5px] font-semibold tracking-[0.16em] uppercase text-neutral-600 mb-2.5">
                            Banner Principal ({customHeroSlides.length})
                          </h3>
                          <ul className="divide-y divide-neutral-200 border border-neutral-200">
                            {customHeroSlides.map((slide) => (
                              <li key={slide.id} className="p-3 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                  {slide.kind === 'video' && !slide.posterUrl ? (
                                    <div className="w-12 h-16 bg-neutral-100 flex items-center justify-center shrink-0">
                                      <Film className="w-5 h-5 text-neutral-500" />
                                    </div>
                                  ) : (
                                    <img
                                      src={slide.kind === 'video' ? slide.posterUrl : slide.mediaUrl}
                                      alt={slide.title || 'Mídia do Banner'}
                                      referrerPolicy="no-referrer"
                                      className="w-12 h-16 object-cover object-top bg-neutral-100 shrink-0"
                                    />
                                  )}
                                  <div className="min-w-0">
                                    <p className="text-[13px] font-medium text-[#111] truncate">
                                      {slide.title || 'Banner Afeto Kids'}
                                    </p>
                                    <p className="text-[11.5px] text-neutral-500">
                                      {slide.kind === 'video' ? 'Vídeo no Banner Principal' : 'Foto WebP no Banner Principal'}
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteCustomItem(slide.id, 'hero')}
                                  aria-label={`Excluir mídia do banner ${slide.title || slide.id}`}
                                  className="px-3 py-1.5 border border-neutral-300 text-[11px] uppercase tracking-[0.1em] hover:border-black hover:bg-black hover:text-white transition-colors shrink-0"
                                >
                                  Remover
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {customProducts.length > 0 && (
                        <div>
                          <h3 className="text-[11.5px] font-semibold tracking-[0.16em] uppercase text-neutral-600 mb-2.5">
                            Produtos Importados ({customProducts.length})
                          </h3>
                          <ul className="divide-y divide-neutral-200 border border-neutral-200">
                            {customProducts.map((prod) => (
                              <li key={prod.id} className="p-3 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                  <img
                                    src={prod.image}
                                    alt={prod.name}
                                    referrerPolicy="no-referrer"
                                    className="w-12 h-16 object-cover object-top bg-neutral-100 shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-[13px] font-medium text-[#111] truncate">
                                      {prod.name}
                                    </p>
                                    <p className="text-[11.5px] text-neutral-500 tabular-nums">
                                      {prod.category} · {formatBRL(prod.price)}
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteCustomItem(prod.id, 'product')}
                                  aria-label={`Excluir produto ${prod.name}`}
                                  className="px-3 py-1.5 border border-neutral-300 text-[11px] uppercase tracking-[0.1em] hover:border-black hover:bg-black hover:text-white transition-colors shrink-0"
                                >
                                  Remover
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {customStories.length > 0 && (
                        <div>
                          <h3 className="text-[11.5px] font-semibold tracking-[0.16em] uppercase text-neutral-600 mb-2.5">
                            Vídeos Stories Importados ({customStories.length})
                          </h3>
                          <ul className="divide-y divide-neutral-200 border border-neutral-200">
                            {customStories.map((st) => (
                              <li key={st.id} className="p-3 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                  <img
                                    src={st.posterUrl}
                                    alt={st.shortTitle}
                                    referrerPolicy="no-referrer"
                                    className="w-12 h-16 object-cover object-top bg-neutral-100 shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-[13px] font-medium text-[#111] truncate">
                                      {st.shortTitle}
                                    </p>
                                    <p className="text-[11.5px] text-neutral-500 tabular-nums">
                                      Vídeo MP4 · {formatBRL(st.price)}
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteCustomItem(st.id, 'story')}
                                  aria-label={`Excluir vídeo ${st.shortTitle}`}
                                  className="px-3 py-1.5 border border-neutral-300 text-[11px] uppercase tracking-[0.1em] hover:border-black hover:bg-black hover:text-white transition-colors shrink-0"
                                >
                                  Remover
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Publish Action Footer when in Upload Queue */}
            {activeTab === 'upload' && queue.length > 0 && (
              <div className="px-5 py-3.5 border-t border-neutral-200 bg-[#fafafa] flex items-center justify-between gap-4">
                <p className="text-[12px] text-neutral-600 tabular-nums">
                  {queue.length} item(ns) pronto(s) para envio leve
                </p>
                <button
                  type="button"
                  onClick={() => void handlePublishFiles()}
                  disabled={isPublishing || isOptimizing}
                  className="px-6 h-11 rounded-full bg-black text-white text-[11.5px] font-semibold tracking-[0.16em] uppercase hover:bg-neutral-800 disabled:opacity-50 transition-colors"
                >
                  {isPublishing ? 'ENVIANDO...' : 'ENVIAR E PUBLICAR NA LOJA'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
