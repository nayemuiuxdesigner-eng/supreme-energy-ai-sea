/** Brand Management helpers — counts, status, file formatting and document files. */
import type { Brand, BrandDocument, Market, Product } from '../app/store';

/** Logo used until a brand uploads its own */
export const DEFAULT_LOGO = '/brand/supreme-icon.png';

/**
 * Brand status: Inactive when the company deactivated it; otherwise derived —
 * a brand with products is Active, a new brand without products is still In setup.
 */
export type BrandStatus = 'Active' | 'In setup' | 'Inactive';

export function brandStats(brand: Brand, products: Product[], markets: Market[]) {
  const items = products.filter((p) => p.brand === brand.name);
  // Markets where at least one of the brand's editions has content ready in every market language
  const inMarkets = markets.filter((m) => items.some((p) => m.languages.every((l) => p.readyLanguages.includes(l))));
  const status: BrandStatus = brand.inactive ? 'Inactive' : items.length ? 'Active' : 'In setup';
  return { items, products: items.length, markets: inMarkets.length, marketList: inMarkets, status };
}

export const BRAND_STATUS_TONE = { Active: 'success', 'In setup': 'progress', Inactive: 'neutral' } as const;

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/* ---------- Documents ---------- */

/** File types accepted for brand documents */
export const DOC_ACCEPT = '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.png,.jpg,.jpeg';
export const DOC_TYPES_LABEL = 'PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, PNG or JPG';
export const DOC_MAX_MB = 25;
const DOC_EXT = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'png', 'jpg', 'jpeg'];

export const fileExt = (name: string) => (name.split('.').pop() ?? '').toLowerCase();
export const docTypeLabel = (fileName: string) => {
  const e = fileExt(fileName);
  return e === 'jpeg' ? 'JPG' : e.toUpperCase() || 'FILE';
};
export const isAcceptedDoc = (file: File) => DOC_EXT.includes(fileExt(file.name));
/** The browser can show PDFs and images inline; Office files download instead */
export const canPreview = (d: Pick<BrandDocument, 'fileName'>) => ['pdf', 'png', 'jpg', 'jpeg'].includes(fileExt(d.fileName));
export const isImageDoc = (d: Pick<BrandDocument, 'fileName'>) => ['png', 'jpg', 'jpeg'].includes(fileExt(d.fileName));

/** Placeholder PDFs for sample documents, generated once per document */
const placeholders = new Map<string, string>();

export async function documentUrl(d: BrandDocument, brandName: string): Promise<string> {
  if (d.url) return d.url;
  const cached = placeholders.get(d.id);
  if (cached) return cached;
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  pdf.setFillColor(0, 0, 0);
  pdf.rect(0, 0, 210, 40, 'F');
  pdf.setTextColor(94, 200, 255);
  pdf.setFont('helvetica', 'bolditalic');
  pdf.setFontSize(18);
  pdf.text('SUPREME ENERGY Ai-SEA', 18, 22);
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.text(`${brandName} · Brand document`, 18, 31);
  pdf.setTextColor(20, 20, 20);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(22);
  pdf.text(d.name, 18, 62);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);
  pdf.setTextColor(90, 90, 90);
  pdf.text(
    pdf.splitTextToSize(
      'Sample document. In the live platform this is the original file your company uploaded — it is opened and downloaded exactly as provided.',
      172,
    ),
    18,
    74,
  );
  const url = URL.createObjectURL(pdf.output('blob'));
  placeholders.set(d.id, url);
  return url;
}

export function downloadUrl(url: string, fileName: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/* ---------- Visual assets ---------- */

/** "10 Nov, 2026" — the date format of the client asset cards */
export const formatDayMonth = (iso: string) => {
  const d = new Date(iso);
  return `${d.getDate()} ${d.toLocaleDateString('en-US', { month: 'short' })}, ${d.getFullYear()}`;
};

/** "Oct 20, 2026" */
export const formatDay = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

/** "Oct 20, 2026, 10:24 AM" — document table timestamps */
export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** File extension of an image source (data URL or path), upper-cased: PNG, JPG, WEBP */
export const imageType = (src: string, fileName?: string) => {
  const m = src.match(/^data:image\/([a-z+]+)/i);
  const e = m ? m[1] : fileExt(fileName ?? src.split('?')[0]);
  return e === 'jpeg' ? 'JPG' : e === 'svg+xml' ? 'SVG' : e.toUpperCase() || 'IMG';
};

/** Byte size of a data URL without decoding it */
export const dataUrlBytes = (src: string) => {
  const i = src.indexOf(',');
  return i < 0 ? 0 : Math.floor(((src.length - i - 1) * 3) / 4);
};
