import { useEffect } from 'react';
import { logoFavicon } from './useStatusTab';

const BLINK_MS = 1000;

// No phone icon in the tab (30.12): the app logo blinks with a green dot instead, and the title has no 📞.
const CALL_ICON_WITH_DOT = logoFavicon('#22c55e');
const CALL_ICON_PLAIN = logoFavicon(null);

function getFaviconLink() {
  return document.querySelector<HTMLLinkElement>('link[rel="icon"]');
}

type Texts = {
  /** The normal tab title, e.g. "3-Way Call · Partner Portal". */
  baseTitle: string;
  /** Short label for a waiting call, e.g. "Incoming call". */
  incomingLabel: string;
};

/**
 * Shows a waiting call in the browser tab itself, so it is noticeable from another tab:
 * - favicon: the app logo with a blinking green dot (also visible on narrow and pinned tabs);
 * - title: "Incoming call • Mowaamah" while the tab is active (no "(1)", no phone icon, 30.12); in a background tab it blinks every
 *   second between "Incoming call • Mowaamah" and the normal title.
 * Everything is restored as soon as there is no waiting call any more (answered or declined).
 */
export function useTabCallIndicator(hasIncomingCall: boolean, { baseTitle, incomingLabel }: Texts) {
  useEffect(() => {
    if (!hasIncomingCall) {
      document.title = baseTitle;
      return;
    }

    const link = getFaviconLink();
    const originalFavicon = link?.href ?? null;
    let blinkOn = true;

    function render() {
      if (document.hidden) {
        document.title = blinkOn ? incomingLabel : baseTitle;
      } else {
        document.title = incomingLabel;
      }
      if (link) link.href = blinkOn ? CALL_ICON_WITH_DOT : CALL_ICON_PLAIN;
    }

    render();
    const intervalId = window.setInterval(() => {
      blinkOn = !blinkOn;
      render();
    }, BLINK_MS);
    // Switching back to the tab shows the steady title right away.
    document.addEventListener('visibilitychange', render);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', render);
      document.title = baseTitle;
      if (link && originalFavicon !== null) link.href = originalFavicon;
    };
  }, [hasIncomingCall, baseTitle, incomingLabel]);
}
