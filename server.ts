import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const UPLOADS_DIR = path.resolve(ROOT_DIR, 'uploads');
const STORE_MEDIA_FILE = path.resolve(DATA_DIR, 'store-media.json');
const ADMIN_AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Ephemeral HMAC key if SESSION_SECRET is not set via environment
const TOKEN_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

interface StoredProduct {
  id: string;
  slug: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  gallery?: string[];
  imagePosition?: string;
  collection: 'VERAO' | 'TEMATICOS' | 'BASICOS';
  category: string;
  sizes: string[];
  colors: { name: string; hex: string }[];
  stock: number;
  description: string;
  characteristics: string[];
  composition: string;
  createdAt: string;
}

interface StoredStory {
  id: string;
  videoUrl: string;
  posterUrl: string;
  productId: string;
  shortTitle: string;
  price: number;
  thumbUrl: string;
  createdAt: string;
}

interface StoredHeroSlide {
  id: string;
  kind: 'image' | 'video';
  mediaUrl: string;
  posterUrl?: string;
  title?: string;
  createdAt: string;
}

interface StoreMediaDb {
  products: StoredProduct[];
  stories: StoredStory[];
  heroSlides: StoredHeroSlide[];
}

interface AdminAuthRecord {
  salt: string;
  hash: string;
  createdAt: string;
}

const MIME_TO_EXT: Record<string, { ext: string; kind: 'image' | 'video' }> = {
  'image/webp': { ext: '.webp', kind: 'image' },
  'image/jpeg': { ext: '.jpg', kind: 'image' },
  'image/jpg': { ext: '.jpg', kind: 'image' },
  'image/png': { ext: '.png', kind: 'image' },
  'video/mp4': { ext: '.mp4', kind: 'video' },
  'video/webm': { ext: '.webm', kind: 'video' },
  'video/quicktime': { ext: '.mov', kind: 'video' },
};

function readStoreDb(): StoreMediaDb {
  try {
    if (!fs.existsSync(STORE_MEDIA_FILE)) {
      return { products: [], stories: [], heroSlides: [] };
    }
    const raw = fs.readFileSync(STORE_MEDIA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreMediaDb>;
    return {
      products: Array.isArray(parsed.products) ? parsed.products : [],
      stories: Array.isArray(parsed.stories) ? parsed.stories : [],
      heroSlides: Array.isArray(parsed.heroSlides) ? parsed.heroSlides : [],
    };
  } catch {
    return { products: [], stories: [], heroSlides: [] };
  }
}

function writeStoreDb(db: StoreMediaDb): void {
  const tmpFile = `${STORE_MEDIA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, STORE_MEDIA_FILE);
}

function readAdminAuth(): AdminAuthRecord | null {
  try {
    if (!fs.existsSync(ADMIN_AUTH_FILE)) return null;
    const raw = fs.readFileSync(ADMIN_AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AdminAuthRecord>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE ?? '').trim();
}

function getAuthMode(): 'env' | 'claimed' | 'unclaimed' {
  if (getEnvPasscode().length > 0) return 'env';
  if (readAdminAuth() !== null) return 'claimed';
  return 'unclaimed';
}

function verifyPasswordAgainstScrypt(password: string, record: AdminAuthRecord): boolean {
  const derived = crypto.scryptSync(password, record.salt, 64);
  const stored = Buffer.from(record.hash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function verifyEnvPasscode(password: string, expected: string): boolean {
  const a = Buffer.from(password, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function issueAdminToken(): string {
  const exp = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.header('authorization') ?? '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token || !verifyAdminToken(token)) {
    res.status(401).json({ error: 'Sessão administrativa expirada ou não autorizada.' });
    return;
  }
  next();
}

function isSafeServerMediaUrl(rawUrl: unknown): rawUrl is string {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/src/assets/')
  ) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeText(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen) || fallback;
}

function safeResolveUploadPath(mediaUrl: string): string | null {
  if (!mediaUrl.startsWith('/uploads/')) return null;
  const relName = mediaUrl.slice('/uploads/'.length).split('?')[0].split('#')[0];
  if (!/^[a-zA-Z0-9_-]+\.(webp|jpg|png|mp4|webm|mov)$/.test(relName)) return null;
  const resolved = path.resolve(UPLOADS_DIR, relName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) return null;
  return resolved;
}

function removeOrphanedUploads(db: StoreMediaDb, candidateUrls: string[]): void {
  const used = new Set<string>();
  for (const p of db.products) {
    used.add(p.image);
    for (const g of p.gallery ?? []) used.add(g);
  }
  for (const s of db.stories) {
    used.add(s.videoUrl);
    used.add(s.posterUrl);
    used.add(s.thumbUrl);
  }
  for (const h of db.heroSlides) {
    used.add(h.mediaUrl);
    if (h.posterUrl) used.add(h.posterUrl);
  }
  for (const url of candidateUrls) {
    if (used.has(url)) continue;
    const diskPath = safeResolveUploadPath(url);
    if (diskPath && fs.existsSync(diskPath)) {
      try {
        fs.unlinkSync(diskPath);
      } catch {
        // Ignore cleanup failure
      }
    }
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Serve local optimized catalog/hero assets with browser cache & range streaming
  app.use('/assets', (req, res, next) => {
    if (req.path.startsWith('/catalog/') || req.path.startsWith('/hero/')) {
      res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
    }
    next();
  });

  // Serve optimized uploaded media with immutable caching & HTTP Range streaming
  app.use(
    '/uploads',
    (req, res, next) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Accept-Ranges', 'bytes');
      next();
    },
    express.static(UPLOADS_DIR, {
      maxAge: '365d',
      immutable: true,
      dotfiles: 'ignore',
      index: false,
    }),
  );

  // Public catalog read
  app.get('/api/catalog', (_req, res) => {
    const db = readStoreDb();
    res.json(db);
  });

  // Admin auth status (never returns secrets)
  app.get('/api/admin/status', (_req, res) => {
    const mode = getAuthMode();
    res.json({ configured: mode !== 'unclaimed', mode });
  });

  // First-run admin claim when ADMIN_PASSCODE is unset and no hash exists yet
  app.post('/api/admin/claim', (req, res) => {
    if (getAuthMode() !== 'unclaimed') {
      res.status(409).json({ error: 'A senha do painel já foi configurada.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Crie uma senha com pelo menos 6 caracteres.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    const record: AdminAuthRecord = {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };
    fs.writeFileSync(ADMIN_AUTH_FILE, JSON.stringify(record, null, 2), { flag: 'wx' });
    res.json({ token: issueAdminToken() });
  });

  // Admin login
  app.post('/api/admin/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password) {
      res.status(400).json({ error: 'Informe a senha do painel.' });
      return;
    }

    const envPasscode = getEnvPasscode();
    if (envPasscode) {
      if (!verifyEnvPasscode(password, envPasscode)) {
        res.status(401).json({ error: 'Senha incorreta.' });
        return;
      }
      res.json({ token: issueAdminToken() });
      return;
    }

    const record = readAdminAuth();
    if (!record) {
      res.status(400).json({ error: 'Configure sua senha inicial primeiro.' });
      return;
    }
    if (!verifyPasswordAgainstScrypt(password, record)) {
      res.status(401).json({ error: 'Senha incorreta.' });
      return;
    }
    res.json({ token: issueAdminToken() });
  });

  // Binary upload for single image or video file (called sequentially/batched from browser queue)
  app.post(
    '/api/media/upload',
    requireAdmin,
    express.raw({
      type: ['image/webp', 'image/jpeg', 'image/png', 'video/mp4', 'video/webm', 'video/quicktime', 'application/octet-stream'],
      limit: '62mb',
    }),
    (req, res) => {
      const mime = (req.header('x-media-mime') || req.header('content-type') || '').split(';')[0].trim().toLowerCase();
      const meta = MIME_TO_EXT[mime];
      if (!meta) {
        res.status(400).json({ error: 'Formato não suportado. Use WebP, JPG, PNG, MP4, WebM ou MOV.' });
        return;
      }

      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        res.status(400).json({ error: 'Arquivo vazio.' });
        return;
      }

      const maxBytes = meta.kind === 'image' ? 10 * 1024 * 1024 : 60 * 1024 * 1024;
      if (req.body.length > maxBytes) {
        res.status(413).json({
          error: meta.kind === 'image' ? 'Imagem acima de 10 MB.' : 'Vídeo acima de 60 MB.',
        });
        return;
      }

      const safeFilename = `${crypto.randomUUID()}${meta.ext}`;
      const targetPath = path.resolve(UPLOADS_DIR, safeFilename);
      if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'Caminho inválido.' });
        return;
      }

      fs.writeFileSync(targetPath, req.body);
      res.status(201).json({
        url: `/uploads/${safeFilename}`,
        bytes: req.body.length,
        kind: meta.kind,
      });
    },
  );

  // Bulk publish products, story videos, and/or hero banner slides to persistent store catalog
  app.post('/api/catalog/bulk', requireAdmin, (req, res) => {
    const rawProducts = Array.isArray(req.body?.products) ? req.body.products : [];
    const rawStories = Array.isArray(req.body?.stories) ? req.body.stories : [];
    const rawHeroSlides = Array.isArray(req.body?.heroSlides) ? req.body.heroSlides : [];

    if (rawProducts.length === 0 && rawStories.length === 0 && rawHeroSlides.length === 0) {
      res.status(400).json({ error: 'Nenhum item válido para importar.' });
      return;
    }

    const db = readStoreDb();
    const now = new Date().toISOString();
    const addedProducts: StoredProduct[] = [];
    const addedStories: StoredStory[] = [];
    const addedHeroSlides: StoredHeroSlide[] = [];

    for (const entry of rawProducts.slice(0, 100)) {
      if (!entry || typeof entry !== 'object') continue;
      if (!isSafeServerMediaUrl(entry.image)) continue;

      const name = sanitizeText(entry.name, 90);
      if (!name) continue;
      const priceNum = Number(entry.price);
      const price = Number.isFinite(priceNum) && priceNum > 0 && priceNum <= 50000
        ? Math.round(priceNum * 100) / 100
        : 69.9;
      const origNum = Number(entry.originalPrice);
      const originalPrice = Number.isFinite(origNum) && origNum > price ? Math.round(origNum * 100) / 100 : undefined;

      const collection: 'VERAO' | 'TEMATICOS' | 'BASICOS' =
        entry.collection === 'TEMATICOS' || entry.collection === 'BASICOS'
          ? entry.collection
          : 'VERAO';

      const colorName = sanitizeText(entry.colorName, 40, 'Padrão Afeto Kids');
      const colorHexRaw = typeof entry.colorHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(entry.colorHex)
        ? entry.colorHex
        : '#1E88E5';

      const sizes = Array.isArray(entry.sizes)
        ? entry.sizes.filter((s: unknown): s is string => typeof s === 'string' && s.length <= 6).slice(0, 10)
        : ['1', '2', '3', '4', '6', '8'];

      const slugBase = sanitizeText(entry.slug, 48, 'peca-afeto-kids')
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'peca';
      const id = sanitizeText(entry.id, 64) || `${slugBase}-${crypto.randomUUID().slice(0, 6)}`;

      const product: StoredProduct = {
        id,
        slug: `${slugBase}-${id.slice(-4)}`,
        name,
        price,
        ...(originalPrice ? { originalPrice } : {}),
        image: entry.image,
        gallery: [entry.image],
        collection,
        category:
          collection === 'TEMATICOS'
            ? 'Temáticos · Infantil'
            : collection === 'BASICOS'
              ? 'Algodão & Kits'
              : 'Verão Meninos',
        sizes: sizes.length > 0 ? sizes : ['1', '2', '3', '4', '6', '8'],
        colors: [{ name: colorName, hex: colorHexRaw }],
        stock: 12,
        description: sanitizeText(
          entry.description,
          400,
          `${name} da Afeto Kids — Moda Infantil Masculino, confeccionado em malha 100% algodão macio e respirável para acompanhar todas as brincadeiras com conforto.`,
        ),
        characteristics: [
          'Malha 100% algodão penteado macio',
          'Modelagem infantil masculina confortável',
          'Imagem otimizada em WebP para carregamento rápido',
        ],
        composition: '100% Algodão Penteado',
        createdAt: now,
      };
      addedProducts.push(product);
    }

    for (const entry of rawStories.slice(0, 60)) {
      if (!entry || typeof entry !== 'object') continue;
      if (!isSafeServerMediaUrl(entry.videoUrl)) continue;
      const posterUrl = isSafeServerMediaUrl(entry.posterUrl)
        ? entry.posterUrl
        : '/src/assets/images/afeto_dino_roarr_1797128231727.jpg';
      const thumbUrl = isSafeServerMediaUrl(entry.thumbUrl) ? entry.thumbUrl : posterUrl;
      const shortTitle = sanitizeText(entry.shortTitle, 70, 'Conjunto Afeto Kids');
      const priceNum = Number(entry.price);
      const price = Number.isFinite(priceNum) && priceNum > 0 && priceNum <= 50000
        ? Math.round(priceNum * 100) / 100
        : 69.9;
      const productId = sanitizeText(entry.productId, 64) || addedProducts[0]?.id || 'conjunto-tubarao-be-cool';

      addedStories.push({
        id: `story-custom-${crypto.randomUUID().slice(0, 8)}`,
        videoUrl: entry.videoUrl,
        posterUrl,
        thumbUrl,
        productId,
        shortTitle,
        price,
        createdAt: now,
      });
    }

    for (const entry of rawHeroSlides.slice(0, 40)) {
      if (!entry || typeof entry !== 'object') continue;
      if (!isSafeServerMediaUrl(entry.mediaUrl)) continue;
      const kind: 'image' | 'video' = entry.kind === 'video' ? 'video' : 'image';
      const posterUrl = isSafeServerMediaUrl(entry.posterUrl) ? entry.posterUrl : undefined;
      const title = sanitizeText(entry.title, 90, 'Afeto Kids — Nova Coleção');

      addedHeroSlides.push({
        id: `hero-custom-${crypto.randomUUID().slice(0, 8)}`,
        kind,
        mediaUrl: entry.mediaUrl,
        ...(posterUrl ? { posterUrl } : {}),
        title,
        createdAt: now,
      });
    }

    db.products = [...addedProducts, ...db.products];
    db.stories = [...addedStories, ...db.stories];
    db.heroSlides = [...db.heroSlides, ...addedHeroSlides];
    writeStoreDb(db);

    res.status(201).json({
      addedProducts: addedProducts.length,
      addedStories: addedStories.length,
      addedHeroSlides: addedHeroSlides.length,
      catalog: db,
    });
  });

  // Delete an imported product, story video, or hero slide safely
  app.delete('/api/catalog/items/:id', requireAdmin, (req, res) => {
    const targetId = sanitizeText(req.params.id, 80);
    const kind =
      req.query.kind === 'story' ? 'story' : req.query.kind === 'hero' ? 'hero' : 'product';
    if (!targetId) {
      res.status(400).json({ error: 'ID inválido.' });
      return;
    }

    const db = readStoreDb();
    const candidates: string[] = [];

    if (kind === 'story') {
      const target = db.stories.find((s) => s.id === targetId);
      if (target) {
        candidates.push(target.videoUrl, target.posterUrl, target.thumbUrl);
      }
      db.stories = db.stories.filter((s) => s.id !== targetId);
    } else if (kind === 'hero') {
      const target = db.heroSlides.find((h) => h.id === targetId);
      if (target) {
        candidates.push(target.mediaUrl);
        if (target.posterUrl) candidates.push(target.posterUrl);
      }
      db.heroSlides = db.heroSlides.filter((h) => h.id !== targetId);
    } else {
      const target = db.products.find((p) => p.id === targetId);
      if (target) {
        candidates.push(target.image, ...(target.gallery ?? []));
      }
      db.products = db.products.filter((p) => p.id !== targetId);
    }

    writeStoreDb(db);
    removeOrphanedUploads(db, candidates);
    res.json(db);
  });

  // Ensure unmatched /api routes return clean JSON 404
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'Endpoint não encontrado.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir, { maxAge: '7d' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Afeto Kids server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Afeto Kids server:', err);
  process.exit(1);
});
