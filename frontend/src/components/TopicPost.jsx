import { useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import RichTextRenderer from './RichTextRenderer';

const PREVIEW_LENGTH = 200;

/**
 * Strip HTML to plain text for preview truncation
 */
function htmlToPlainText(html) {
  if (!html) return '';
  const div = document.createElement('div');
  div.innerHTML = html;
  return (div.textContent || div.innerText || '').trim();
}

/**
 * TopicPost Component
 * Displays a room post as the circle's conversation topic.
 * Collapsed by default (first 200 chars) — click to expand full content.
 */
function TopicPost({ post }) {
  const [expanded, setExpanded] = useState(false);

  const formatTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const getRoomLabel = () => {
    switch (post.room) {
      case 'dark': return 'Dark Room';
      case 'fantasy': return 'Fantasy Room';
      case 'philo': return 'Philo Room';
      default: return 'Sanctuary';
    }
  };

  // Room colors: dark → red, fantasy → vivid orange, philo → indigo
  const roomColor = post.room === 'fantasy'
    ? '#F97316'
    : post.room === 'philo'
    ? '#6366F1'
    : '#DC2626';

  const roomBg = post.room === 'fantasy'
    ? 'linear-gradient(135deg, rgba(249,115,22,0.28) 0%, rgba(100,38,4,0.52) 100%)'
    : post.room === 'philo'
    ? 'linear-gradient(135deg, rgba(99,102,241,0.30) 0%, rgba(38,35,100,0.58) 100%)'
    : 'linear-gradient(135deg, rgba(220,38,38,0.28) 0%, rgba(80,12,12,0.56) 100%)';

  // Determine if content needs truncation
  const plainText = useMemo(() => htmlToPlainText(post.content), [post.content]);
  const needsTruncation = plainText.length > PREVIEW_LENGTH;

  // Build a plain-text preview (first 200 chars) for the collapsed view
  const previewText = needsTruncation
    ? plainText.slice(0, PREVIEW_LENGTH).trimEnd() + '…'
    : plainText;

  return (
    <article
      className="relative rounded-lg px-4 py-3 mb-2 font-mono"
      style={{
        background: roomBg,
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderLeft: `2px solid ${roomColor}`,
      }}
    >
      {/* Header row */}
      <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.18em]">
          <span className="font-bold" style={{ color: roomColor }}>Topic</span>
          <span className="text-white/20">·</span>
          <span className="text-[#928B91] font-medium">{getRoomLabel()}</span>
        </div>
        <span className="text-[10px] text-[#928B91] tabular-nums">
          {formatTimeAgo(post.createdAt)}
        </span>
      </div>

      {/* Title */}
      {post.title && (
        <h2 className="text-sm font-semibold text-[#F5EFE9] leading-snug tracking-tight mb-1.5">
          {post.title}
        </h2>
      )}

      {/* Body — collapsed or expanded */}
      <div className="relative">
        {expanded ? (
          /* Full rich-text content */
          <div className="text-xs leading-relaxed text-[#E7DED5] space-y-1.5 font-sans">
            <RichTextRenderer
              content={post.content}
              accentColor={roomColor}
              className="text-[#E7DED5]"
            />
          </div>
        ) : (
          /* Plain-text preview */
          <p className="text-xs leading-relaxed font-sans" style={{ color: '#C8C1C7' }}>
            {previewText}
          </p>
        )}

        {/* Expand / collapse toggle */}
        {needsTruncation && (
          <button
            type="button"
            onClick={() => setExpanded(v => !v)}
            className="mt-2 flex items-center gap-1.5 text-[9px] uppercase tracking-[0.18em] font-bold font-mono transition-all duration-150 hover:opacity-100 opacity-75 cursor-pointer"
            style={{ color: roomColor }}
          >
            <span
              className="transition-transform duration-200"
              style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)', display: 'inline-block' }}
            >
              ▼
            </span>
            {expanded ? 'show less' : 'read more'}
          </button>
        )}
      </div>

      {/* Image (only shown when expanded or if no text truncation needed) */}
      {(expanded || !needsTruncation) && post.image?.url && (
        <div className="mt-3">
          <div className="relative overflow-hidden rounded-md border border-white/[0.08] bg-black/35 max-w-md">
            <img
              src={post.image.url}
              alt="Post attachment"
              className="w-full h-auto block"
              style={{ maxHeight: '240px', objectFit: 'contain' }}
            />
          </div>
        </div>
      )}
    </article>
  );
}

TopicPost.propTypes = {
  post: PropTypes.shape({
    id: PropTypes.string.isRequired,
    room: PropTypes.string.isRequired,
    title: PropTypes.string,
    content: PropTypes.string.isRequired,
    createdAt: PropTypes.string.isRequired,
    image: PropTypes.shape({ url: PropTypes.string }),
  }).isRequired,
};

export default TopicPost;
