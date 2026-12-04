import PropTypes from 'prop-types';
import RichTextRenderer from './RichTextRenderer';

/**
 * TopicPost Component
 * Displays a post as a circle's conversation topic with distinctive styling
 * Shows only the content/body - no circles, no reactions
 * Features: Reddish border, "TOPIC" badge, room origin label
 */
function TopicPost({ post }) {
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

  const roomColor = post.room === 'fantasy' 
    ? '#DB762E' 
    : post.room === 'philo' 
    ? '#7771D9' 
    : '#B44A4A';

  return (
    <article
      className="relative rounded-lg px-4 py-3 mb-2 font-mono transition-colors duration-200"
      style={{
        backgroundColor: 'rgba(12, 12, 18, 0.84)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderLeft: `2px solid ${roomColor}`,
      }}
    >
      {/* Compact Single-Line Header */}
      <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.18em]">
          <span className="font-bold" style={{ color: roomColor }}>
            Topic
          </span>
          <span className="text-white/20">·</span>
          <span className="text-[#928B91] font-medium">
            {getRoomLabel()}
          </span>
        </div>

        <span className="text-[10px] text-[#928B91] tabular-nums">
          {formatTimeAgo(post.createdAt)}
        </span>
      </div>

      {/* Content */}
      <div>
        {post.title && (
          <h2 className="text-sm sm:text-[15px] font-semibold text-[#F5EFE9] leading-snug tracking-tight mb-1.5">
            {post.title}
          </h2>
        )}
        <div
          className="text-xs sm:text-[13px] leading-relaxed text-[#E7DED5] space-y-1.5 font-sans"
        >
          <RichTextRenderer
            content={post.content}
            accentColor={roomColor}
            className="text-[#E7DED5]"
          />
        </div>

        {/* Compact Image Display */}
        {post.image?.url && (
          <div className="mt-3">
            <div className="relative overflow-hidden rounded-md border border-white/[0.08] bg-black/35 max-w-md">
              <img
                src={post.image.url}
                alt="Post attachment"
                className="w-full h-auto block"
                style={{
                  maxHeight: '240px',
                  objectFit: 'contain',
                }}
              />
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

TopicPost.propTypes = {
  post: PropTypes.shape({
    id: PropTypes.string.isRequired,
    room: PropTypes.string.isRequired,
    title: PropTypes.string,
    content: PropTypes.string.isRequired,
    createdAt: PropTypes.string.isRequired
  }).isRequired
};

export default TopicPost;
