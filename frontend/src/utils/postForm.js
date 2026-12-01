/**
 * Shared helpers for room post creation/editing forms.
 */

/**
 * Converts sanitized HTML post content into plain editable text while preserving paragraph breaks.
 * @param {string} html - Post content string (HTML or plain text)
 * @returns {string} Plain text with paragraph and line breaks preserved
 */
export function htmlToEditableText(html) {
  if (!html || typeof html !== 'string') return '';
  if (typeof document === 'undefined') return html;

  const normalized = html
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n');

  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = normalized;
  return tempDiv.textContent || tempDiv.innerText || '';
}

/**
 * Extracts initial form state from an existing post being edited.
 * @param {Object} editingPost - Post object from API
 * @param {boolean} [includeTitle=false] - Whether to include optional title field
 * @returns {Object} Initial form values
 */
export function getEditingPostDefaults(editingPost, includeTitle = false) {
  let extractedCircleId = '';
  if (editingPost.circles && editingPost.circles.length > 0) {
    extractedCircleId = editingPost.circles[0].circleId || editingPost.circles[0].id || '';
  } else if (editingPost.circleId) {
    extractedCircleId = editingPost.circleId;
  }

  const existingImage = editingPost.image?.url
    ? editingPost.image
    : (editingPost.image_url ? { url: editingPost.image_url } : null);

  return {
    ...(includeTitle ? { title: editingPost.title || '' } : {}),
    content: htmlToEditableText(editingPost.content),
    room: editingPost.room,
    circleId: extractedCircleId,
    category: editingPost.category,
    image: existingImage,
  };
}

/**
 * Determines whether the user removed an existing post image during editing.
 * @param {Object|null} editingPost - Original post object
 * @param {*} currentImage - Current form image value
 * @returns {boolean} True if an existing image was cleared
 */
export function hasRemovedPostImage(editingPost, currentImage) {
  const hadExistingImage = Boolean(editingPost?.image?.url || editingPost?.image_url);
  return Boolean(editingPost && hadExistingImage && !currentImage);
}
