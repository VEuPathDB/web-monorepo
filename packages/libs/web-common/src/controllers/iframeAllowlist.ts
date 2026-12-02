import DOMPurify from 'dompurify';
import { SafeHtmlSanitizeConfig } from '@veupathdb/wdk-client/lib/Utils/ComponentUtils';

/**
 * Origins (scheme + host + port) that sanitized content may embed via <iframe>.
 * Add an entry here to allow another embed provider.
 *
 * SECURITY: never add this site's own origin (or any origin that serves
 * user-controlled content). Allowed iframes get both `allow-scripts` and
 * `allow-same-origin` in their sandbox; for a same-origin frame that
 * combination lets the embedded page remove its own sandbox.
 */
export const ALLOWED_IFRAME_ORIGINS: readonly string[] = [
  'https://www.youtube.com',
  'https://www.youtube-nocookie.com',
];

/**
 * Extends the default DOMPurify allowlist so that <iframe> survives
 * sanitization. Must be used together with `withIframeAllowlist`, which
 * restricts the iframes to ALLOWED_IFRAME_ORIGINS.
 */
export const IFRAME_SANITIZE_CONFIG: SafeHtmlSanitizeConfig = {
  ADD_TAGS: ['iframe'],
  ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder'],
};

function isAllowedIframeSrc(src: string | null): boolean {
  if (src == null) return false;
  try {
    // no base URL: relative and protocol-relative values throw and are rejected
    return ALLOWED_IFRAME_ORIGINS.includes(new URL(src).origin);
  } catch {
    return false;
  }
}

function iframeHook(node: Element): void {
  if (node.nodeName !== 'IFRAME') return;
  if (!isAllowedIframeSrc(node.getAttribute('src'))) {
    node.remove();
    return;
  }
  node.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
  node.setAttribute(
    'sandbox',
    'allow-scripts allow-same-origin allow-presentation allow-popups'
  );
}

/**
 * Runs `fn` with a DOMPurify hook installed that removes any <iframe> whose
 * src is not in ALLOWED_IFRAME_ORIGINS. DOMPurify hooks are global, so the hook
 * is removed again (even on error) once `fn` returns. `fn` must call
 * DOMPurify synchronously, as `safeHtml` does.
 */
export function withIframeAllowlist<T>(fn: () => T): T {
  DOMPurify.addHook('afterSanitizeAttributes', iframeHook);
  try {
    return fn();
  } finally {
    DOMPurify.removeHook('afterSanitizeAttributes', iframeHook);
  }
}
