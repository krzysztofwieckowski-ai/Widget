import { useEffect } from 'react';
import type { PartnerStatus } from '../types';

const DOT_COLORS: Record<PartnerStatus, string> = { AVAILABLE: '#22c55e', OFFLINE: '#1d2733', BUSY: '#e5a100' };

/** The app favicon with an optional dot in the corner (null = no dot). */
export function logoFavicon(dotColor: string | null) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
<circle cx="15" cy="15" r="14" fill="#1c8354"/>
<g fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" transform="translate(-1 -1) scale(1.333)"><circle cx="12" cy="4.5" r="1.8" fill="#fff" stroke="none"/><path d="M4.5 8.5c2.5.7 5 1 7.5 1s5-.3 7.5-1M12 9.5v4.5M12 14l-3.2 6.5M12 14l3.2 6.5"/></g>
${dotColor ? `<circle cx="25" cy="25" r="6.5" fill="${dotColor}" stroke="#fff" stroke-width="2"/>` : ''}
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** Status dot: green = Available, black = Offline, amber = in a call. */
const statusFavicon = (status: PartnerStatus) => logoFavicon(DOT_COLORS[status]);

/**
 * Partner's availability in the browser tab (Slack 30.12, Magda / Ania): the Partner usually works in another tab
 * (their CRM), so the tab shows the status in its title ("Available • Mowaamah", "Offline • Mowaamah") and as a
 * coloured dot on the favicon. Must run before useTabCallIndicator, which builds on this favicon during a call.
 */
export function useStatusFavicon(status: PartnerStatus | null) {
  useEffect(() => {
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) return;
    link.href = status ? statusFavicon(status) : '/favicon.svg';
  }, [status]);
}
