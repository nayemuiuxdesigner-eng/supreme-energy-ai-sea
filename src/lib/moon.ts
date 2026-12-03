/** Send Me to the Moon — campaign defaults and helpers */
import type { Campaign, CampaignStatus } from '../app/store';
import type { Tone } from '../components/ui/StatusPill';

export const CAMPAIGN_TYPES = ['Product launch', 'Brand awareness', 'Seasonal promotion', 'Subscriber growth', 'Event promotion'];
export const DURATIONS = [10, 15, 20, 30];

export const STATUS_TONE: Record<CampaignStatus, Tone> = {
  Draft: 'info',
  Generating: 'magenta',
  'Ready for Review': 'warning',
  Editing: 'progress',
  'Ready to Share': 'success',
  Active: 'success',
};

/** Artwork shown for each video template (existing project / Figma assets, Supreme branding only) */
export const TEMPLATE_ART = {
  moon: '/moon/campaign-hero.webp',
  cinematic: '/moon/figma/thumb-blue.webp',
  reveal: '/moon/figma/thumb-purple.webp',
  journey: '/products/space-sea001-can.png',
} as const;

export function newCampaign(id: string): Campaign {
  const now = new Date().toISOString();
  return {
    id,
    name: '',
    brandName: '',
    brandId: null,
    logo: null,
    type: 'Product launch',
    startDate: now.slice(0, 10),
    intro: 'A new energy. A new journey. Join us and take your brand beyond limits.',
    can: { template: 'classic', color: '#e3121b', brandName: '', tagline: 'Fuel Your Next Move', usePhoto: false },
    productSku: null,
    productImage: null,
    video: { approach: 'template', template: 'moon', headline: 'Send Me to the Moon', format: '16:9', duration: 15, prompt: '', logoPosition: 'top' },
    versions: [],
    approvedVersion: null,
    messages: { headline: '', description: '', welcome: '', promo: '', cta: 'Join the journey', closing: '' },
    milestones: [],
    status: 'Draft',
    step: 0,
    createdAt: now,
    updatedAt: now,
  };
}

/** Fills fields missing from an older save; a render that was interrupted falls back to its previous state */
export function normalizeCampaign(c: Partial<Campaign> & { id: string }): Campaign {
  const base = newCampaign(c.id);
  const out = { ...base, ...c, can: { ...base.can, ...c.can }, video: { ...base.video, ...c.video }, messages: { ...base.messages, ...c.messages } } as Campaign;
  if (out.status === 'Generating') out.status = out.versions.length ? 'Ready for Review' : 'Draft';
  if (out.status === 'Editing') out.status = 'Ready for Review';
  return out;
}

export const progressPct = (c: Campaign) => Math.round((Math.min(5, c.step) / 5) * 100);

export const latestVersion = (c: Campaign) => c.versions.find((v) => v.version === c.approvedVersion) ?? c.versions[0] ?? null;
