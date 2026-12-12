import { ApplicationStatus } from '../types';

/** One hex per status, shared by every chart so a status reads the same everywhere. */
export const StatusHex: Record<ApplicationStatus, string> = {
  [ApplicationStatus.Saved]: '#94a3b8',
  [ApplicationStatus.Applied]: '#3b82f6',
  [ApplicationStatus.Screening]: '#f59e0b',
  [ApplicationStatus.Interviewing]: '#8b5cf6',
  [ApplicationStatus.Offer]: '#10b981',
  [ApplicationStatus.Rejected]: '#f43f5e',
  [ApplicationStatus.Withdrawn]: '#64748b',
  [ApplicationStatus.Accepted]: '#059669'
};

/** Stable hue for a company monogram, derived from its name. */
export function companyHue(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
  return h;
}
