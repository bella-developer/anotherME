import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FaStar } from 'react-icons/fa';
import { 
  ArrowLeft,
  ChevronDown,
  Compass,
  Frown,
  HeartCrack,
  HeartOff,
  Lightbulb,
  Pencil,
  Send,
  ShieldCheck,
  Smile,
  ThumbsDown,
  ThumbsUp,
  Users
} from 'lucide-react';
import ImageUpload from '../components/ImageUpload';
import { selectAuth } from '../features/authSlice';
import PageTransition from '../components/PageTransition';
import LoadingSpinner from '../components/LoadingSpinner';
import TopicPost from '../components/TopicPost';
import LevelBadge from '../components/LevelBadge';
import Layout from '../components/Layout';
import { usePageTitle } from '../hooks/usePageTitle';
import { fetchCircleById, fetchCircleComments, createCircleComment, fetchCircleTopicPosts } from '../services/circleService';

const REPLY_REACTION_EMOJIS = [
  { icon: HeartCrack, emoji: '💔', label: 'Heart Break' },
  { icon: HeartOff, emoji: '❤️‍🩹', label: 'Hurt' },
  { icon: Frown, emoji: '😔', label: 'Sad' },
  { icon: Smile, emoji: '😊', label: 'Laugh' },
  { icon: ThumbsUp, emoji: '👍', label: 'Like' },
  { icon: ThumbsDown, emoji: '👎', label: 'Dislike' },
  { icon: Lightbulb, emoji: '💡', label: 'Insight' },
];

const roomAccent = {
  dark:  '#B44A4A',
  fantasy: '#DB762E',
  philo: '#7771D9',
};

// Top-level comments fetched per page (backend max is 50)
const COMMENTS_PAGE_LIMIT = 50;

// Upsert incoming comments into the loaded set, keeping chronological order.
// Used by polling and older-history loads so nothing already on screen disappears.
function mergeComments(prev, incoming) {
  const map = new Map(prev.map(c => [c.id, c]));
  (incoming || []).forEach(c => map.set(c.id, c));
  return [...map.values()].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

function CircleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector(selectAuth);
  const hasSetInitialTopic = useRef(false);

  const [circle, setCircle] = useState(null);
  const [topicPosts, setTopicPosts] = useState([]);
  const [activeTopicId, setActiveTopicId] = useState(null);
  const [topicsLoaded, setTopicsLoaded] = useState(false);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingComments, setLoadingComments] = useState(false);
  const [error, setError] = useState(null);
  const [commentContent, setCommentContent] = useState('');
  const [commentImage, setCommentImage] = useState(null);
  const [showEmojiBar, setShowEmojiBar] = useState(false);
  const [topicsDropdownOpen, setTopicsDropdownOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [oldestCursor, setOldestCursor] = useState(null);
  const [hasMoreComments, setHasMoreComments] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const topicsDropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (topicsDropdownRef.current && !topicsDropdownRef.current.contains(e.target)) {
        setTopicsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Dynamic title based on circle name
  usePageTitle(circle ? circle.name : 'Circle');

  const loadCircle = useCallback(async () => {
    try {
      const data = await fetchCircleById(id);
      setCircle(data);
    } catch (err) {
      setError(err.message || 'Failed to load circle');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadTopicPosts = useCallback(async () => {
    if (topicsLoaded) return;
    try {
      const params = new URLSearchParams(window.location.search);
      const postIdFromUrl = params.get('postId');
      const { fetchCircleTopicPosts } = await import('../services/circleService');
      const data = await fetchCircleTopicPosts(id);
      setTopicPosts(data || []);
      if (!hasSetInitialTopic.current && data && data.length > 0) {
        if (postIdFromUrl) {
          const match = data.find(t => t.id === postIdFromUrl);
          setActiveTopicId(match ? match.id : data[0].id);
          window.history.replaceState({}, '', `/circles/${id}`);
        } else {
          setActiveTopicId(data[0].id);
        }
        hasSetInitialTopic.current = true;
      }
    } catch (err) {
      setTopicPosts([]);
    } finally {
      setTopicsLoaded(true);
    }
  }, [id, topicsLoaded]);

  useEffect(() => {
    if (id) { setTopicsLoaded(false); hasSetInitialTopic.current = false; }
  }, [id]);

  useEffect(() => { if (id && !topicsLoaded) loadTopicPosts(); }, [id, topicsLoaded, loadTopicPosts]);
  useEffect(() => { if (id) loadCircle(); }, [id, loadCircle]);

  // Load comments with polling for real-time updates
  // Newest page is fetched first (no cursor); older pages are appended when
  // the user scrolls towards the top, so the full history is always reachable.
  const loadComments = useCallback(async (reset = false, silent = false) => {
    try {
      if (!silent) setLoadingComments(true);
      
      // Always fetch the newest page (no cursor) to get latest comments with nested replies
      const data = await fetchCircleComments({ circleId: id, cursor: null, postId: activeTopicId, limit: COMMENTS_PAGE_LIMIT });
      
      if (reset && !silent) {
        // Initial load: replace everything and set up history pagination
        setComments(
          (data.comments || []).slice().sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        );
        setOldestCursor(data.cursor);
        setHasMoreComments(Boolean(data.hasMore));
        window.scrollTo(0, 0);
      } else {
        // Background update: merge so older history already loaded is never lost
        setComments(prev => mergeComments(prev, data.comments || []));
      }
    } catch (err) {
      console.error('Failed to load comments:', err);
    } finally {
      if (!silent) setLoadingComments(false);
    }
  }, [id, activeTopicId]);

  // Fetch the next (older) page of the conversation and prepend it
  const loadOlderComments = useCallback(async () => {
    if (loadingOlder || !hasMoreComments || !oldestCursor) return;
    try {
      setLoadingOlder(true);
      const data = await fetchCircleComments({ circleId: id, cursor: oldestCursor, postId: activeTopicId, limit: COMMENTS_PAGE_LIMIT });

      const prevHeight = document.documentElement.scrollHeight;
      const prevScrollY = window.scrollY;
      setComments(prev => mergeComments(prev, data.comments || []));
      setOldestCursor(data.cursor);
      setHasMoreComments(Boolean(data.hasMore));

      // Keep the user anchored where they were after prepending older messages
      // (deferred past React's commit so the new height is measurable)
      setTimeout(() => {
        const newHeight = document.documentElement.scrollHeight;
        window.scrollTo(0, prevScrollY + (newHeight - prevHeight));
      }, 80);
    } catch (err) {
      console.error('Failed to load older comments:', err);
    } finally {
      setLoadingOlder(false);
    }
  }, [id, activeTopicId, oldestCursor, hasMoreComments, loadingOlder]);

  // Auto-load older messages when the user scrolls near the top
  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY < 250 && hasMoreComments && oldestCursor && !loadingOlder) {
        loadOlderComments();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [hasMoreComments, oldestCursor, loadingOlder, loadOlderComments]);

  useEffect(() => { if (id && activeTopicId) { setComments([]); setOldestCursor(null); setHasMoreComments(false); loadComments(true, false); } }, [id, activeTopicId]);

  // Poll for new comments every 3 seconds for real-time updates (silent background refresh)
  // Uses Page Visibility API to pause polling when tab is not visible
  // Stays under rate limit: 20 req/min when active
  useEffect(() => {
    if (!id || !activeTopicId) return;
    
    let interval = null;
    
    const startPolling = () => {
      if (interval) return; // Already polling
      interval = setInterval(() => loadComments(true, true), 3000);
    };
    
    const stopPolling = () => {
      if (interval) {
        clearInterval(interval);
        interval = null;
      }
    };
    
    // Handle visibility changes
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopPolling();
      } else {
        // Refresh immediately when tab becomes visible
        loadComments(true, true);
        startPolling();
      }
    };
    
    // Start polling if page is visible
    if (!document.hidden) {
      startPolling();
    }
    
    // Listen for visibility changes
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      stopPolling();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [id, activeTopicId, loadComments]);

  const handleAddCommentEmoji = (emoji) => {
    setCommentContent((prev) => (prev ? `${prev} ${emoji}` : emoji));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = commentContent.trim();
    if ((!trimmed && !commentImage) || submitting) return;
    try {
      setSubmitting(true);
      const newComment = await createCircleComment(id, trimmed, activeTopicId, commentImage);
      // Immediately add to UI - optimistic update
      setComments(prev => {
        // Check if comment already exists (shouldn't, but be safe)
        const exists = prev.some(c => c.id === newComment.id);
        if (exists) return prev;
        // Add new comment at the end (chronological order)
        return [...prev, newComment].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      });
      setCommentContent('');
      setCommentImage(null);
      setShowEmojiBar(false);
      
      // Trigger immediate refresh to get server state
      setTimeout(() => loadComments(true, true), 50);
    } catch (err) {
      console.error('Failed to create comment:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(e); }
  };

  const buildCommentTree = (comments) => {
    const map = new Map();
    const roots = [];
    comments.forEach(c => map.set(c.id, { ...c, replies: [] }));
    comments.forEach(c => {
      if (c.parentId) { const p = map.get(c.parentId); if (p) p.replies.push(map.get(c.id)); }
      else roots.push(map.get(c.id));
    });
    return roots;
  };

  const stripHtml = (html) => { if (!html) return ''; const d = document.createElement('div'); d.innerHTML = html; return d.textContent || ''; };
  const firstSentence = (content) => {
    if (!content) return '';
    const text = stripHtml(content);
    const parts = text.split(/[.!?](?:\s|$)/);
    return parts[0]?.trim() + (parts.length > 1 ? '...' : '') || text;
  };

  const activeTopicPost = topicPosts.find(t => t.id === activeTopicId);
  const commentTree = buildCommentTree(comments);
  const accent = circle?.room ? (roomAccent[circle.room] || 'rgba(255,255,255,0.5)') : 'rgba(255,255,255,0.5)';

  if (loading) {
    return (
      <PageTransition>
        <Layout>
          <div className="flex items-center justify-center min-h-screen"><LoadingSpinner /></div>
        </Layout>
      </PageTransition>
    );
  }

  if (error || !circle) {
    return (
      <PageTransition>
        <Layout>
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
              <p className="text-white/30 mb-4 text-sm">{error || 'Circle not found'}</p>
              <button onClick={() => navigate('/circles')} className="text-[10px] tracking-[0.2em] uppercase text-white/30 hover:text-white/60 transition-colors">← Back to Circles</button>
            </div>
          </div>
        </Layout>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <Layout leftSidebar={null} rightSidebar={null}>
        {/* Darkening overlay — sits above the cosmic background, below all content */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
        />

        <div className="relative z-10 max-w-2xl mx-auto px-4 pb-36 pt-3">

          {/* Minimal Message-Room Header */}
          <div className="mb-5 font-mono">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-white/[0.06]">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => navigate('/circles')}
                  className="w-8 h-8 rounded-full flex items-center justify-center border border-white/10 bg-white/[0.04] text-[#928B91] hover:text-[#F5EFE9] hover:border-white/25 hover:bg-white/[0.08] transition-all active:scale-95 flex-shrink-0 cursor-pointer"
                  title="Back to Circles"
                  aria-label="Back to Circles"
                >
                  <ArrowLeft size={14} strokeWidth={2} />
                </button>

                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{
                    backgroundColor: `${accent}1E`,
                    border: `1px solid ${accent}48`,
                    boxShadow: `0 0 14px ${accent}22`,
                  }}
                >
                  <Users size={15} style={{ color: accent }} />
                </div>

                <div className="min-w-0">
                  <h1 className="text-base sm:text-lg font-bold tracking-[0.14em] text-[#F5EFE9] uppercase truncate">
                    {circle.name}
                  </h1>
                  <div className="flex items-center gap-2 text-[10px] tracking-[0.12em] text-[#928B91]">
                    {circle.room && (
                      <span className="uppercase font-semibold" style={{ color: accent }}>
                        {circle.room} room
                      </span>
                    )}
                    {circle.room && <span className="text-white/20">·</span>}
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#42B89A] shadow-[0_0_6px_#42B89A]" />
                      <span>{circle.activeUserCount || 0} {circle.activeUserCount === 1 ? 'soul' : 'souls'}</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/circles')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                  style={{
                    color: '#F3EAE0',
                    border: `1px solid ${accent}55`,
                    background: `linear-gradient(180deg, ${accent}22 0%, rgba(16, 16, 24, 0.9) 100%)`,
                    boxShadow: `0 4px 14px rgba(0, 0, 0, 0.45), 0 0 12px ${accent}1A`,
                  }}
                >
                  <Compass size={12} strokeWidth={2} style={{ color: accent }} />
                  <span>Other Circles</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/rules')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase text-[#E7DED5] border border-white/15 bg-white/[0.05] hover:bg-white/[0.10] hover:border-white/30 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 shadow-[0_4px_14px_rgba(0,0,0,0.4)] cursor-pointer"
                >
                  <ShieldCheck size={12} strokeWidth={2} style={{ color: accent }} />
                  <span>Rules</span>
                </button>
              </div>
            </div>
          </div>

          {/* Tiny Topics Dropdown + Compact Flat Active Topic */}
          {(topicPosts.length > 0 || activeTopicPost) && (
            <div className="mb-6 font-mono">
              {topicPosts.length > 0 && (
                <div className="relative inline-block mb-2.5" ref={topicsDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setTopicsDropdownOpen((prev) => !prev)}
                    aria-expanded={topicsDropdownOpen}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] tracking-[0.16em] uppercase border border-white/10 bg-[#0e0e16]/90 text-[#E7DED5] hover:border-white/25 transition-colors cursor-pointer"
                  >
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accent }} />
                    <span>
                      Topics ({topicPosts.findIndex((t) => t.id === activeTopicId) + 1 || 1}/{topicPosts.length})
                    </span>
                    <ChevronDown
                      size={12}
                      className={`text-[#928B91] transition-transform duration-200 ${topicsDropdownOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {topicsDropdownOpen && (
                    <div
                      className="absolute left-0 mt-1.5 w-72 sm:w-80 rounded-xl border border-white/10 py-1.5 z-40"
                      style={{
                        backgroundColor: 'rgba(13, 13, 21, 0.96)',
                        backdropFilter: 'blur(18px)',
                        WebkitBackdropFilter: 'blur(18px)',
                        boxShadow: '0 14px 36px rgba(0, 0, 0, 0.78)',
                      }}
                    >
                      {topicPosts.map((topic, idx) => {
                        const active = activeTopicId === topic.id;
                        return (
                          <button
                            key={topic.id}
                            type="button"
                            onClick={() => {
                              setActiveTopicId(topic.id);
                              setTopicsDropdownOpen(false);
                            }}
                            className="w-full text-left px-3.5 py-2 transition-colors flex items-start justify-between gap-2.5 hover:bg-white/[0.05] cursor-pointer"
                            style={{
                              backgroundColor: active ? `${accent}14` : 'transparent',
                            }}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span
                                  className="text-[8px] font-bold uppercase tracking-[0.18em]"
                                  style={{ color: active ? accent : '#928B91' }}
                                >
                                  Topic {String(idx + 1).padStart(2, '0')}
                                </span>
                                <span className="text-[9px] text-[#928B91] tabular-nums">
                                  · {topic.commentCount || 0} {(topic.commentCount === 1) ? 'reply' : 'replies'}
                                </span>
                              </div>
                              <p
                                className="text-xs font-sans truncate"
                                style={{ color: active ? '#F5EFE9' : '#B8B1B7' }}
                              >
                                {topic.title || firstSentence(topic.content)}
                              </p>
                            </div>
                            {active && (
                              <span
                                className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                                style={{ backgroundColor: accent }}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {activeTopicPost && <TopicPost post={activeTopicPost} />}
            </div>
          )}

          {/* Discussion Divider */}
          <div className="flex items-center justify-between pb-2.5 mb-5 border-b border-white/[0.07] font-mono">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accent }} />
              <p className="text-[10px] tracking-[0.22em] text-[#928B91] uppercase font-bold">
                Discussion
              </p>
            </div>
            <span className="text-[11px] text-[#928B91] tabular-nums">
              {comments.length} {comments.length === 1 ? 'reply' : 'replies'}
            </span>
          </div>

          {/* Conversation Message Stream */}
          <div className="space-y-4">
            {(hasMoreComments || loadingOlder) && (
              <div className="flex justify-center pb-1 font-mono">
                <button
                  type="button"
                  onClick={loadOlderComments}
                  disabled={loadingOlder || !hasMoreComments}
                  className="px-3 py-1.5 rounded-full text-[9px] uppercase tracking-[0.18em] transition-colors cursor-pointer disabled:cursor-wait"
                  style={{
                    color: '#928B91',
                    border: '1px solid rgba(255,255,255,0.12)',
                    backgroundColor: 'rgba(13, 13, 21, 0.9)',
                  }}
                >
                  {loadingOlder ? 'loading earlier messages···' : '↑ load earlier messages'}
                </button>
              </div>
            )}
            {commentTree.length === 0 && !loadingComments ? (
              <div className="py-12 text-center border border-white/[0.06] rounded-2xl bg-[#0a0a10]/95">
                <p className="text-[#BEB7BD] text-sm font-sans">No messages yet. Start the conversation below.</p>
              </div>
            ) : (() => {
              // Alternate sides by conversation flow: consecutive messages from
              // the SAME author stay on one side; whenever the author changes,
              // the message flips to the opposite side.
              const sideByComment = new Map();
              let currentSide = false; // false = left
              let prevAuthor = null;
              commentTree.forEach(comment => {
                const author = comment.author?.username || comment.id;
                if (prevAuthor !== null && author !== prevAuthor) {
                  currentSide = !currentSide;
                }
                sideByComment.set(comment.id, currentSide);
                prevAuthor = author;
              });
              return commentTree.map((comment) => (
                <CommentItem 
                  key={comment.id} 
                  comment={comment} 
                  depth={0} 
                  circleId={id} 
                  accent={accent}
                  topicAuthorUsername={activeTopicPost?.author?.username}
                  alignRight={sideByComment.get(comment.id) || false}
                  room={circle?.room}
                />
              ));
            })()}
          </div>

        </div>

        {/* Floating Pill Conversation Composer */}
        <div className="fixed bottom-4 sm:bottom-6 left-0 right-0 z-50 px-3 sm:px-4 pointer-events-none">
          <div className="max-w-2xl mx-auto pointer-events-auto relative">
            {showEmojiBar && (
              <div
                className="mb-2 ml-auto w-fit flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-white/10"
                style={{
                  backgroundColor: 'rgba(15, 15, 23, 0.96)',
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.75)',
                }}
              >
                {REPLY_REACTION_EMOJIS.map(({ icon: Icon, emoji, label }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => handleAddCommentEmoji(emoji)}
                    className="p-1.5 rounded-full text-[#928B91] hover:text-[#F5EFE9] hover:bg-white/[0.08] transition-all flex items-center justify-center cursor-pointer"
                    title={`${label} (${emoji})`}
                    aria-label={label}
                  >
                    <Icon size={14} strokeWidth={1.8} />
                  </button>
                ))}
              </div>
            )}

            <form 
              onSubmit={handleSubmit}
              className={`relative transition-all duration-300 font-mono ${commentContent.includes('\n') || commentContent.length > 90 ? 'rounded-2xl' : 'rounded-full'}`}
              style={{
                backgroundColor: 'rgba(11, 11, 17, 0.98)',
                backdropFilter: 'blur(22px)',
                WebkitBackdropFilter: 'blur(22px)',
                border: '1px solid rgba(255, 255, 255, 0.10)',
                boxShadow: `0 12px 36px rgba(0, 0, 0, 0.8), 0 0 24px ${accent}16`,
              }}
            >
              <div className="flex items-center gap-2.5 px-2.5 py-2">
                <ImageUpload
                  variant="pill"
                  onImageSelect={(file) => setCommentImage(file)}
                  onImageRemove={() => setCommentImage(null)}
                  existingImage={commentImage}
                  disabled={submitting}
                />

                <textarea
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Share your thoughts..."
                  className="flex-1 text-[#F5EFE9] text-xs sm:text-sm resize-none focus:outline-none placeholder-white/35 bg-transparent py-1 px-1 leading-snug font-sans"
                  rows={1}
                  maxLength={2000}
                  style={{ minHeight: '28px', maxHeight: '84px' }}
                />

                {commentContent.length > 0 && (
                  <span className="text-[9px] text-[#928B91]/60 tabular-nums hidden sm:inline">
                    {commentContent.length}/2000
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setShowEmojiBar((prev) => !prev)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all flex-shrink-0 cursor-pointer ${
                    showEmojiBar
                      ? 'text-[#F5EFE9] bg-white/[0.12]'
                      : 'text-[#928B91] hover:text-[#F5EFE9] hover:bg-white/[0.06]'
                  }`}
                  title="Add expression"
                  aria-label="Toggle emoji bar"
                >
                  <Smile size={16} strokeWidth={1.8} />
                </button>

                <button
                  type="submit"
                  disabled={(!commentContent.trim() && !commentImage) || submitting}
                  className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 disabled:opacity-25 hover:scale-105 active:scale-95 cursor-pointer disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: (commentContent.trim() || commentImage) ? accent : 'rgba(255, 255, 255, 0.08)',
                    color: (commentContent.trim() || commentImage) ? '#ffffff' : 'rgba(255, 255, 255, 0.45)',
                    boxShadow: (commentContent.trim() || commentImage) ? `0 0 16px ${accent}66` : 'none',
                  }}
                  title="Send"
                >
                  {submitting ? (
                    <span className="text-[10px] animate-pulse">···</span>
                  ) : (
                    <Send className="w-3.5 h-3.5 stroke-[2.2] -translate-x-[0.5px]" />
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Layout>
    </PageTransition>
  );
}

function getEngagementStars(count) {
  if (count > 11) return { count: 3, color: '#5FB878' };
  if (count >= 6) return { count: 2, color: '#c47a3a' };
  if (count >= 3) return { count: 1, color: 'rgba(255,255,255,0.6)' };
  return { count: 0, color: '' };
}

// Strip HTML tags to get plain text (for pre-filling the edit box)
function stripHtmlText(html) {
  if (!html) return '';
  const el = document.createElement('div');
  el.innerHTML = html;
  return (el.textContent || '').trim();
}

// Extract a concise 3-letter handle from Google OAuth fullName (falling back to stripped username)
// Displayed in lower case per the circle conversation design
function formatThreeLetterName(author) {
  if (!author) return 'usr';
  if (author.displayName && typeof author.displayName === 'string') {
    return author.displayName.slice(0, 3).toLowerCase();
  }
  const fullName = typeof author.fullName === 'string' ? author.fullName.trim() : '';
  const username = typeof author.username === 'string'
    ? author.username.trim().replace(/^google_+/i, '')
    : '';
  const source = fullName || username;
  if (!source) return 'usr';
  const letters = source.replace(/[^a-zA-Z]/g, '');
  if (letters.length >= 3) return letters.slice(0, 3).toLowerCase();
  const alnum = source.replace(/[^a-zA-Z0-9]/g, '');
  return (alnum || source).slice(0, 3).toLowerCase();
}

// Generate consistent color from username for user identification
function getUserColor(username) {
  if (!username) return '#928B91';
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  // Sophisticated organic tones matching our palette
  const colors = [
    '#DB762E', // burnt orange
    '#7771D9', // philo violet
    '#42B89A', // sage teal
    '#D6A45F', // warm amber
    '#B44A4A', // crimson
    '#58A6FF', // celestial slate
    '#E58DF6', // dusk orchid
    '#F59E0B', // honey
    '#38BDF8', // ice cyan
    '#A3E635', // lime moss
  ];
  
  return colors[Math.abs(hash) % colors.length];
}

function CommentItem({ comment, depth, circleId, accent, topicAuthorUsername, alignRight: alignRightProp, room }) {
  const { user } = useSelector(selectAuth);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [replyImage, setReplyImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [replies, setReplies] = useState(comment.replies || []);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [replyCount, setReplyCount] = useState(comment.replyCount || 0);
  const [reactions, setReactions] = useState(comment.reactions || { resonate: 0, echo: 0 });
  const [userReactions, setUserReactions] = useState(comment.userReactions || []);
  const [reacting, setReacting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState(null);
  const [localContent, setLocalContent] = useState(null);
  const [localEdited, setLocalEdited] = useState(Boolean(comment.isEdited || comment.editedAt));
  const [lastEditResult, setLastEditResult] = useState(null);

  // Once the server's polled content matches our edit, drop the local override
  useEffect(() => {
    if (lastEditResult && comment.content === lastEditResult) {
      setLocalContent(null);
      setLastEditResult(null);
    }
  }, [comment.content, lastEditResult]);

  const maxDepth = 2;
  const isMaxDepth = depth >= maxDepth;
  const isOwnComment = comment.isOwnComment || Boolean(user?.username && comment.author?.username === user.username);
  const isTopicAuthor = Boolean(topicAuthorUsername && comment.author?.username === topicAuthorUsername);
  const stars = getEngagementStars(replyCount);
  const hasReacted = (type) => userReactions.includes(type);
  
  // Get user-specific color for visual differentiation
  const userColor = getUserColor(comment.author?.username);

  // Sync replies from server data (critical for real-time updates from other users)
  useEffect(() => { setReplies(comment.replies || []); }, [comment.replies]);
  useEffect(() => { setReplyCount(comment.replyCount || 0); }, [comment.replyCount]);
  useEffect(() => { setReactions(comment.reactions || { resonate: 0, echo: 0 }); setUserReactions(comment.userReactions || []); }, [comment.reactions, comment.userReactions]);

  const formatTime = (ts) => {
    const d = Math.floor((new Date() - new Date(ts)) / 1000);
    if (d < 60) return 'just now';
    if (d < 3600) return `${Math.floor(d / 60)}m`;
    if (d < 86400) return `${Math.floor(d / 3600)}h`;
    return `${Math.floor(d / 86400)}d`;
  };

  const handleReaction = async (type) => {
    if (reacting || isOwnComment) return;
    try {
      setReacting(true);
      const { addCommentReaction, removeCommentReaction } = await import('../services/circleService');
      const result = hasReacted(type)
        ? await removeCommentReaction(comment.id, type)
        : await addCommentReaction(comment.id, type);
      setReactions(result.reactions);
      setUserReactions(result.userReactions);
    } catch (err) {
      if (err.code !== 'CANNOT_REACT_OWN_COMMENT') console.error(err);
    } finally {
      setReacting(false);
    }
  };

  const handleAddEmoji = (emoji) => {
    setReplyContent((prev) => (prev ? `${prev} ${emoji}` : emoji));
  };

  // ---- Editing own message ----
  const isEditedFlag = localEdited || Boolean(comment.isEdited || comment.editedAt);
  const displayContent = localContent ?? comment.content;

  const handleStartEdit = () => {
    setEditError(null);
    setEditContent(stripHtmlText(comment.content));
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditContent('');
    setEditError(null);
  };

  const handleEditSubmit = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    const trimmed = editContent.trim();
    if (!trimmed || savingEdit) return;
    try {
      setSavingEdit(true);
      setEditError(null);
      const { editCircleComment } = await import('../services/circleService');
      const updated = await editCircleComment(comment.id, trimmed);
      // Update local display immediately; the 3s poll will sync the rest
      if (updated?.content) { setLocalContent(updated.content); setLastEditResult(updated.content); }
      setLocalEdited(true);
      setIsEditing(false);
      setEditContent('');
    } catch (err) {
      setEditError(err.message || 'Failed to edit message');
      console.error('Failed to edit comment:', err);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleEditKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleEditSubmit(e); }
    if (e.key === 'Escape') { handleCancelEdit(); }
  };

  const handleReplySubmit = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    const trimmed = replyContent.trim();
    if ((!trimmed && !replyImage) || submitting) return;
    try {
      setSubmitting(true);
      const { createCommentReply } = await import('../services/circleService');
      const newReply = await createCommentReply(comment.id, trimmed, replyImage);
      
      // Optimistically update UI immediately
      setReplyCount(p => p + 1);
      setReplies(p => {
        const exists = p.some(r => r.id === newReply.id);
        if (exists) return p;
        // Add new reply at the end (chronological order)
        return [...p, { ...newReply, replies: [] }];
      });
      
      setReplyContent('');
      setReplyImage(null);
      setShowReplyForm(false);
    } catch (err) {
      setReplyCount(p => Math.max(0, p - 1));
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReplyKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleReplySubmit(e); } };

  const isReply = depth > 0;
  // Top-level: use the author-based side computed by the parent.
  // Replies always align left for readability in nested threads.
  const alignRight = isReply ? false : (alignRightProp || false);

  // Room-specific accent for right-side bubbles
  const roomBubbleAccent = room === 'philo'
    ? '#7771D9'
    : room === 'fantasy'
    ? '#DB762E'
    : '#B44A4A'; // dark room (default)

  const shortAuthorName = formatThreeLetterName(comment.author);

  return (
    <div className={isReply ? 'mt-2.5' : ''}>
      {/* Message Row */}
      <div className={`flex items-start gap-2.5 sm:gap-3 group ${alignRight ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Sender Avatar */}
        <div
          className={`${isReply ? 'w-6 h-6 text-[10px]' : 'w-8 h-8 text-xs'} rounded-full flex items-center justify-center flex-shrink-0 font-bold border mt-5 transition-transform duration-200 group-hover:scale-105`}
          style={{
            backgroundColor: alignRight ? `${roomBubbleAccent}26` : `${userColor}20`,
            color: alignRight ? '#F5EFE9' : userColor,
            borderColor: alignRight ? `${roomBubbleAccent}70` : `${userColor}55`,
            boxShadow: alignRight ? `0 0 12px ${roomBubbleAccent}28` : `0 0 10px ${userColor}20`,
          }}
        >
          {shortAuthorName.charAt(0)}
        </div>

        {/* Message Column */}
        <div className={`flex flex-col max-w-[82%] sm:max-w-[76%] ${alignRight ? 'items-end' : 'items-start'}`}>
          {/* Meta Header above Bubble */}
          <div className={`flex items-center gap-2 mb-1 px-1 flex-wrap ${alignRight ? 'flex-row-reverse' : 'flex-row'}`}>
            <span className="text-[#E7DED5] text-xs font-semibold tracking-[0.14em] font-mono">
              {shortAuthorName}
            </span>

            {isTopicAuthor && (
              <span
                className="px-1.5 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-wider font-mono"
                style={{
                  backgroundColor: `${roomBubbleAccent}20`,
                  color: roomBubbleAccent,
                  border: `1px solid ${roomBubbleAccent}45`,
                }}
              >
                Topic Author
              </span>
            )}

            {isOwnComment && !isTopicAuthor && (
              <span
                className="px-1.5 py-0.5 rounded-full text-[8px] font-semibold uppercase tracking-wider font-mono"
                style={{
                  backgroundColor: `${roomBubbleAccent}18`,
                  color: roomBubbleAccent,
                  border: `1px solid ${roomBubbleAccent}40`,
                }}
              >
                You
              </span>
            )}

            {comment.author?.levelBadge && (
              <LevelBadge stat={comment.author.levelBadge.stat} level={comment.author.levelBadge.level} size="xs" />
            )}

            <span className="text-[#928B91] text-[10px] tabular-nums font-mono">
              {formatTime(comment.createdAt)}
            </span>

            {isEditedFlag && !isEditing && (
              <span
                className="text-[9px] uppercase tracking-[0.12em] font-mono px-1.5 py-0.5 rounded-full"
                style={{ color: `${roomBubbleAccent}CC`, backgroundColor: `${roomBubbleAccent}14` }}
                title={comment.editedAt ? `Edited ${new Date(comment.editedAt).toLocaleString()}` : 'Edited'}
              >
                edited
              </span>
            )}

            {stars.count > 0 && (
              <div className="flex gap-0.5">
                {[...Array(stars.count)].map((_, i) => (
                  <FaStar key={i} style={{ color: stars.color, width: 8, height: 8 }} />
                ))}
              </div>
            )}
          </div>

          {/* Message Bubble */}
          <div
            className={`relative px-4 py-2.5 transition-all duration-200 ${
              alignRight
                ? 'rounded-2xl rounded-tr-sm'
                : 'rounded-2xl rounded-tl-sm'
            }`}
            style={{
              background: alignRight
                ? `linear-gradient(135deg, ${roomBubbleAccent}4E 0%, ${roomBubbleAccent}2B 100%)`
                : 'linear-gradient(135deg, rgba(33, 33, 42, 0.99) 0%, rgba(24, 24, 33, 0.99) 100%)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              border: alignRight
                ? `1px solid ${roomBubbleAccent}80`
                : '1px solid rgba(255, 255, 255, 0.10)',
              boxShadow: alignRight
                ? `0 6px 20px rgba(0, 0, 0, 0.42), 0 0 18px ${roomBubbleAccent}2A`
                : '0 6px 20px rgba(0, 0, 0, 0.38)',
            }}
          >
            {/* Message Body */}
            {isEditing ? (
              <div className="w-full">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  onKeyDown={handleEditKeyDown}
                  placeholder="Edit your message..."
                  autoFocus
                  className="w-full text-[#F5EFE9] text-[13px] sm:text-sm leading-relaxed font-sans resize-none focus:outline-none bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2"
                  rows={Math.min(6, Math.max(1, editContent.split('\n').length))}
                  maxLength={2000}
                  style={{ minHeight: '44px', maxHeight: '160px' }}
                />
                {editError && (
                  <p className="text-[10px] font-mono mt-1" style={{ color: '#E5735F' }}>{editError}</p>
                )}
                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-[8px] text-[#928B91]/55 tabular-nums font-mono">
                    {editContent.length}/2000
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      disabled={savingEdit}
                      className="px-2.5 py-1 rounded-full text-[9px] font-semibold uppercase tracking-wider font-mono text-[#928B91] hover:text-[#F5EFE9] border border-white/10 hover:border-white/25 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleEditSubmit}
                      disabled={!editContent.trim() || savingEdit}
                      className="px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider font-mono text-white transition-all disabled:opacity-30 hover:scale-[1.03] active:scale-95 cursor-pointer"
                      style={{
                        backgroundColor: roomBubbleAccent,
                        boxShadow: `0 0 12px ${roomBubbleAccent}44`,
                      }}
                    >
                      {savingEdit ? 'Saving···' : 'Save'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div
                className="text-[#F5EFE9] text-[11px] sm:text-xs leading-relaxed font-sans [&_p]:m-0 space-y-1 break-words"
                dangerouslySetInnerHTML={{
                  __html: comment.isDeleted
                    ? '<em style="color:rgba(255,255,255,0.3)">[deleted]</em>'
                    : displayContent,
                }}
              />
            )}

            {/* Attached Image or GIF */}
            {!comment.isDeleted && (comment.image || comment.imageUrl) && (
              <div className="mt-2.5">
                <div className="max-w-[220px] sm:max-w-[260px] rounded-xl overflow-hidden border border-white/10 bg-black/40">
                  <img
                    src={comment.image || comment.imageUrl}
                    alt="Attachment"
                    className="w-full max-h-48 object-cover cursor-pointer transition-transform duration-200 hover:scale-[1.02]"
                    onClick={() => window.open(comment.image || comment.imageUrl, '_blank')}
                    loading="lazy"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Minimal Action Row under Bubble */}
          {!comment.isDeleted && (
            <div className={`flex items-center gap-2.5 mt-1.5 px-1 text-[10px] font-mono ${alignRight ? 'flex-row-reverse' : 'flex-row'}`}>
              <button
                onClick={() => handleReaction('resonate')}
                disabled={reacting || isOwnComment}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full transition-colors"
                style={{
                  color: hasReacted('resonate') ? roomBubbleAccent : '#928B91',
                  backgroundColor: hasReacted('resonate') ? `${roomBubbleAccent}18` : 'transparent',
                  cursor: isOwnComment ? 'not-allowed' : 'pointer',
                }}
                title={isOwnComment ? 'Cannot react to your own message' : 'Resonate'}
              >
                <span className="text-[9px]">▲</span>
                <span className="tabular-nums">{reactions.resonate || 0}</span>
              </button>

              <button
                onClick={() => handleReaction('echo')}
                disabled={reacting || isOwnComment}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full transition-colors"
                style={{
                  color: hasReacted('echo') ? roomBubbleAccent : '#928B91',
                  backgroundColor: hasReacted('echo') ? `${roomBubbleAccent}18` : 'transparent',
                  cursor: isOwnComment ? 'not-allowed' : 'pointer',
                }}
                title={isOwnComment ? 'Cannot react to your own message' : 'Echo'}
              >
                <span className="text-[9px]">▼</span>
                <span className="tabular-nums">{reactions.echo || 0}</span>
              </button>

              {replyCount > 0 && (
                <button
                  onClick={() => setIsCollapsed(!isCollapsed)}
                  className="inline-flex items-center gap-1 text-[#928B91] hover:text-[#F5EFE9] transition-colors cursor-pointer"
                >
                  <span>{replyCount} {replyCount === 1 ? 'reply' : 'replies'}</span>
                  <span
                    className="transition-transform duration-200 text-[8px]"
                    style={{ transform: isCollapsed ? 'rotate(0deg)' : 'rotate(180deg)' }}
                  >
                    ▼
                  </span>
                </button>
              )}

              {!isMaxDepth && !isEditing && (
                <button
                  onClick={() => setShowReplyForm(!showReplyForm)}
                  className="text-[#928B91] hover:text-[#F5EFE9] transition-colors uppercase tracking-wider text-[9px] font-semibold cursor-pointer"
                >
                  {showReplyForm ? 'Cancel' : 'Reply'}
                </button>
              )}

              {isOwnComment && !isEditing && (
                <button
                  onClick={handleStartEdit}
                  className="text-[#928B91] hover:text-[#F5EFE9] transition-colors cursor-pointer flex items-center justify-center"
                  title="Edit your message"
                  aria-label="Edit your message"
                >
                  <Pencil size={11} strokeWidth={1.9} />
                </button>
              )}
            </div>
          )}

          {/* Inline Reply Pill Form */}
          {showReplyForm && (
            <div className="mt-2 w-full min-w-[240px] sm:min-w-[300px]">
              <div
                className="p-1.5 rounded-2xl border border-white/10 transition-all"
                style={{
                  backgroundColor: 'rgba(11, 11, 17, 0.98)',
                  backdropFilter: 'blur(14px)',
                  WebkitBackdropFilter: 'blur(14px)',
                }}
              >
                <div className="flex items-center gap-1.5">
                  <textarea
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    onKeyDown={handleReplyKey}
                    placeholder="Write a reply..."
                    className="flex-1 text-[#F5EFE9] text-xs resize-none focus:outline-none placeholder-white/30 bg-transparent leading-relaxed py-1 px-2 font-sans"
                    rows={1}
                    maxLength={2000}
                    style={{ minHeight: '26px', maxHeight: '64px' }}
                  />

                  <ImageUpload
                    variant="tiny"
                    onImageSelect={(file) => setReplyImage(file)}
                    onImageRemove={() => setReplyImage(null)}
                    existingImage={replyImage}
                    disabled={submitting}
                  />

                  <button
                    type="submit"
                    onClick={handleReplySubmit}
                    disabled={(!replyContent.trim() && !replyImage) || submitting}
                    className="w-7 h-7 rounded-full flex items-center justify-center transition-all disabled:opacity-20 hover:scale-105 active:scale-95 flex-shrink-0 cursor-pointer"
                    style={{
                      backgroundColor: (replyContent.trim() || replyImage) ? roomBubbleAccent : 'rgba(255, 255, 255, 0.06)',
                      color: (replyContent.trim() || replyImage) ? '#ffffff' : 'rgba(255, 255, 255, 0.45)',
                    }}
                    title="Reply"
                  >
                    {submitting ? (
                      <span className="text-[9px]">···</span>
                    ) : (
                      <Send className="w-3 h-3 stroke-[2.2]" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between pt-1 mt-1 border-t border-white/[0.05] px-1">
                  <div className="flex items-center gap-1">
                    {REPLY_REACTION_EMOJIS.map(({ icon: Icon, emoji, label }) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => handleAddEmoji(emoji)}
                        className="p-1 rounded-full text-[#928B91] hover:text-[#F5EFE9] hover:bg-white/[0.08] transition-all flex items-center justify-center cursor-pointer"
                        title={`${label} (${emoji})`}
                        aria-label={label}
                      >
                        <Icon size={12} strokeWidth={1.8} />
                      </button>
                    ))}
                  </div>
                  {replyContent.length > 0 && (
                    <span className="text-[8px] text-[#928B91]/55 tabular-nums font-mono">
                      {replyContent.length}/2000
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Nested Replies Thread */}
      {!isCollapsed && replies.length > 0 && (
        <div className="mt-2.5 ml-4 sm:ml-10 pl-3 sm:pl-4 border-l border-white/[0.08] space-y-2.5">
          {replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              depth={depth + 1}
              circleId={circleId}
              accent={accent}
              topicAuthorUsername={topicAuthorUsername}
              alignRight={false}
              room={room}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default CircleDetail;
