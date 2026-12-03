/** Subscription access states — used by the shell, sidebar, settings and Send Me to the Moon. */
import type { Subscription } from '../app/store';

export type SubStatus = Subscription['status'];

/**
 * trial     — 7-day free trial, all modules available
 * active    — paid plan active
 * cancelled — monthly plan cancelled: access continues until the current period ends
 * expired   — trial ended without a plan: modules locked
 * ended     — subscription period ended after cancelling: modules (incl. Send Me to the Moon) locked
 */
export const SUB_LABEL: Record<SubStatus, string> = {
  trial: 'Free Trial',
  active: 'Active',
  cancelled: 'Cancelled',
  expired: 'Trial Ended',
  ended: 'Subscription Ended',
};

export const isLocked = (s: SubStatus) => s === 'expired' || s === 'ended';
