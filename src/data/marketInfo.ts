/**
 * Sample regulatory information per market, as a team would maintain it.
 * Informational notes only — not legal advice, approval or government verification.
 */
export type MarketSection = { text: string; points: string[] };
export type MarketSectionKey = 'overview' | 'labeling' | 'required' | 'guidelines' | 'notes';
export type MarketInfo = Record<MarketSectionKey, MarketSection>;

export const MARKET_SECTIONS: { key: MarketSectionKey; title: string }[] = [
  { key: 'overview', title: 'Overview' },
  { key: 'labeling', title: 'Labeling Requirements' },
  { key: 'required', title: 'Required Information' },
  { key: 'guidelines', title: 'Other Guidelines' },
  { key: 'notes', title: 'Important Notes' },
];

export type MarketProfile = {
  region: string;
  /** The authority the team follows, with its official website (opened in a new tab) */
  authority: { name: string; url: string };
  info: MarketInfo;
};

const s = (text: string, points: string[] = []): MarketSection => ({ text, points });
const EMPTY_INFO: MarketInfo = { overview: s(''), labeling: s(''), required: s(''), guidelines: s(''), notes: s('') };

const EU_REQUIRED = s('Mandatory particulars the team checks on every EU label.', [
  'Product name and ingredient list',
  'Allergens highlighted in the ingredient list',
  'Net quantity and best-before date',
  'Nutrition declaration per 100 ml',
  'Name and address of the food business operator',
]);

const PROFILES: Record<string, MarketProfile> = {
  US: {
    region: 'North America',
    authority: { name: 'FDA (Food and Drug Administration)', url: 'https://www.fda.gov' },
    info: {
      overview: s(
        'Energy drinks are sold in the United States as conventional beverages. The team tracks FDA food labeling guidance, including ingredient disclosure and nutrition facts, together with state-level rules shared by our distributor.',
        ['Follow FDA labeling requirements', 'Include a Nutrition Facts panel', 'List all ingredients in descending order', 'Declare major allergens', 'Follow structure/function claim guidelines'],
      ),
      labeling: s('English label. Spanish copy is prepared for retailers that request bilingual packaging.', [
        'Statement of identity on the principal display panel',
        'Net quantity in US customary and metric units',
        'Caffeine content stated on pack',
      ]),
      required: s('Information that must appear on every US label.', [
        'Product name and net quantity',
        'Ingredient list and allergen statement',
        'Nutrition Facts panel',
        'Manufacturer or distributor name and address',
      ]),
      guidelines: s('Retail partners ask for a caffeine advisory statement and recycling information on cans.', []),
      notes: s('Distributor asked for the Spanish label copy to be reviewed before the next print run.', []),
    },
  },
  CA: {
    region: 'North America',
    authority: { name: 'Health Canada / CFIA', url: 'https://inspection.canada.ca' },
    info: {
      overview: s('Caffeinated energy drinks follow Health Canada rules for supplemented foods. The distributor is confirming the latest requirements.', [
        'All mandatory information in English and French',
        'Caffeine amount declared',
        'Cautionary statements as required',
      ]),
      labeling: s('Bilingual English / French packaging with the Canadian Nutrition Facts table.', []),
      required: s('Information that must appear on every Canadian label.', [
        'Bilingual common name',
        'Net quantity in metric units',
        'Ingredients and Nutrition Facts table',
        'Dealer name and address',
      ]),
      guidelines: s('', []),
      notes: s('Waiting for the distributor’s review of the bilingual checklist.', []),
    },
  },
  MX: {
    region: 'North America',
    authority: { name: 'COFEPRIS', url: 'https://www.gob.mx/cofepris' },
    info: {
      overview: s('The team is collecting the current NOM labeling requirements with the local importer.', ['Spanish label', 'Front-of-pack warning seals may apply']),
      labeling: s('Spanish-language market served by the Supremo line.', []),
      required: s('', ['Product name and net content', 'Ingredients and nutrition declaration', 'Importer details', 'Lot and best-before date']),
      guidelines: s('', []),
      notes: s('', []),
    },
  },
  BR: {
    region: 'South America',
    authority: { name: 'ANVISA', url: 'https://www.gov.br/anvisa' },
    info: {
      overview: s('Information gathered from the local partner about ANVISA rules for energy drinks.', ['Portuguese label', 'Local nutrition table format']),
      labeling: s('Portuguese-language market under evaluation.', []),
      required: s('', ['Product name and net content', 'Ingredients and nutrition table', 'Caffeine and taurine content', 'Importer details']),
      guidelines: s('', []),
      notes: s('', []),
    },
  },
  FR: {
    region: 'Europe',
    authority: { name: 'DGCCRF', url: 'https://www.economie.gouv.fr/dgccrf' },
    info: {
      overview: s('The team follows EU food information rules (Regulation 1169/2011) as summarised by our French retail partner.', [
        'French label',
        'High-caffeine statement above the EU threshold',
      ]),
      labeling: s('EU market reached through a French retail partner.', []),
      required: EU_REQUIRED,
      guidelines: s('', []),
      notes: s('Partner to confirm wording of the caffeine statement.', []),
    },
  },
  GB: {
    region: 'Europe',
    authority: { name: 'Food Standards Agency', url: 'https://www.food.gov.uk' },
    info: {
      overview: s('UK food information rules, as summarised by our distributor.', ['English label', 'High-caffeine statement above the threshold']),
      labeling: s('UK market supplied through an established distributor.', []),
      required: s('Mandatory particulars the team checks on every UK label.', [
        'Product name and ingredient list',
        'Allergens highlighted in the ingredient list',
        'Net quantity and best-before date',
        'UK business name and address',
      ]),
      guidelines: s('', []),
      notes: s('', []),
    },
  },
  AU: {
    region: 'Oceania',
    authority: { name: 'FSANZ', url: 'https://www.foodstandards.gov.au' },
    info: { ...EMPTY_INFO, overview: s('Not yet reviewed by the team.', []) },
  },
  AR: {
    region: 'South America',
    authority: { name: 'ANMAT', url: 'https://www.argentina.gob.ar/anmat' },
    info: {
      overview: s('The team is collecting the labeling requirements of the Argentine Food Code with a local partner.', ['Spanish label', 'Local nutrition table format', 'Front-of-pack warning seals may apply']),
      labeling: s('Spanish-language market. Label copy is prepared from the Supremo Spanish edition.', []),
      required: s('Information the team plans to check on every Argentine label.', ['Product name and net content', 'Ingredients and nutrition table', 'Caffeine content and advisory text', 'Importer name and address', 'Lot and best-before date']),
      guidelines: s('', []),
      notes: s('Waiting for the local partner’s checklist.', []),
    },
  },
  JM: {
    region: 'Caribbean',
    authority: { name: 'Bureau of Standards Jamaica', url: 'https://www.bsj.org.jm' },
    info: { ...EMPTY_INFO, overview: s('Not yet reviewed by the team. English-language market.', []) },
  },
  ZA: {
    region: 'Africa',
    authority: { name: 'Department of Health (Food Control)', url: 'https://www.health.gov.za' },
    info: { ...EMPTY_INFO, overview: s('Not yet reviewed by the team. English-language market.', []) },
  },
  NG: {
    region: 'Africa',
    authority: { name: 'NAFDAC', url: 'https://www.nafdac.gov.ng' },
    info: { ...EMPTY_INFO, overview: s('Not yet reviewed by the team. English-language market.', []) },
  },
  GH: {
    region: 'Africa',
    authority: { name: 'Food and Drugs Authority (Ghana)', url: 'https://fdaghana.gov.gh' },
    info: { ...EMPTY_INFO, overview: s('Not yet reviewed by the team. English-language market.', []) },
  },
  DE: {
    region: 'Europe',
    authority: { name: 'BVL', url: 'https://www.bvl.bund.de' },
    info: {
      overview: s('EU food information rules apply; the distributor is collecting national details.', ['German label required', 'High-caffeine statement where applicable']),
      labeling: s('EU market being prepared with a German distributor.', []),
      required: EU_REQUIRED,
      guidelines: s('', []),
      notes: s('German label copy is in translation.', []),
    },
  },
};

export function marketProfileFor(code: string): MarketProfile {
  return PROFILES[code] ?? { region: '', authority: { name: '', url: '' }, info: EMPTY_INFO };
}
