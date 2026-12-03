/**
 * SAMPLE DATA — the prototype is not connected to a backend.
 * Every figure here is illustrative and must be labelled as such in the UI.
 */

export const company = {
  name: 'Supreme Energy Beverages',
  user: { name: 'John Richards', firstName: 'John', role: 'Admin', initials: 'JR' },
};

export const subscription = {
  status: 'trial' as const,
  plan: 'Monthly',
  pricePerMonth: 499,
  trialDays: 7,
  trialDayCurrent: 1,
};

export const brands = [
  { id: 'supreme', name: 'Supreme', tagline: 'More Energy. A Brighter Tomorrow.', language: 'EN' },
  { id: 'supremo', name: 'Supremo', tagline: 'Bebida Energética — Spanish-language edition', language: 'ES' },
] as const;

/**
 * Supported-language catalog. `flag` is the ISO country code of the flag shown beside the language.
 * The first five are the workspace's starting languages (sample content exists for them);
 * the rest can be added from Bilingual Branding → Add Language.
 */
export const LANGUAGE_CATALOG = [
  { code: 'EN', name: 'English', native: 'English', dir: 'LTR', flag: 'us', isDefault: true },
  { code: 'ES', name: 'Spanish', native: 'Español', dir: 'LTR', flag: 'es', isDefault: false },
  { code: 'FR', name: 'French', native: 'Français', dir: 'LTR', flag: 'fr', isDefault: false },
  { code: 'AR', name: 'Arabic', native: 'العربية', dir: 'RTL', flag: 'sa', isDefault: false },
  { code: 'ZH', name: 'Chinese', native: '中文', dir: 'LTR', flag: 'cn', isDefault: false },
  { code: 'BN', name: 'Bengali', native: 'বাংলা', dir: 'LTR', flag: 'bd', isDefault: false },
  { code: 'NL', name: 'Dutch', native: 'Nederlands', dir: 'LTR', flag: 'nl', isDefault: false },
  { code: 'DE', name: 'German', native: 'Deutsch', dir: 'LTR', flag: 'de', isDefault: false },
  { code: 'HE', name: 'Hebrew', native: 'עברית', dir: 'RTL', flag: 'il', isDefault: false },
  { code: 'HI', name: 'Hindi', native: 'हिन्दी', dir: 'LTR', flag: 'in', isDefault: false },
  { code: 'ID', name: 'Indonesian', native: 'Bahasa Indonesia', dir: 'LTR', flag: 'id', isDefault: false },
  { code: 'IT', name: 'Italian', native: 'Italiano', dir: 'LTR', flag: 'it', isDefault: false },
  { code: 'JA', name: 'Japanese', native: '日本語', dir: 'LTR', flag: 'jp', isDefault: false },
  { code: 'KO', name: 'Korean', native: '한국어', dir: 'LTR', flag: 'kr', isDefault: false },
  { code: 'MS', name: 'Malay', native: 'Bahasa Melayu', dir: 'LTR', flag: 'my', isDefault: false },
  { code: 'PL', name: 'Polish', native: 'Polski', dir: 'LTR', flag: 'pl', isDefault: false },
  { code: 'PT', name: 'Portuguese', native: 'Português', dir: 'LTR', flag: 'pt', isDefault: false },
  { code: 'RU', name: 'Russian', native: 'Русский', dir: 'LTR', flag: 'ru', isDefault: false },
  { code: 'SV', name: 'Swedish', native: 'Svenska', dir: 'LTR', flag: 'se', isDefault: false },
  { code: 'TH', name: 'Thai', native: 'ไทย', dir: 'LTR', flag: 'th', isDefault: false },
  { code: 'TR', name: 'Turkish', native: 'Türkçe', dir: 'LTR', flag: 'tr', isDefault: false },
  { code: 'UR', name: 'Urdu', native: 'اردو', dir: 'RTL', flag: 'pk', isDefault: false },
  { code: 'VI', name: 'Vietnamese', native: 'Tiếng Việt', dir: 'LTR', flag: 'vn', isDefault: false },
] as const;

export type Language = (typeof LANGUAGE_CATALOG)[number];
export type LangCode = Language['code'];

/** Platform languages: English, Spanish, French, Portuguese and German. Any other catalog language can still be added from Bilingual Branding. */
export const STARTING_LANGUAGES: LangCode[] = ['EN', 'ES', 'FR', 'PT', 'DE'];
export const languages = STARTING_LANGUAGES.map((c) => LANGUAGE_CATALOG.find((l) => l.code === c)!);

export const langInfo = (code: LangCode): Language => LANGUAGE_CATALOG.find((l) => l.code === code) ?? LANGUAGE_CATALOG[0];

export const kpis = [
  { id: 'products', label: 'Products', value: 12, hint: 'across 2 brands', accent: 'var(--site-cyan)' },
  { id: 'markets', label: 'Markets', value: 6, hint: 'countries & regions', accent: 'var(--site-green)' },
  { id: 'languages', label: 'Languages', value: 5, hint: 'English default', accent: 'var(--site-olive)' },
  { id: 'ready', label: 'Content Ready', value: 48, hint: 'items marked ready', accent: 'var(--site-gold)' },
] as const;

/** Content items by workflow stage */
export const pipeline = [
  { stage: 'Draft', count: 9, color: 'var(--text-muted)' },
  { stage: 'In translation', count: 7, color: 'var(--accent-orange)' },
  { stage: 'Review required', count: 6, color: 'var(--warning)' },
  { stage: 'Ready for use', count: 48, color: 'var(--success)' },
] as const;
export type ActivityKind = 'content' | 'translation' | 'market' | 'approved' | 'inventory';

export const activity: { kind: ActivityKind; text: string; meta: string; time: string }[] = [
  { kind: 'translation', text: 'French label content prepared', meta: 'Supreme Energy Drink · FR', time: '2 hours ago' },
  { kind: 'content', text: 'Product content updated', meta: 'Supreme Sugar Free · Green Edition', time: '5 hours ago' },
  { kind: 'market', text: 'New market added', meta: 'Canada', time: '1 day ago' },
  { kind: 'approved', text: 'Spanish content marked ready', meta: 'Supremo Bebida Energética · ES', time: '1 day ago' },
  { kind: 'inventory', text: 'Stock level updated', meta: 'SEA-004 · Supremo Sugar Free', time: '2 days ago' },
];

export type ProductTheme = 'blue' | 'green' | 'red' | 'citrus';

/**
 * Product images are the client's real can artwork, cut out from the
 * supremerewardshub.com hero lineup (public/products/Group-42-1.png).
 * Readiness / status values are sample data.
 */
export const products: {
  sku: string;
  brand: string;
  name: string;
  edition: string;
  flavor: string;
  size: string;
  image: string;
  packImage6: string;
  packImage12: string;
  theme: ProductTheme;
  readyLanguages: LangCode[];
  pendingLanguages: LangCode[];
  status: 'Ready for use' | 'In translation' | 'Review required';
}[] = [
  {
    sku: 'SEA-001',
    brand: 'Supreme',
    name: 'Supreme Energy Drink',
    edition: 'Premium Edition',
    flavor: 'Citrus Original',
    size: '355 ml',
    image: '/products/can-energy-premium.png',
    packImage6: '/products/6-Pack-Blue.png',
    packImage12: '/products/12-Pack-Blue.png',
    theme: 'blue',
    readyLanguages: ['EN', 'ES', 'FR'],
    pendingLanguages: ['PT', 'DE'],
    status: 'In translation',
  },
  {
    sku: 'SEA-002',
    brand: 'Supreme',
    name: 'Supreme Sugar Free',
    edition: 'Green Edition',
    flavor: 'Citrus Mixed',
    size: '355 ml',
    image: '/products/can-energy-green.png',
    packImage6: '/products/6-Pack-Green.png',
    packImage12: '/products/12-Pack-Green.png',
    theme: 'green',
    readyLanguages: ['EN', 'ES', 'FR', 'PT', 'DE'],
    pendingLanguages: [],
    status: 'Ready for use',
  },
  {
    sku: 'SEA-003',
    brand: 'Supremo',
    name: 'Supremo Bebida Energética',
    edition: 'Premium Edition',
    flavor: 'Citrus Original',
    size: '355 ml',
    image: '/products/can-bebida-premium.png',
    packImage6: '/products/6-Pack-Blue-2.png',
    packImage12: '/products/12-Pack-Blue-2.png',
    theme: 'red',
    readyLanguages: ['ES', 'EN'],
    pendingLanguages: ['FR'],
    status: 'Review required',
  },
  {
    sku: 'SEA-004',
    brand: 'Supremo',
    name: 'Supremo Sugar Free',
    edition: 'Green Edition',
    flavor: 'Citrus Mixed',
    size: '355 ml',
    image: '/products/can-bebida-green.png',
    packImage6: '/products/6-Pack-Green-2.png',
    packImage12: '/products/12-Pack-Green-2.png',
    theme: 'citrus',
    readyLanguages: ['ES', 'EN'],
    pendingLanguages: ['FR', 'PT'],
    status: 'In translation',
  },
];

/** Recorded by the company's own team — never an automated legal approval */
export type InfoState = 'Available' | 'Missing';
export type ComplianceState = 'Ready' | 'Pending';

/**
 * Which languages each country's label and content are prepared in. This is the single, editable mapping:
 * change a line here (or edit a market's languages in the app) and the country page follows.
 * Countries not listed (added later) start with English.
 */
export const COUNTRY_LANGUAGES: Record<string, LangCode[]> = {
  US: ['EN'],
  CA: ['EN', 'FR'],
  MX: ['ES'],
  BR: ['PT'],
  DE: ['DE'],
  FR: ['FR'],
  GB: ['EN'],
  AR: ['ES'],
  JM: ['EN'],
  ZA: ['EN'],
  NG: ['EN'],
  GH: ['EN'],
  // Countries the team can add later
  ES: ['ES'],
  IT: ['IT'],
  NL: ['NL'],
  AE: ['AR', 'EN'],
  SA: ['AR', 'EN'],
  IN: ['EN', 'HI'],
  JP: ['JA'],
  CN: ['ZH'],
  BD: ['BN', 'EN'],
};

/**
 * First edition: the 12 launch countries, in the order the client listed them.
 * Ireland is planned for a later update and is intentionally not part of this list.
 * Information (Available / Missing) and Compliance Status (Ready / Pending) are separate, team-recorded sample values.
 * A country is never Ready while its information is Missing.
 */
export const markets: { country: string; code: string; infoStatus: InfoState; compliance: ComplianceState; languages: LangCode[] }[] = (
  [
    ['United States', 'US', 'Available', 'Ready'],
    ['Canada', 'CA', 'Available', 'Pending'],
    ['Mexico', 'MX', 'Available', 'Pending'],
    ['Brazil', 'BR', 'Available', 'Ready'],
    ['Germany', 'DE', 'Missing', 'Pending'],
    ['France', 'FR', 'Available', 'Pending'],
    ['United Kingdom (Great Britain)', 'GB', 'Available', 'Ready'],
    ['Argentina', 'AR', 'Missing', 'Pending'],
    ['Jamaica', 'JM', 'Missing', 'Pending'],
    ['South Africa', 'ZA', 'Missing', 'Pending'],
    ['Nigeria', 'NG', 'Missing', 'Pending'],
    ['Ghana', 'GH', 'Missing', 'Pending'],
  ] as [string, string, InfoState, ComplianceState][]
).map(([country, code, infoStatus, compliance]) => ({ country, code, infoStatus, compliance, languages: COUNTRY_LANGUAGES[code] ?? ['EN'] }));
