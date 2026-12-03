/**
 * ILLUSTRATIVE PRODUCT CONTENT — demonstration only.
 * Calories and caffeine figures are taken from the client's published can artwork
 * (100 kcal / 5 kcal, 116 mg caffeine per 355 ml). Carbohydrate, sodium and vitamin values,
 * ingredient lists, warnings and all
 * translations are sample text. They are NOT legally verified label copy.
 */
import { LANGUAGE_CATALOG, type LangCode } from './demo';

export type ProductContent = {
  name: string;
  description: string;
  ingredients: string;
  nutrition: { label: string; value: string }[];
  warning: string;
};

type Variant = { sku: string; brand: 'Supreme' | 'Supremo'; sugarFree: boolean; flavor: 'original' | 'mixed' };

const VARIANTS: Record<string, Variant> = {
  'SEA-001': { sku: 'SEA-001', brand: 'Supreme', sugarFree: false, flavor: 'original' },
  'SEA-002': { sku: 'SEA-002', brand: 'Supreme', sugarFree: true, flavor: 'mixed' },
  'SEA-003': { sku: 'SEA-003', brand: 'Supremo', sugarFree: false, flavor: 'original' },
  'SEA-004': { sku: 'SEA-004', brand: 'Supremo', sugarFree: true, flavor: 'mixed' },
};

type Dict = {
  name: (v: Variant) => string;
  flavor: Record<Variant['flavor'], string>;
  description: (name: string, flavor: string, v: Variant) => string;
  ingredients: (v: Variant) => string;
  serving: [string, string];
  energy: (v: Variant) => [string, string];
  caffeine: [string, string];
  /** Extra product facts: total carbohydrate, sodium, vitamin B6, vitamin B12 (illustrative values) */
  facts: (v: Variant) => [string, string][];
  warning: string;
};

/** Sample text exists only for the five starting languages */
const DICTS: Partial<Record<LangCode, Dict>> = {
  EN: {
    name: (v) => (v.sugarFree ? `${v.brand} Sugar Free` : v.brand === 'Supreme' ? 'Supreme Energy Drink' : 'Supremo Bebida Energética'),
    flavor: { original: 'Citrus Original', mixed: 'Citrus Mixed' },
    description: (n, f, v) =>
      `${n} — ${f} flavor. A premium energy drink made with a powerful, delicious taste for clean, sustained energy${v.sugarFree ? ' with zero sugar' : ''}.`,
    ingredients: (v) =>
      v.sugarFree
        ? 'Carbonated water, citric acid, taurine, natural citrus flavors, sodium citrate, sweeteners (sucralose, acesulfame K), caffeine, niacinamide (vitamin B3), pyridoxine hydrochloride (vitamin B6), cyanocobalamin (vitamin B12).'
        : 'Carbonated water, sugar, citric acid, taurine, natural citrus flavors, sodium citrate, caffeine, niacinamide (vitamin B3), pyridoxine hydrochloride (vitamin B6), cyanocobalamin (vitamin B12).',
    serving: ['Serving size', '1 can (355 ml)'],
    energy: (v) => ['Calories', v.sugarFree ? '5 kcal' : '100 kcal'],
    caffeine: ['Caffeine', '116 mg'],
    facts: (v) => [['Total carbohydrate', v.sugarFree ? '2 g' : '27 g'], ['Sodium', '80 mg'], ['Vitamin B6', '1.7 mg'], ['Vitamin B12', '2.4 mcg']],
    warning:
      'High caffeine content (116 mg per 355 ml can). Not recommended for children, pregnant or breastfeeding women, or persons sensitive to caffeine.',
  },
  ES: {
    name: (v) => (v.sugarFree ? `${v.brand} Sin Azúcar` : `${v.brand} Bebida Energética`),
    flavor: { original: 'cítrico original', mixed: 'mezcla cítrica' },
    description: (n, f, v) =>
      `${n} — sabor ${f}. Una bebida energética premium con un sabor potente y delicioso, para una energía limpia y sostenida${v.sugarFree ? ', sin azúcar' : ''}.`,
    ingredients: (v) =>
      v.sugarFree
        ? 'Agua carbonatada, ácido cítrico, taurina, aromas naturales de cítricos, citrato de sodio, edulcorantes (sucralosa, acesulfamo K), cafeína, niacinamida (vitamina B3), clorhidrato de piridoxina (vitamina B6), cianocobalamina (vitamina B12).'
        : 'Agua carbonatada, azúcar, ácido cítrico, taurina, aromas naturales de cítricos, citrato de sodio, cafeína, niacinamida (vitamina B3), clorhidrato de piridoxina (vitamina B6), cianocobalamina (vitamina B12).',
    serving: ['Porción', '1 lata (355 ml)'],
    energy: (v) => ['Calorías', v.sugarFree ? '5 kcal' : '100 kcal'],
    caffeine: ['Cafeína', '116 mg'],
    facts: (v) => [['Carbohidratos totales', v.sugarFree ? '2 g' : '27 g'], ['Sodio', '80 mg'], ['Vitamina B6', '1,7 mg'], ['Vitamina B12', '2,4 mcg']],
    warning:
      'Contenido elevado de cafeína (116 mg por lata de 355 ml). No recomendado para niños, mujeres embarazadas o en período de lactancia, ni personas sensibles a la cafeína.',
  },
  FR: {
    name: (v) => (v.sugarFree ? `${v.brand} Sans Sucre` : `${v.brand} Boisson Énergisante`),
    flavor: { original: 'agrumes originale', mixed: "mélange d'agrumes" },
    description: (n, f, v) =>
      `${n} — saveur ${f}. Une boisson énergisante premium au goût puissant et délicieux, pour une énergie propre et durable${v.sugarFree ? ', sans sucre' : ''}.`,
    ingredients: (v) =>
      v.sugarFree
        ? "Eau gazéifiée, acide citrique, taurine, arômes naturels d'agrumes, citrate de sodium, édulcorants (sucralose, acésulfame K), caféine, nicotinamide (vitamine B3), chlorhydrate de pyridoxine (vitamine B6), cyanocobalamine (vitamine B12)."
        : "Eau gazéifiée, sucre, acide citrique, taurine, arômes naturels d'agrumes, citrate de sodium, caféine, nicotinamide (vitamine B3), chlorhydrate de pyridoxine (vitamine B6), cyanocobalamine (vitamine B12).",
    serving: ['Portion', '1 canette (355 ml)'],
    energy: (v) => ['Énergie', v.sugarFree ? '5 kcal' : '100 kcal'],
    caffeine: ['Caféine', '116 mg'],
    facts: (v) => [['Glucides totaux', v.sugarFree ? '2 g' : '27 g'], ['Sodium', '80 mg'], ['Vitamine B6', '1,7 mg'], ['Vitamine B12', '2,4 µg']],
    warning:
      'Teneur élevée en caféine (116 mg par canette de 355 ml). Déconseillé aux enfants et aux femmes enceintes ou allaitantes, ainsi qu’aux personnes sensibles à la caféine.',
  },
  PT: {
    name: (v) => (v.sugarFree ? `${v.brand} Zero Açúcar` : `${v.brand} Bebida Energética`),
    flavor: { original: 'cítrico original', mixed: 'mix cítrico' },
    description: (n, f, v) =>
      `${n} — sabor ${f}. Uma bebida energética premium com um sabor potente e delicioso, para uma energia limpa e duradoura${v.sugarFree ? ', sem açúcar' : ''}.`,
    ingredients: (v) =>
      v.sugarFree
        ? 'Água carbonatada, ácido cítrico, taurina, aromas naturais de frutas cítricas, citrato de sódio, edulcorantes (sucralose, acessulfame K), cafeína, niacinamida (vitamina B3), cloridrato de piridoxina (vitamina B6), cianocobalamina (vitamina B12).'
        : 'Água carbonatada, açúcar, ácido cítrico, taurina, aromas naturais de frutas cítricas, citrato de sódio, cafeína, niacinamida (vitamina B3), cloridrato de piridoxina (vitamina B6), cianocobalamina (vitamina B12).',
    serving: ['Porção', '1 lata (355 ml)'],
    energy: (v) => ['Valor energético', v.sugarFree ? '5 kcal' : '100 kcal'],
    caffeine: ['Cafeína', '116 mg'],
    facts: (v) => [['Carboidratos totais', v.sugarFree ? '2 g' : '27 g'], ['Sódio', '80 mg'], ['Vitamina B6', '1,7 mg'], ['Vitamina B12', '2,4 mcg']],
    warning:
      'Alto teor de cafeína (116 mg por lata de 355 ml). Não recomendado para crianças, gestantes, lactantes e pessoas sensíveis à cafeína.',
  },
  DE: {
    name: (v) => (v.sugarFree ? `${v.brand} Zuckerfrei` : `${v.brand} Energy Drink`),
    flavor: { original: 'Zitrus Original', mixed: 'Zitrus-Mix' },
    description: (n, f, v) =>
      `${n} — Geschmacksrichtung ${f}. Ein Premium-Energydrink mit kräftigem, köstlichem Geschmack für saubere, anhaltende Energie${v.sugarFree ? ', ohne Zucker' : ''}.`,
    ingredients: (v) =>
      v.sugarFree
        ? 'Kohlensäurehaltiges Wasser, Säuerungsmittel Citronensäure, Taurin, natürliche Zitrusaromen, Natriumcitrat, Süßungsmittel (Sucralose, Acesulfam K), Koffein, Niacinamid (Vitamin B3), Pyridoxinhydrochlorid (Vitamin B6), Cyanocobalamin (Vitamin B12).'
        : 'Kohlensäurehaltiges Wasser, Zucker, Säuerungsmittel Citronensäure, Taurin, natürliche Zitrusaromen, Natriumcitrat, Koffein, Niacinamid (Vitamin B3), Pyridoxinhydrochlorid (Vitamin B6), Cyanocobalamin (Vitamin B12).',
    serving: ['Portionsgröße', '1 Dose (355 ml)'],
    energy: (v) => ['Brennwert', v.sugarFree ? '5 kcal' : '100 kcal'],
    caffeine: ['Koffein', '116 mg'],
    facts: (v) => [['Kohlenhydrate gesamt', v.sugarFree ? '2 g' : '27 g'], ['Natrium', '80 mg'], ['Vitamin B6', '1,7 mg'], ['Vitamin B12', '2,4 µg']],
    warning:
      'Erhöhter Koffeingehalt (116 mg pro 355-ml-Dose). Für Kinder, schwangere oder stillende Frauen und koffeinempfindliche Personen nicht empfohlen.',
  },
  AR: {
    name: (v) =>
      v.brand === 'Supreme'
        ? v.sugarFree
          ? 'سوبريم خالٍ من السكر'
          : 'سوبريم مشروب طاقة'
        : v.sugarFree
          ? 'سوبريمو خالٍ من السكر'
          : 'سوبريمو مشروب طاقة',
    flavor: { original: 'الحمضيات الأصلية', mixed: 'مزيج الحمضيات' },
    description: (n, f, v) =>
      `${n} — بنكهة ${f}. مشروب طاقة فاخر بمذاق قوي ولذيذ لطاقة نظيفة ومستدامة${v.sugarFree ? '، خالٍ من السكر' : ''}.`,
    ingredients: (v) =>
      v.sugarFree
        ? 'ماء مكربن، حمض الستريك، تورين، نكهات حمضيات طبيعية، سترات الصوديوم، محليات (سكرالوز، أسيسولفام البوتاسيوم)، كافيين، نياسيناميد (فيتامين ب3)، بيريدوكسين (فيتامين ب6)، سيانوكوبالامين (فيتامين ب12).'
        : 'ماء مكربن، سكر، حمض الستريك، تورين، نكهات حمضيات طبيعية، سترات الصوديوم، كافيين، نياسيناميد (فيتامين ب3)، بيريدوكسين (فيتامين ب6)، سيانوكوبالامين (فيتامين ب12).',
    serving: ['حجم الحصة', 'علبة واحدة (355 مل)'],
    energy: (v) => ['السعرات الحرارية', v.sugarFree ? '5 سعرات' : '100 سعرة'],
    caffeine: ['الكافيين', '116 ملغ'],
    facts: (v) => [['إجمالي الكربوهيدرات', v.sugarFree ? '2 غ' : '27 غ'], ['الصوديوم', '80 ملغ'], ['فيتامين ب6', '1.7 ملغ'], ['فيتامين ب12', '2.4 ميكروغرام']],
    warning:
      'يحتوي على نسبة عالية من الكافيين (116 ملغ لكل علبة 355 مل). لا يُنصح به للأطفال والنساء الحوامل أو المرضعات والأشخاص الحساسين للكافيين.',
  },
  ZH: {
    name: (v) => `${v.brand} ${v.sugarFree ? '无糖' : '能量饮料'}`,
    flavor: { original: '经典柑橘', mixed: '混合柑橘' },
    description: (n, f, v) => `${n}——${f}口味。高端能量饮料，口味强劲美味，带来清爽持久的能量${v.sugarFree ? '，零糖' : ''}。`,
    ingredients: (v) =>
      v.sugarFree
        ? '碳酸水、柠檬酸、牛磺酸、天然柑橘香精、柠檬酸钠、甜味剂（三氯蔗糖、安赛蜜）、咖啡因、烟酰胺（维生素B3）、盐酸吡哆醇（维生素B6）、氰钴胺（维生素B12）。'
        : '碳酸水、白砂糖、柠檬酸、牛磺酸、天然柑橘香精、柠檬酸钠、咖啡因、烟酰胺（维生素B3）、盐酸吡哆醇（维生素B6）、氰钴胺（维生素B12）。',
    serving: ['份量', '1罐（355毫升）'],
    energy: (v) => ['能量', v.sugarFree ? '5千卡' : '100千卡'],
    caffeine: ['咖啡因', '116毫克'],
    facts: (v) => [['碳水化合物总量', v.sugarFree ? '2克' : '27克'], ['钠', '80毫克'], ['维生素B6', '1.7毫克'], ['维生素B12', '2.4微克']],
    warning: '本品咖啡因含量较高（每罐355毫升含116毫克）。儿童、孕妇、哺乳期妇女及对咖啡因敏感者不宜饮用。',
  },
};

/** Field labels in each language — used for the localized output document */
export const FIELD_LABELS: Partial<Record<LangCode, { name: string; description: string; ingredients: string; nutrition: string; warning: string }>> = {
  EN: { name: 'Product name', description: 'Description', ingredients: 'Ingredients', nutrition: 'Nutrition information', warning: 'Warning' },
  ES: { name: 'Nombre del producto', description: 'Descripción', ingredients: 'Ingredientes', nutrition: 'Información nutricional', warning: 'Advertencia' },
  FR: { name: 'Nom du produit', description: 'Description', ingredients: 'Ingrédients', nutrition: 'Informations nutritionnelles', warning: 'Avertissement' },
  PT: { name: 'Nome do produto', description: 'Descrição', ingredients: 'Ingredientes', nutrition: 'Informação nutricional', warning: 'Advertência' },
  DE: { name: 'Produktname', description: 'Beschreibung', ingredients: 'Zutaten', nutrition: 'Nährwertangaben', warning: 'Warnhinweis' },
  AR: { name: 'اسم المنتج', description: 'الوصف', ingredients: 'المكونات', nutrition: 'المعلومات الغذائية', warning: 'تحذير' },
  ZH: { name: '产品名称', description: '产品描述', ingredients: '配料', nutrition: '营养信息', warning: '警示语' },
};

/** True when the prototype has sample text for this language */
export const hasSampleContent = (lang: LangCode) => !!DICTS[lang];

/**
 * Content for a product in a language. Unknown SKUs (user-added) and languages
 * without sample text (added via Add Language) get an empty draft.
 */
export function contentFor(sku: string, lang: LangCode): ProductContent {
  const v = VARIANTS[sku];
  const d = DICTS[lang];
  if (!v || !d) return { name: '', description: '', ingredients: '', nutrition: [], warning: '' };
  const name = d.name(v);
  return {
    name,
    description: d.description(name, d.flavor[v.flavor], v),
    ingredients: d.ingredients(v),
    nutrition: [
      { label: d.serving[0], value: d.serving[1] },
      { label: d.energy(v)[0], value: d.energy(v)[1] },
      { label: d.caffeine[0], value: d.caffeine[1] },
      ...d.facts(v).map(([label, value]) => ({ label, value })),
    ],
    warning: d.warning,
  };
}

/** Brand taglines by language (illustrative) */
export const BRAND_TAGLINES: Record<string, Partial<Record<LangCode, string>>> = {
  supreme: {
    EN: 'More Energy. A Brighter Tomorrow.',
    ES: 'Más energía. Un mañana más brillante.',
    FR: "Plus d'énergie. Un avenir plus radieux.",
    PT: 'Mais energia. Um amanhã mais brilhante.',
    DE: 'Mehr Energie. Ein strahlenderes Morgen.',
    AR: 'طاقة أكثر. غدٌ أكثر إشراقاً.',
    ZH: '更多能量，更美好的明天。',
  },
  supremo: {
    EN: 'Premium energy for every moment.',
    ES: 'Energía premium para cada momento.',
    FR: 'Une énergie premium pour chaque instant.',
    PT: 'Energia premium para cada momento.',
    DE: 'Premium-Energie für jeden Moment.',
    AR: 'طاقة فاخرة لكل لحظة.',
    ZH: '每时每刻的高端能量。',
  },
};

/** Prepared brand tagline + description per language (illustrative sample copy, not legally verified) */
export const BRAND_COPY: Record<string, Partial<Record<LangCode, { tagline: string; description: string }>>> = {
  supreme: {
    ES: { tagline: 'Más energía. Un mañana más brillante.', description: 'Energía premium, máximo rendimiento. Creada para quienes exigen más de cada momento.' },
    FR: { tagline: "Plus d'énergie. Un avenir plus radieux.", description: "Énergie premium, performance maximale. Conçue pour ceux qui en demandent plus à chaque instant." },
    PT: { tagline: 'Mais energia. Um amanhã mais brilhante.', description: 'Energia premium, desempenho máximo. Criada para quem exige mais de cada momento.' },
    DE: { tagline: 'Mehr Energie. Ein strahlenderes Morgen.', description: 'Premium-Energie, maximale Leistung. Für alle, die mehr aus jedem Moment holen wollen.' },
    AR: { tagline: 'طاقة أكثر. غدٌ أكثر إشراقاً.', description: 'طاقة فاخرة وأداء أقصى. صُنعت لمن يطلبون المزيد من كل لحظة.' },
    ZH: { tagline: '更多能量，更美好的明天。', description: '高端能量，极致表现。专为每一刻都追求更多的人打造。' },
  },
  supremo: {
    EN: { tagline: 'Premium energy for every moment.', description: 'The Spanish-language Supremo line — Bebida Energética in Premium and Green editions.' },
    ES: { tagline: 'Energía premium para cada momento.', description: 'La línea Supremo en español — Bebida Energética en ediciones Premium y Green.' },
    FR: { tagline: 'Une énergie premium pour chaque instant.', description: 'La gamme Supremo en espagnol — Bebida Energética en éditions Premium et Green.' },
    PT: { tagline: 'Energia premium para cada momento.', description: 'A linha Supremo em espanhol — Bebida Energética nas edições Premium e Green.' },
    DE: { tagline: 'Premium-Energie für jeden Moment.', description: 'Die spanischsprachige Supremo-Linie — Bebida Energética in den Editionen Premium und Green.' },
    AR: { tagline: 'طاقة فاخرة لكل لحظة.', description: 'خط سوبريمو الناطق بالإسبانية — مشروب الطاقة بإصداري بريميوم وغرين.' },
    ZH: { tagline: '每时每刻的高端能量。', description: '西班牙语 Supremo 系列——Premium 与 Green 版本的能量饮料。' },
  },
  'supreme-zero': {
    ES: { tagline: 'Cero azúcar. Toda la energía.', description: 'Marca de ejemplo: una línea sin azúcar, creada para mostrar cómo una empresa gestiona varias marcas.' },
    FR: { tagline: 'Zéro sucre. Pleine énergie.', description: "Marque d'exemple : une gamme sans sucre, pour montrer comment une entreprise gère plusieurs marques." },
    PT: { tagline: 'Zero açúcar. Energia total.', description: 'Marca de exemplo: uma linha sem açúcar, criada para mostrar como uma empresa gere várias marcas.' },
    DE: { tagline: 'Null Zucker. Volle Energie.', description: 'Beispielmarke: eine zuckerfreie Linie, die zeigt, wie ein Unternehmen mehrere Marken verwaltet.' },
    AR: { tagline: 'بدون سكر. طاقة كاملة.', description: 'علامة تجريبية — خط بدون سكر، لتوضيح كيف تدير شركة واحدة عدة علامات.' },
    ZH: { tagline: '零糖，满能量。', description: '示例品牌——零糖系列，用于展示一家公司如何管理多个品牌。' },
  },
  'supreme-hot': {
    ES: { tagline: 'Energía para cada entrenamiento.', description: 'Marca de ejemplo: una línea de alta intensidad, creada para mostrar cómo una empresa gestiona varias marcas.' },
    FR: { tagline: "De l'énergie pour chaque entraînement.", description: "Marque d'exemple : une gamme haute intensité, pour montrer comment une entreprise gère plusieurs marques." },
    PT: { tagline: 'Energia para cada treino.', description: 'Marca de exemplo: uma linha de alta intensidade, criada para mostrar como uma empresa gere várias marcas.' },
    DE: { tagline: 'Energie für jedes Training.', description: 'Beispielmarke: eine Hochintensitäts-Linie, die zeigt, wie ein Unternehmen mehrere Marken verwaltet.' },
    AR: { tagline: 'طاقة لكل تمرين.', description: 'علامة تجريبية — خط عالي الكثافة، لتوضيح كيف تدير شركة واحدة عدة علامات.' },
    ZH: { tagline: '为每一次训练提供能量。', description: '示例品牌——高强度系列，用于展示一家公司如何管理多个品牌。' },
  },
};

export const RTL: LangCode[] = LANGUAGE_CATALOG.filter((l) => l.dir === 'RTL').map((l) => l.code);
/** Languages whose script the built-in PDF fonts can render */
export const PDF_SUPPORTED: LangCode[] = ['EN', 'ES', 'FR', 'PT', 'DE'];
