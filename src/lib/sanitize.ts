import DOMPurify from 'dompurify';

/**
 * Sanitizes untrusted HTML email content safely before rendering.
 * Allows safe email presentation elements (tables, images, styles) while completely blocking
 * scripts, iframes, events, javascript: URIs, object/embed tags.
 */
export function sanitizeEmailHtml(rawHtml: string): string {
  if (!rawHtml) return '';

  return DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS: [
      'a', 'b', 'blockquote', 'br', 'center', 'code', 'div', 'em', 'font',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i', 'img', 'li', 'ol',
      'p', 'pre', 's', 'small', 'span', 'strong', 'sub', 'sup', 'table',
      'tbody', 'td', 'tfoot', 'th', 'thead', 'tr', 'u', 'ul', 'style', 'section',
      'article', 'main', 'header', 'footer'
    ],
    ALLOWED_ATTR: [
      'align', 'alt', 'bgcolor', 'border', 'cellpadding', 'cellspacing',
      'cite', 'class', 'color', 'colspan', 'dir', 'height', 'href', 'id',
      'rowspan', 'size', 'src', 'style', 'title', 'valign', 'width', 'target',
      'rel'
    ],
    ALLOW_DATA_ATTR: false,
    ADD_ATTR: ['target'],
    FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'meta', 'link'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'action', 'formaction'],
  });
}
