/**
 * Prototype state. Everything lives in memory for the current browser session —
 * there is no backend. Reloading the page restores the sample data — except each country's Information and
 * Compliance Status (and its edits), which are saved in this browser (localStorage) so they survive a refresh.
 */
import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  brands as seedBrands,
  company as seedCompany,
  STARTING_LANGUAGES,
  markets as seedMarkets,
  products as seedProducts,
  type ComplianceState,
  type InfoState,
  type LangCode,
  type ProductTheme,
} from '../data/demo';
import { contentFor, type ProductContent } from '../data/content';
import { LOW_STOCK_THRESHOLD, replayHistory } from '../lib/inventory';
import { marketProfileFor, type MarketInfo } from '../data/marketInfo';
import { normalizeCampaign } from '../lib/moon';
import type { RatioId } from '../lib/moonVideo';

export type AssetKind = 'Logo & Brand Assets' | 'Product Images' | 'Marketing Images' | 'Other Assets';
/** A brand visual asset (the round brand mark itself lives on Brand.logo). `size` in bytes, `added` as an ISO date. */
export type BrandAsset = { id: string; name: string; kind: AssetKind; src: string; fileName: string; size: number; added: string };

/** An official brand document. `url` is null for sample records (a placeholder PDF is generated on demand). */
export type DocumentStatus = 'Active' | 'Needs Review' | 'Outdated';
/**
 * A stored document. `url` is null for sample records (a placeholder PDF is generated on demand).
 * Market documents also carry a category, a team-set status and their first upload date.
 */
export type BrandDocument = {
  id: string;
  name: string;
  fileName: string;
  mime: string;
  size: number;
  updated: string;
  url: string | null;
  category?: string;
  status?: DocumentStatus;
  added?: string;
  /** Who uploaded it (market documents) */
  uploadedBy?: string;
  description?: string;
};

export type Brand = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  logo: string;
  /** Original file name of an uploaded logo */
  logoFileName?: string;
  /** Card banner on All Brands — falls back to the first visual asset */
  banner?: string;
  /** Hero image of the Current Brand Preview — falls back to the banner */
  preview?: string;
  language: LangCode;
  assets: BrandAsset[];
  documents: BrandDocument[];
  /** Set when the company deactivates the brand (it can be activated again) */
  inactive?: boolean;
};

/** Brand content translated into one language — kept apart from the brand's own (source-language) fields and from product Translations */
export type BrandTranslation = { name: string; tagline: string; description: string; updated: string };

export type Product = {
  sku: string;
  brand: string;
  name: string;
  edition: string;
  /** Product type shown in Product Management, e.g. Energy Drink */
  type: string;
  flavor: string;
  size: string;
  image: string | null;
  /** Product Image card artwork (product in front of the earth) per pack format — falls back to the plain product images */
  showcase?: { single?: string; six?: string; twelve?: string };
  /** Set when the team deactivates the product (it can be activated again) */
  inactive?: boolean;
  packImage6: string | null;
  packImage12: string | null;
  theme: ProductTheme;
  readyLanguages: LangCode[];
  pendingLanguages: LangCode[];
  status: 'Ready for use' | 'In translation' | 'Review required' | 'Draft';
  /** Files uploaded for this product (spec sheets, artwork, certificates) */
  files?: BrandDocument[];
};

export type TranslationStatus = 'Translated' | 'Ready for use';
export type Translation = { status: TranslationStatus; content: ProductContent; source: LangCode; updated: string };

export type Market = {
  country: string;
  code: string;
  /** Is the required regulatory information on file? Set by the team, independent of compliance status */
  infoStatus: InfoState;
  /** Is the internal compliance preparation done? Set by the team, independent of information */
  compliance: ComplianceState;
  languages: LangCode[];
  region: string;
  /** Authority the team follows for this market, with its official website */
  authority: { name: string; url: string };
  /** Regulatory information maintained by the team — informational only, never a legal approval */
  info: MarketInfo;
  /** When the team last changed this market (ISO) and who did it */
  updated: string;
  updatedBy: string;
  /** Changes made by the team, newest first */
  history: MarketEvent[];
  /** Market documents kept by the company (requirements, checklists, correspondence) */
  documents: BrandDocument[];
};

/** One entry in a market's change history */
export type MarketEvent = { id: string; at: string; by: string; text: string };

/** One line in a product's stock history */
export type StockChange = { id: string; at: string; change: number; after: number; note: string };

/** Phase 1 inventory record — managed manually (no ERP / warehouse connection) */
export type InventoryItem = {
  id: string;
  sku: string;
  name: string;
  size: string;
  description: string;
  image: string | null;
  theme: ProductTheme;
  stock: number;
  /** At or below this quantity the item counts as Low Stock */
  lowAt: number;
  /** ISO time of the last stock change */
  updated: string;
  /** Newest first */
  history: StockChange[];
};

export type NewInventoryItem = Pick<InventoryItem, 'sku' | 'name' | 'size' | 'description' | 'image' | 'stock'>;

export type Milestone = { id: string; title: string; description: string; target: string };
export type CampaignStatus = 'Draft' | 'Generating' | 'Ready for Review' | 'Editing' | 'Ready to Share' | 'Active';
export type VideoTemplateId = 'moon' | 'cinematic' | 'reveal' | 'journey';
export type CanDesign = { template: 'classic' | 'slim' | 'tall'; color: string; brandName: string; tagline: string; usePhoto: boolean };
export type VideoSettings = {
  /** 'prompt' needs an AI video service, which is not connected */
  approach: 'template' | 'prompt';
  template: VideoTemplateId;
  headline: string;
  format: RatioId;
  duration: number;
  prompt: string;
  logoPosition: 'top' | 'center' | 'bottom';
};
/** A video rendered from the template. The file itself is kept in this browser (IndexedDB). */
export type VideoVersion = { version: number; at: string; ratio: RatioId; duration: number; ext: string; size: number; template: string; headline: string };
export type CampaignMessages = { headline: string; description: string; welcome: string; promo: string; cta: string; closing: string };
/** Send Me to the Moon campaign — saved in this browser; nothing is published from the platform */
export type Campaign = {
  id: string;
  name: string;
  brandName: string;
  /** Matching brand from Brand Management, when the name matches one */
  brandId: string | null;
  logo: string | null;
  type: string;
  startDate: string;
  intro: string;
  can: CanDesign;
  productSku: string | null;
  productImage: string | null;
  video: VideoSettings;
  versions: VideoVersion[];
  approvedVersion: number | null;
  messages: CampaignMessages;
  milestones: Milestone[];
  status: CampaignStatus;
  /** Furthest completed step (0–5) for the setup progress bar */
  step: number;
  createdAt: string;
  updatedAt: string;
};

export type PlanId = 'monthly' | 'annual';
export type Subscription = { plan: PlanId; status: 'trial' | 'active' | 'cancelled' | 'expired' | 'ended'; trialDay: number };

export type Company = {
  name: string;
  registration: string;
  website: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  contactRole: string;
  businessType: string;
  country: string;
  ownership: 'Private' | 'Public';
};

const tKey = (sku: string, lang: LangCode) => `${sku}:${lang}`;

function seedTranslations(): Record<string, Translation> {
  const out: Record<string, Translation> = {};
  for (const p of seedProducts) {
    const source: LangCode = p.brand === 'Supremo' ? 'ES' : 'EN';
    for (const lang of p.readyLanguages) {
      if (lang === source) continue;
      out[tKey(p.sku, lang)] = { status: 'Ready for use', content: contentFor(p.sku, lang), source, updated: 'Sample record' };
    }
  }
  return out;
}

/** A time `daysAgo` days back at hh:mm (local), as ISO */
const at = (daysAgo: number, h: number, m: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};

/**
 * Sample inventory: each product as single can, 6-pack and 12-pack.
 * History is built backwards from the current quantity so the numbers always add up.
 */
function seedInventory(): InventoryItem[] {
  const qty: Record<string, [number, number, number]> = {
    'SEA-001': [5000, 1800, 1200],
    'SEA-002': [3000, 950, 1400],
    'SEA-003': [800, 1100, 0],
    'SEA-004': [4000, 2100, 1600],
  };
  const packs = [
    { suffix: '', size: '355 ml can', img: (p: (typeof seedProducts)[number]) => p.image, what: 'single 355 ml can' },
    { suffix: '-6P', size: '6-pack · 355 ml', img: (p: (typeof seedProducts)[number]) => p.packImage6, what: '6-pack of 355 ml cans' },
    { suffix: '-12P', size: '12-pack · 355 ml', img: (p: (typeof seedProducts)[number]) => p.packImage12, what: '12-pack of 355 ml cans' },
  ];
  return seedProducts.flatMap((p) =>
    packs.map((k, i) => {
      const sku = p.sku + k.suffix;
      const stock = qty[p.sku][i];
      // Oldest → newest: opening stock, a sales order, then the latest movement
      const steps: { at: string; change: number; note: string }[] =
        stock === 0
          ? [
              { at: at(9, 9, 15), change: 600, note: 'Opening stock' },
              { at: at(4, 14, 40), change: -350, note: 'Sales order' },
              { at: at(1, 16, 12), change: -250, note: 'Sales order' },
            ]
          : [
              { at: at(9, 9, 15), change: stock + Math.round(stock * 0.1) - Math.round(stock * 0.2), note: 'Opening stock' },
              { at: at(1, 16, 12), change: -Math.round(stock * 0.1), note: 'Sales order' },
              { at: at(0, 10, 32), change: Math.round(stock * 0.2), note: 'New shipment received' },
            ];
      let running = 0;
      const history = steps
        .map((s, n) => ({ id: `${sku}-h${n}`, at: s.at, change: s.change, after: (running += s.change), note: s.note }))
        .reverse();
      return {
        id: sku.toLowerCase(),
        sku,
        name: p.name,
        size: k.size,
        description: `${p.name} — ${p.edition} edition, ${p.flavor.toLowerCase()} flavor. Sold as a ${k.what}.`,
        image: k.img(p),
        theme: p.theme,
        stock,
        lowAt: LOW_STOCK_THRESHOLD,
        updated: history[0].at,
        history,
      };
    }),
  );
}

const MB = 1024 * 1024;
const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
};

/** File sizes (bytes) of the client artwork shipped in /public, shown on the asset cards */
const ART_BYTES: Record<string, number> = {
  '/brands/asset-logo.png': 1193349,
  '/brands/asset-cover.png': 1063348,
  '/brands/asset-12pack.png': 2960487,
  '/brands/asset-6pack.png': 2466893,
  '/brands/asset-feature.png': 1214799,
  '/brands/asset-12pack-2.png': 860072,
  '/brands/banner-green.png': 888998,
  '/brands/banner-zero.png': 1038174,
  '/brands/banner-hot.png': 889581,
  '/products/can-bebida-premium.png': 128592,
  '/products/can-bebida-green.png': 132767,
  '/products/6-Pack-Blue-2.png': 276901,
  '/products/6-Pack-Green-2.png': 249648,
  '/products/12-Pack-Blue-2.png': 235451,
  '/products/12-Pack-Green-2.png': 220157,
};

const art = (id: string, name: string, kind: AssetKind, src: string, age: number): BrandAsset => ({
  id,
  name,
  kind,
  src,
  fileName: src.split('/').pop() ?? `${id}.png`,
  size: ART_BYTES[src] ?? 0,
  added: daysAgo(age),
});

/** The client's published can and pack artwork for a brand, as visual assets */
function seedAssets(brandName: string): BrandAsset[] {
  return seedProducts
    .filter((p) => p.brand === brandName)
    .flatMap((p): BrandAsset[] =>
      [
        { id: `${p.sku}-can`, name: `${p.edition} can`, src: p.image },
        { id: `${p.sku}-6`, name: `${p.edition} 6-pack`, src: p.packImage6 },
        { id: `${p.sku}-12`, name: `${p.edition} 12-pack`, src: p.packImage12 },
      ]
        .filter((a) => !!a.src)
        .map((a) => art(a.id, a.name, 'Product Images', a.src as string, 16)),
    );
}

const MIME: Record<string, string> = {
  pdf: 'application/pdf',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  zip: 'application/zip',
  ai: 'application/postscript',
};
/** Sample document records — PDFs open as generated placeholder PDFs, other types download as placeholders */
const sampleDoc = (id: string, name: string, size: number, updated: string, ext = 'pdf'): BrandDocument => ({
  id,
  name,
  fileName: `${name}.${ext}`,
  mime: MIME[ext] ?? 'application/octet-stream',
  size: Math.round(size * MB),
  updated,
  url: null,
});

/** Sample market documents — the files open as generated placeholder PDFs */
const SEED_USER = 'John Richards';
const marketDoc = (id: string, name: string, size: number, category: string, ext: string, addedAgo: number, status: DocumentStatus = 'Active'): BrandDocument => ({
  ...sampleDoc(id, name, size, daysAgo(addedAgo), ext),
  category,
  status,
  added: daysAgo(addedAgo),
  uploadedBy: SEED_USER,
});
const SEED_MARKET_DOCS: Record<string, BrandDocument[]> = {
  US: [
    marketDoc('mkt-us-1', 'FDA Food Labeling Guide 2024', 2.4, 'Regulatory Guide', 'pdf', 6),
    marketDoc('mkt-us-2', 'US Labelling Requirements Summary', 1.2, 'Labeling Requirement', 'pdf', 4),
    marketDoc('mkt-us-3', 'Nutrition Facts Panel Checklist', 0.6, 'Checklist', 'pdf', 8),
    marketDoc('mkt-us-4', 'Spanish Label Copy Review Notes', 0.3, 'Correspondence', 'docx', 11, 'Needs Review'),
  ],
  CA: [marketDoc('mkt-ca-1', 'Bilingual Labelling Checklist', 0.8, 'Checklist', 'pdf', 6, 'Needs Review')],
  GB: [
    marketDoc('mkt-gb-1', 'UK Labelling Requirements Summary', 1.1, 'Labeling Requirement', 'pdf', 4),
    marketDoc('mkt-gb-2', 'Distributor Correspondence', 0.4, 'Correspondence', 'pdf', 12, 'Outdated'),
  ],
};
/** Days since each sample market was last updated */
const SEED_MARKET_UPDATED: Record<string, number> = { US: 3, CA: 6, MX: 10, BR: 8, FR: 5, GB: 4, AU: 25, DE: 2, AR: 9, JM: 14, ZA: 14, NG: 14, GH: 14 };

/** A short sample change history for each market */
function seedHistory(code: string, compliance: ComplianceState): MarketEvent[] {
  const d = SEED_MARKET_UPDATED[code] ?? 7;
  const docs = SEED_MARKET_DOCS[code] ?? [];
  return [
    { id: `${code}-h1`, at: daysAgo(d), by: SEED_USER, text: `Compliance status set to ${compliance}` },
    ...docs.slice(0, 2).map((x, i) => ({ id: `${code}-h${i + 2}`, at: x.added ?? x.updated, by: SEED_USER, text: `Uploaded ${x.fileName}` })),
    { id: `${code}-h9`, at: daysAgo(d + 20), by: SEED_USER, text: 'Market added to the workspace' },
  ];
}

/** Saved country state (browser localStorage). Only the 12 launch countries are restored; the versioned key lets a future format replace it safely. */
const MARKETS_KEY = 'ai-sea.markets.v1';
type SavedMarket = Pick<Market, 'infoStatus' | 'compliance' | 'updated' | 'updatedBy' | 'history'>;
function loadSavedMarkets(): Record<string, Partial<SavedMarket>> {
  try {
    const raw = JSON.parse(localStorage.getItem(MARKETS_KEY) ?? '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}
function saveMarkets(list: Market[]) {
  try {
    const out: Record<string, SavedMarket> = {};
    for (const m of list) out[m.code] = { infoStatus: m.infoStatus, compliance: m.compliance, updated: m.updated, updatedBy: m.updatedBy, history: m.history };
    localStorage.setItem(MARKETS_KEY, JSON.stringify(out));
  } catch {
    /* storage unavailable (private window, quota) — the app keeps working in memory */
  }
}
const isInfo = (v: unknown): v is InfoState => v === 'Available' || v === 'Missing';
const isCompliance = (v: unknown): v is ComplianceState => v === 'Ready' || v === 'Pending';

/** Product Image card artwork from the client design (SEA-001) */
const SEED_SHOWCASE: Record<string, Product['showcase']> = {
  'SEA-001': { single: '/products/space-sea001-can.png', six: '/products/space-sea001-6.png', twelve: '/products/space-sea001-12.png' },
};

/** Sample files attached to each product — the files open as generated placeholders */
const productDoc = (id: string, name: string, size: number, ext: string, age: number): BrandDocument => sampleDoc(id, name, size, daysAgo(age), ext);
const SEED_PRODUCT_FILES: Record<string, BrandDocument[]> = {
  'SEA-001': [
    productDoc('p1-1', 'Marketing Presentation', 12.4, 'pdf', 8),
    productDoc('p1-2', 'Marketing Presentation', 8.6, 'pptx', 10),
    productDoc('p1-3', 'Packaging Assets', 45.8, 'zip', 16),
  ],
  'SEA-002': [
    productDoc('p2-1', 'Sugar Free Spec Sheet', 1.8, 'pdf', 5),
    productDoc('p2-2', 'Green Edition Can Artwork', 22.3, 'ai', 12),
  ],
  'SEA-003': [
    productDoc('p3-1', 'Ficha Técnica', 2.2, 'pdf', 7),
    productDoc('p3-2', 'Supremo Launch Deck', 9.4, 'pptx', 14),
    productDoc('p3-3', 'Etiqueta Nutricional', 0.9, 'docx', 20),
  ],
  'SEA-004': [productDoc('p4-1', 'Supremo Sugar Free Packaging Files', 38.1, 'zip', 9)],
};

const SEED_BRANDS: Brand[] = [
  {
    id: 'supreme',
    name: 'Supreme',
    tagline: seedBrands[0].tagline,
    description: 'Premium energy, maximum performance. Crafted for those who demand more from every moment.',
    logo: '/brands/logo-supreme.png',
    banner: '/brands/banner-supreme.png',
    preview: '/brands/preview-can.png',
    language: 'EN',
    assets: [
      art('supreme-logo-art', 'Brand Logo', 'Logo & Brand Assets', '/brands/asset-logo.png', 20),
      art('supreme-cover', 'Cover Photo', 'Marketing Images', '/brands/asset-cover.png', 18),
      art('supreme-12', 'Premium Edition 12-pack', 'Product Images', '/brands/asset-12pack.png', 16),
      art('supreme-6', 'Premium Edition 6-pack', 'Product Images', '/brands/asset-6pack.png', 16),
      art('supreme-feature', 'Feature Image', 'Marketing Images', '/brands/asset-feature.png', 12),
      art('supreme-12b', 'Premium Edition 12-pack', 'Product Images', '/brands/asset-12pack-2.png', 9),
    ],
    documents: [
      sampleDoc('doc-mkt-pdf', 'Marketing Presentation', 12.4, '2026-10-20T10:24:00', 'pdf'),
      sampleDoc('doc-mkt-pptx', 'Marketing Presentation', 8.6, '2026-10-18T14:15:00', 'pptx'),
      sampleDoc('doc-desc', 'Product Description', 2.1, '2026-10-15T11:32:00', 'docx'),
      sampleDoc('doc-pack', 'Packaging Assets', 45.8, '2026-10-12T16:20:00', 'zip'),
      sampleDoc('doc-cert', 'Compliance Certificate', 3.9, '2026-10-10T13:45:00', 'pdf'),
      sampleDoc('doc-logo', 'Logo Source File', 5.2, '2026-10-08T09:18:00', 'ai'),
    ],
  },
  {
    id: 'supremo',
    name: 'Supremo',
    tagline: 'Premium energy for every moment.',
    description: 'The Spanish-language Supremo line — Bebida Energética in Premium and Green editions.',
    logo: '/brands/logo-green.png',
    banner: '/brands/banner-green.png',
    language: 'ES',
    assets: [art('supremo-cover', 'Cover Photo', 'Marketing Images', '/brands/banner-green.png', 14), ...seedAssets('Supremo')],
    documents: [sampleDoc('doc-supremo-guidelines', 'Brand Guidelines', 4.2, daysAgo(7))],
  },
  // Example brands for the multi-brand demo (no products yet)
  {
    id: 'supreme-zero',
    name: 'Supreme Zero',
    tagline: 'Zero sugar. Full energy.',
    description: 'Example brand — a zero-sugar line, set up to show how one company manages several brands.',
    logo: '/brands/logo-zero.png',
    banner: '/brands/banner-zero.png',
    language: 'EN',
    assets: [art('zero-cover', 'Cover Photo', 'Marketing Images', '/brands/banner-zero.png', 6)],
    documents: [sampleDoc('doc-zero-guidelines', 'Brand Guidelines', 3.4, daysAgo(5))],
  },
  {
    id: 'supreme-hot',
    name: 'Supreme Hot',
    tagline: 'Energy for every workout.',
    description: 'Example brand — a high-intensity line, set up to show how one company manages several brands.',
    logo: '/brands/logo-hot.png',
    banner: '/brands/banner-hot.png',
    language: 'EN',
    assets: [art('hot-cover', 'Cover Photo', 'Marketing Images', '/brands/banner-hot.png', 4)],
    documents: [],
  },
];

/** Saved campaigns (browser localStorage) */
const CAMPAIGNS_KEY = 'ai-sea.moon.v2';
function loadCampaigns(): Campaign[] {
  try {
    const raw = JSON.parse(localStorage.getItem(CAMPAIGNS_KEY) ?? '[]');
    return Array.isArray(raw) ? raw.filter((c) => c && typeof c.id === 'string').map(normalizeCampaign) : [];
  } catch {
    return [];
  }
}
function saveCampaigns(list: Campaign[]) {
  try {
    localStorage.setItem(CAMPAIGNS_KEY, JSON.stringify(list));
  } catch {
    /* storage full or unavailable — the app keeps working in memory */
  }
}

type Store = {
  company: Company;
  setCompany: (c: Company) => void;
  signedIn: boolean;
  userEmail: string;
  userName: string;
  /** True right after sign-up (drives the 'Account created' note in onboarding) */
  newAccount: boolean;
  /** Prototype auth — accounts live in memory only */
  login: (email: string, password: string) => boolean;
  register: (name: string, email: string, password: string) => boolean;
  hasAccount: (email: string) => boolean;
  resetPassword: (email: string, password: string) => boolean;
  signOut: () => void;

  subscription: Subscription;
  setSubscription: (s: Subscription) => void;

  brands: Brand[];
  saveBrand: (b: Brand) => void;
  /** Removes the brand record only — its products, content and translations are kept */
  removeBrand: (id: string) => void;

  products: Product[];
  addProduct: (p: Product) => void;
  updateProduct: (sku: string, patch: Partial<Product>) => void;
  /** Removes a product and its stock lines (single, 6-pack, 12-pack) */
  removeProduct: (sku: string) => void;
  masterContent: (sku: string) => ProductContent;
  saveMasterContent: (sku: string, c: ProductContent) => void;

  /** Languages in this workspace, in display order (English first) */
  workspaceLanguages: LangCode[];
  /** Adds a catalog language to the workspace and marks it Active */
  addLanguage: (code: LangCode) => void;
  activeLanguages: LangCode[];
  toggleLanguage: (code: LangCode) => void;

  /** Brand translations, keyed brandId:LANG (Bilingual Branding) */
  brandTranslations: Record<string, BrandTranslation>;
  saveBrandTranslation: (brandId: string, lang: LangCode, t: Omit<BrandTranslation, 'updated'>) => void;

  translations: Record<string, Translation>;
  getTranslation: (sku: string, lang: LangCode) => Translation | undefined;
  saveTranslation: (sku: string, lang: LangCode, t: Translation) => void;

  markets: Market[];
  updateMarket: (code: string, patch: Partial<Market>) => void;
  /** Adds a market the team wants to track — starts as Information Missing / Pending with no documents */
  addMarket: (country: string, code: string, details?: { region: string; authority: { name: string; url: string }; languages: LangCode[] }) => void;
  /** Saves a team change to a market: stamps Last Updated / by and adds it to the market history */
  recordMarket: (code: string, patch: Partial<Market>, text: string) => void;

  inventory: InventoryItem[];
  /** Adds a product record with its initial stock; returns the new id */
  addInventoryItem: (item: NewInventoryItem) => string;
  /** Adds (positive) or removes (negative) units and logs the change in the stock history */
  adjustStock: (id: string, change: number, note: string) => void;
  /** Edits one stock-history entry (amount and note); later entries and the item's stock are recalculated */
  editStockChange: (id: string, changeId: string, change: number, note: string) => void;

  campaigns: Campaign[];
  /** Adds or replaces a campaign (matched by id) and stamps Last Updated */
  saveCampaign: (c: Campaign) => void;
  removeCampaign: (id: string) => void;
};

const Ctx = createContext<Store | null>(null);

type Account = { name: string; email: string; password: string };

/** Demo login for returning users (prototype only — shown on the sign-in screen) */
export const DEMO_ACCOUNT: Account = { name: 'John Richards', email: 'demo@supreme-energy.com', password: 'Supreme2026' };

const norm = (e: string) => e.trim().toLowerCase();

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [company, setCompany] = useState<Company>({
    name: seedCompany.name,
    registration: '',
    website: 'supremerewardshub.com',
    contactName: seedCompany.user.name,
    contactEmail: 'john.richards@example.com',
    contactPhone: '',
    contactRole: 'Brand Manager',
    businessType: 'Beverage brand owner',
    country: 'United States',
    ownership: 'Private',
  });
  const [signedIn, setSignedIn] = useState(true);
  const [accounts, setAccounts] = useState<Account[]>([DEMO_ACCOUNT]);
  const [userEmail, setUserEmail] = useState(DEMO_ACCOUNT.email);
  const [userName, setUserName] = useState(DEMO_ACCOUNT.name);
  const [newAccount, setNewAccount] = useState(false);
  const [subscription, setSubscription] = useState<Subscription>({ plan: 'monthly', status: 'trial', trialDay: 1 });
  const [brands, setBrands] = useState<Brand[]>(SEED_BRANDS);
  const [products, setProducts] = useState<Product[]>(seedProducts.map((p) => ({ ...p, type: 'Energy Drink', size: `${p.size} · Can`, showcase: SEED_SHOWCASE[p.sku], files: SEED_PRODUCT_FILES[p.sku] ?? [] })));
  const [content, setContent] = useState<Record<string, ProductContent>>({});
  const [workspaceLanguages, setWorkspaceLanguages] = useState<LangCode[]>(STARTING_LANGUAGES);
  const [activeLanguages, setActiveLanguages] = useState<LangCode[]>(STARTING_LANGUAGES);
  const [brandTranslations, setBrandTranslations] = useState<Record<string, BrandTranslation>>({});
  const [translations, setTranslations] = useState<Record<string, Translation>>(seedTranslations);
  const [markets, setMarkets] = useState<Market[]>(() => {
    const saved = loadSavedMarkets();
    return seedMarkets.map((m) => {
      const base: Market = {
        ...m,
        ...marketProfileFor(m.code),
        updated: daysAgo(SEED_MARKET_UPDATED[m.code] ?? 7),
        updatedBy: SEED_USER,
        history: seedHistory(m.code, m.compliance),
        documents: SEED_MARKET_DOCS[m.code] ?? [],
      };
      const s = saved[m.code];
      if (!s) return base;
      const infoStatus = isInfo(s.infoStatus) ? s.infoStatus : base.infoStatus;
      const compliance = isCompliance(s.compliance) ? s.compliance : base.compliance;
      return {
        ...base,
        infoStatus,
        // Missing information can never be Ready, even from older saved data
        compliance: infoStatus === 'Missing' ? 'Pending' : compliance,
        updated: typeof s.updated === 'string' ? s.updated : base.updated,
        updatedBy: typeof s.updatedBy === 'string' ? s.updatedBy : base.updatedBy,
        history: Array.isArray(s.history) ? s.history : base.history,
      };
    });
  });
  useEffect(() => saveMarkets(markets), [markets]);
  const [inventory, setInventory] = useState<InventoryItem[]>(seedInventory);
  const [campaigns, setCampaigns] = useState<Campaign[]>(loadCampaigns);
  useEffect(() => saveCampaigns(campaigns), [campaigns]);

  const masterContent = useCallback(
    (sku: string) => {
      if (content[sku]) return content[sku];
      const p = products.find((x) => x.sku === sku);
      return contentFor(sku, p?.brand === 'Supremo' ? 'ES' : 'EN');
    },
    [content, products],
  );

  const value = useMemo<Store>(
    () => ({
      company,
      setCompany,
      signedIn,
      userEmail,
      userName,
      newAccount,
      login: (email, password) => {
        const a = accounts.find((x) => x.email === norm(email));
        if (!a || a.password !== password) return false;
        setUserEmail(a.email);
        setUserName(a.name);
        setSignedIn(true);
        setNewAccount(false);
        return true;
      },
      register: (name, email, password) => {
        if (accounts.some((x) => x.email === norm(email))) return false;
        const a = { name: name.trim(), email: norm(email), password };
        setAccounts((l) => [...l, a]);
        setUserEmail(a.email);
        setUserName(a.name);
        setSignedIn(true);
        setNewAccount(true);
        // New account: onboarding fills in the company profile
        setCompany((c) => ({
          ...c,
          name: '',
          registration: '',
          website: '',
          contactName: a.name,
          contactEmail: a.email,
          contactPhone: '',
          contactRole: '',
          businessType: '',
          country: '',
        }));
        // A new company starts with an empty inventory
        setInventory([]);
        return true;
      },
      hasAccount: (email) => accounts.some((x) => x.email === norm(email)),
      resetPassword: (email, password) => {
        if (!accounts.some((x) => x.email === norm(email))) return false;
        setAccounts((l) => l.map((x) => (x.email === norm(email) ? { ...x, password } : x)));
        return true;
      },
      signOut: () => setSignedIn(false),
      subscription,
      setSubscription,
      brands,
      removeBrand: (id) => setBrands((list) => list.filter((b) => b.id !== id)),
      saveBrand: (b) => {
        // Products reference their brand by name — keep them linked on rename
        const before = brands.find((x) => x.id === b.id);
        if (before && before.name !== b.name) setProducts((list) => list.map((p) => (p.brand === before.name ? { ...p, brand: b.name } : p)));
        setBrands((list) => (list.some((x) => x.id === b.id) ? list.map((x) => (x.id === b.id ? b : x)) : [...list, b]));
      },
      products,
      addProduct: (p) => setProducts((list) => [...list, p]),
      updateProduct: (sku, patch) => setProducts((list) => list.map((p) => (p.sku === sku ? { ...p, ...patch } : p))),
      removeProduct: (sku) => {
        setProducts((list) => list.filter((p) => p.sku !== sku));
        setInventory((list) => list.filter((i) => i.sku !== sku && !i.sku.startsWith(`${sku}-`)));
      },
      masterContent,
      saveMasterContent: (sku, c) => setContent((m) => ({ ...m, [sku]: c })),
      workspaceLanguages,
      addLanguage: (code) => {
        setWorkspaceLanguages((list) => (list.includes(code) ? list : [...list, code]));
        setActiveLanguages((list) => (list.includes(code) ? list : [...list, code]));
      },
      activeLanguages,
      toggleLanguage: (code) =>
        setActiveLanguages((list) => (list.includes(code) ? list.filter((c) => c !== code) : [...list, code])),
      brandTranslations,
      saveBrandTranslation: (brandId, lang, t) =>
        setBrandTranslations((m) => ({ ...m, [`${brandId}:${lang}`]: { ...t, updated: new Date().toISOString() } })),
      translations,
      getTranslation: (sku, lang) => translations[tKey(sku, lang)],
      saveTranslation: (sku, lang, t) => {
        setTranslations((m) => ({ ...m, [tKey(sku, lang)]: t }));
        if (t.status === 'Ready for use') {
          setProducts((list) =>
            list.map((p) =>
              p.sku === sku
                ? {
                    ...p,
                    readyLanguages: p.readyLanguages.includes(lang) ? p.readyLanguages : [...p.readyLanguages, lang],
                    pendingLanguages: p.pendingLanguages.filter((l) => l !== lang),
                  }
                : p,
            ),
          );
        }
      },
      markets,
      addMarket: (country, code, details) =>
        setMarkets((list) =>
          list.some((m) => m.code === code)
            ? list
            : [
                ...list,
                { country, code, infoStatus: 'Missing', compliance: 'Pending', languages: details?.languages.length ? details.languages : ['EN'], ...marketProfileFor(code), ...(details ? { region: details.region, authority: details.authority } : {}), updated: new Date().toISOString(), updatedBy: userName || 'Your team', history: [], documents: [] },
              ],
        ),
      updateMarket: (code, patch) => setMarkets((list) => list.map((m) => (m.code === code ? { ...m, ...patch } : m))),
      recordMarket: (code, patch, text) => {
        const at = new Date().toISOString();
        const by = userName || 'Your team';
        setMarkets((list) =>
          list.map((m) =>
            m.code === code ? { ...m, ...patch, updated: at, updatedBy: by, history: [{ id: `${code}-${Date.now().toString(36)}`, at, by, text }, ...m.history] } : m,
          ),
        );
      },
      inventory,
      addInventoryItem: (item) => {
        const now = new Date().toISOString();
        const id = `inv-${Date.now().toString(36)}`;
        setInventory((list) => [
          {
            ...item,
            id,
            theme: 'blue',
            lowAt: LOW_STOCK_THRESHOLD,
            updated: now,
            history: [{ id: `${id}-h0`, at: now, change: item.stock, after: item.stock, note: 'Initial stock' }],
          },
          ...list,
        ]);
        return id;
      },
      adjustStock: (id, change, note) => {
        const now = new Date().toISOString();
        setInventory((list) =>
          list.map((it) => {
            if (it.id !== id) return it;
            const after = Math.max(0, it.stock + change);
            const entry = { id: `${id}-h${Date.now().toString(36)}`, at: now, change: after - it.stock, after, note };
            return { ...it, stock: after, updated: now, history: [entry, ...it.history] };
          }),
        );
      },
      editStockChange: (id, changeId, change, note) =>
        setInventory((list) =>
          list.map((it) => {
            if (it.id !== id) return it;
            const replayed = replayHistory(it.history, changeId, change);
            if (!replayed) return it;
            const history = replayed.map((h) => (h.id === changeId ? { ...h, note } : h));
            return { ...it, history, stock: history[0]?.after ?? it.stock };
          }),
        ),
      campaigns,
      saveCampaign: (c) =>
        setCampaigns((list) => {
          const next = { ...c, updatedAt: new Date().toISOString() };
          return list.some((x) => x.id === c.id) ? list.map((x) => (x.id === c.id ? next : x)) : [next, ...list];
        }),
      removeCampaign: (id) => setCampaigns((list) => list.filter((x) => x.id !== id)),
    }),
    [company, signedIn, userEmail, userName, newAccount, accounts, subscription, brands, products, masterContent, workspaceLanguages, activeLanguages, brandTranslations, translations, markets, inventory, campaigns],
  );

  return createElement(Ctx.Provider, { value }, children);
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside <AppProvider>');
  return s;
}

/** Plan definitions — prices confirmed in the client requirements */
export const PLANS: Record<
  PlanId,
  { id: PlanId; name: string; perMonth: number; billedLabel: string; total?: number; savings?: number; badge?: string }
> = {
  monthly: { id: 'monthly', name: 'Monthly', perMonth: 499, billedLabel: 'per month' },
  annual: {
    id: 'annual',
    name: '12-Month',
    perMonth: 399,
    billedLabel: 'per month equivalent',
    total: 4788,
    savings: 1200,
    badge: 'Best value',
  },
};

export const TRIAL_DAYS = 7;
/** Days remaining including today: day 1 of the trial shows the full period, the last day shows 1 */
export const trialDaysLeft = (day: number) => Math.max(0, TRIAL_DAYS - day + 1);
export const daysLeftText = (day: number) => `${trialDaysLeft(day)} ${trialDaysLeft(day) === 1 ? 'Day' : 'Days'} Left`;
