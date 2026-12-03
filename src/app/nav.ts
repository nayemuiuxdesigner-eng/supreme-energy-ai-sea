import type { ComponentType } from 'react';
import {
  NavBilingual,
  NavBrand,
  NavCompliance,
  NavDashboard,
  NavDashboardSolid,
  NavInventory,
  NavMoon,
  NavMoonSolid,
  NavPackaging,
  NavProduct,
  NavReports,
  NavReportsSolid,
  NavSettings,
  NavSettingsSolid,
  NavTranslation,
} from '../components/icons/client';
import {
  NavBrandActive,
  NavProductActive,
  NavBilingualActive,
  NavTranslationActive,
  NavInventoryActive,
  NavComplianceActive,
  NavPackagingActive,
} from '../components/icons/navActive';

export type NavItem = {
  label: string;
  path: string;
  /** Bulk (two-tone) sidebar glyph from the client icon set — inactive state */
  icon: ComponentType<{ className?: string }>;
  /** Solid glyph shown while the item is active */
  iconActive: ComponentType<{ className?: string }>;
  /** module accent (design-system §3.3) */
  accent: string;
  description: string;
  badge?: 'soon';
};

export type NavGroup = { label: string; items: NavItem[] };

export const NAV: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      {
        label: 'Dashboard',
        path: '/dashboard',
        icon: NavDashboard,
        iconActive: NavDashboardSolid,
        accent: 'var(--accent-purple)',
        description: 'Overview of your brands, products and content',
      },
    ],
  },
  {
    label: 'Content',
    items: [
      {
        label: 'Brand Management',
        path: '/brands',
        icon: NavBrand,
        iconActive: NavBrandActive,
        accent: 'var(--accent-purple)',
        description: 'Brand identity, taglines and assets',
      },
      {
        label: 'Product Management',
        path: '/products',
        icon: NavProduct,
        iconActive: NavProductActive,
        accent: 'var(--accent-teal)',
        description: 'Product information, files and content',
      },
      {
        label: 'Bilingual Branding',
        path: '/languages',
        icon: NavBilingual,
        iconActive: NavBilingualActive,
        accent: 'var(--accent-blue)',
        description: 'Languages and brand content by language',
      },
      {
        label: 'Label Translation',
        path: '/translation',
        icon: NavTranslation,
        iconActive: NavTranslationActive,
        accent: 'var(--accent-orange)',
        description: 'Prepare and translate product content',
      },
    ],
  },
  {
    label: 'Operations',
    items: [
      {
        label: 'Inventory',
        path: '/inventory',
        icon: NavInventory,
        iconActive: NavInventoryActive,
        accent: 'var(--accent-teal)',
        description: 'Products and stock quantities',
      },
      {
        label: 'Market Compliance',
        path: '/compliance',
        icon: NavCompliance,
        iconActive: NavComplianceActive,
        accent: 'var(--accent-green)',
        description: 'Market information and review status',
      },
      {
        label: 'Reports & Analytics',
        path: '/reports',
        icon: NavReports,
        iconActive: NavReportsSolid,
        accent: 'var(--accent-blue)',
        description: 'Product, market and content reports',
      },
    ],
  },
  {
    label: 'Premium',
    items: [
      {
        label: 'Send Me to the Moon',
        path: '/moon',
        icon: NavMoon,
        iconActive: NavMoonSolid,
        accent: 'var(--accent-magenta)',
        description: 'Customizable promotional campaign',
      },
      {
        label: 'Packaging & Labels',
        path: '/packaging',
        icon: NavPackaging,
        iconActive: NavPackagingActive,
        accent: 'var(--accent-teal)',
        description: 'Planned for a future phase',
        badge: 'soon',
      },
    ],
  },
  {
    label: 'Account',
    items: [
      {
        label: 'Settings',
        path: '/settings',
        icon: NavSettings,
        iconActive: NavSettingsSolid,
        accent: 'var(--text-secondary)',
        description: 'General, account and security settings',
      },
    ],
  },
];

export const NAV_ITEMS = NAV.flatMap((g) => g.items);
