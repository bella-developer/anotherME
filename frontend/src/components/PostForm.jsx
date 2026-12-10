import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createPost, clearError } from '../features/postsSlice';
import { createCircle } from '../services/circleService';
import ImageUpload from './ImageUpload';
import useReducedMotion from '../hooks/useReducedMotion';
import RichTextEditor from './RichTextEditor';
import { X } from 'lucide-react';

/**
 * PostForm Component (Modal)
 * Form for creating new posts with circle creation/selection.
 * Requirements: 25.1–25.7, 35.2, 35.7
 */
const PostForm = ({ isOpen, onClose, circles = [], onPostCreated, onCircleCreated }) => {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.posts);
  const prefersReducedMotion = useReducedMotion();

  const rooms = [
    { value: 'dark',    label: 'Dark',    accent: '#B44A4A', accentRGB: '180,74,74',     defaultCat: 'CONFESSION' },
    { value: 'fantasy', label: 'Fantasy', accent: '#DB762E', accentRGB: '219,118,46',    defaultCat: 'CREATIVE'   },
    { value: 'philo',   label: 'Philo',   accent: '#7771D9', accentRGB: '119,113,217',   defaultCat: 'SPIRITUAL'  },
  ];

  const categoryMap = {
    dark:    [{ value: 'CONFESSION', label: 'Confession' }, { value: 'REGRET', label: 'Regret' }, { value: 'DARK', label: 'Dark' }],
    fantasy: [{ value: 'CREATIVE', label: 'Creative' }, { value: 'DAYDREAM', label: 'Daydream' }, { value: 'FUNNY', label: 'Funny' }, { value: 'FUTURISTIC', label: 'Futuristic' }],
    philo:   [{ value: 'SPIRITUAL', label: 'Spiritual' }, { value: 'SHADOW', label: 'Shadow' }, { value: 'DEEP', label: 'Deep' }],
  };

  const [formData, setFormData] = useState({
    title: '', content: '', room: 'dark', circleId: '', category: 'CONFESSION', image: null,
  });

  const [contentValidation, setContentValidation] = useState({ isValid: false, status: 'empty', message: '' });
  const [showCircleCreation, setShowCircleCreation] = useState(false);
  const [newCircle, setNewCircle] = useState({ name: '', description: '' });
  const [creatingCircle, setCreatingCircle] = useState(false);
  const [circleError, setCircleError] = useState('');

  const currentRoom = rooms.find(r => r.value === formData.room) || rooms[0];
  const categories = categoryMap[formData.room] || [];

  // Reset on open/close
  useEffect(() => {
    if (!isOpen) {
      setFormData({ title: '', content: '', room: 'dark', circleId: '', category: 'CONFESSION', image: null });
      setShowCircleCreation(false);
      setNewCircle({ name: '', description: '' });
      setCircleError('');
      dispatch(clearError());
    }
  }, [isOpen, dispatch]);

  // When room changes, reset category and circle
  const handleRoomChange = (roomValue) => {
    const r = rooms.find(x => x.value === roomValue);
    setFormData(prev => ({ ...prev, room: roomValue, category: r.defaultCat, circleId: '' }));
    setShowCircleCreation(false);
    setCircleError('');
  };

  // Real-time content validation
  useEffect(() => {
    const len = formData.content.length;
    if (len === 0)       setContentValidation({ isValid: false, status: 'empty',   message: 'Content is required' });
    else if (len < 10)   setContentValidation({ isValid: false, status: 'tooShort', message: `${10 - len} more` });
    else if (len > 5000) setContentValidation({ isValid: false, status: 'tooLong', message: `${len - 5000} over` });
    else                 setContentValidation({ isValid: true,  status: 'valid',   message: '✓' });
  }, [formData.content]);

  const isFormReady = () => contentValidation.isValid && formData.circleId && formData.category;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCreateCircle = async () => {
    setCircleError('');
    if (!newCircle.name.trim() || newCircle.name.length < 3) {
      setCircleError('Circle name must be at least 3 characters'); return;
    }
    if (!newCircle.description.trim() || newCircle.description.length < 10) {
      setCircleError('Description must be at least 10 characters'); return;
    }
    try {
      setCreatingCircle(true);
      const result = await createCircle({
        name: newCircle.name.trim(),
        description: newCircle.description.trim(),
        room: formData.room,
        visibility: 'public',
        categories: [formData.category],
      });
      setFormData(prev => ({ ...prev, circleId: result.circle.id }));
      setShowCircleCreation(false);
      setNewCircle({ name: '', description: '' });
      if (onCircleCreated) onCircleCreated();
    } catch (err) {
      if (err.code === 'CIRCLE_LIMIT_PER_ROOM') {
        setCircleError('You already have a circle in this room. Each user can create only 1 circle per room.');
      } else if (err.code === 'DAILY_CIRCLE_LIMIT') {
        setCircleError('Daily limit reached. You can create up to 3 circles per day. Try again tomorrow.');
      } else {
        setCircleError(err.message || 'Failed to create circle');
      }
    } finally {
      setCreatingCircle(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormReady()) return;
    try {
      const result = await dispatch(createPost(formData)).unwrap();
      if (onPostCreated) onPostCreated(result);
      onClose();
    } catch (err) {
      // Error handled by Redux
    }
  };

  if (!isOpen) return null;

  const accent = currentRoom.accent;
  const accentRGB = currentRoom.accentRGB;
  const visibleCircles = circles.filter(c => c.room === formData.room);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && !loading && onClose()}
      style={{
        background: 'rgba(0,0,0,0.94)',
        backdropFilter: 'blur(12px)',
        animation: prefersReducedMotion ? 'none' : 'fadeIn 200ms ease-out',
      }}
    >
      <div
        className="w-full max-w-md max-h-[85vh] overflow-y-auto font-mono"
        style={{
          background: '#0e0d13',
          borderRadius: '8px',
          boxShadow: '0 0 40px rgba(0,0,0,0.95)',
          border: '1px solid #1e1c26',
          animation: prefersReducedMotion ? 'none' : 'slideUp 250ms cubic-bezier(0.16, 1, 0.3, 1)',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        <style>{`
          .postform-scroll::-webkit-scrollbar { display: none; }
          @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
          @keyframes slideUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        `}</style>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-[#1e1c26]">
          <h2 className="text-[#E7DED5] text-sm font-semibold tracking-wider uppercase">Create Post</h2>
          <button
            onClick={onClose}
            disabled={loading}
            className="text-[#928B91] hover:text-[#E7DED5] transition-colors disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="postform-scroll px-5 py-4 space-y-3">

          {/* Room selector */}
          <div className="flex gap-1.5">
            {rooms.map((r) => {
              const active = formData.room === r.value;
              return (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => handleRoomChange(r.value)}
                  disabled={loading}
                  className="flex-1 py-1.5 rounded text-xs font-medium transition-all disabled:opacity-50"
                  style={{
                    background: active ? `rgba(${r.accentRGB},0.15)` : '#0a0910',
                    color: active ? r.accent : '#928B91',
                    border: active ? `1px solid rgba(${r.accentRGB},0.3)` : '1px solid #1e1c26',
                  }}
                >
                  {r.label}
                </button>
              );
            })}
          </div>

          {/* Category */}
          <div className="flex gap-1.5 flex-wrap">
            {categories.map((cat) => {
              const active = formData.category === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, category: cat.value }))}
                  disabled={loading}
                  className="flex-1 py-1.5 rounded text-xs font-medium transition-all disabled:opacity-50"
                  style={{
                    background: active ? `rgba(${accentRGB},0.12)` : '#0a0910',
                    color: active ? accent : '#928B91',
                    border: active ? `1px solid rgba(${accentRGB},0.25)` : '1px solid #1e1c26',
                  }}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Title */}
          <input
            type="text"
            name="title"
            placeholder="Title (optional)"
            value={formData.title}
            onChange={handleChange}
            disabled={loading}
            className="w-full px-3 py-2 rounded text-xs transition-all disabled:opacity-50"
            style={{ background: '#0a0910', border: '1px solid #1e1c26', color: '#E7DED5' }}
            onFocus={(e) => (e.target.style.borderColor = accent)}
            onBlur={(e) => (e.target.style.borderColor = '#1e1c26')}
          />

          {/* Content — RichTextEditor */}
          <div>
            <RichTextEditor
              value={formData.content}
              onChange={(val) => setFormData(prev => ({ ...prev, content: val }))}
              placeholder="Share your thoughts..."
              disabled={loading}
              rows={5}
              accentColor={accent}
            />
            <div className="flex items-center justify-between mt-1 px-1">
              <span className="text-[10px]" style={{
                color: contentValidation.status === 'valid'    ? '#42B89A' :
                       contentValidation.status === 'tooShort' ? '#D6A45F' :
                       contentValidation.status === 'tooLong'  ? '#B44A4A' : '#928B91',
              }}>
                {contentValidation.message}
              </span>
              <span className="text-[10px] text-[#928B91]">{formData.content.length}</span>
            </div>
          </div>

          {/* Image upload */}
          <ImageUpload
            variant="inline"
            onImageSelect={(file) => setFormData(prev => ({ ...prev, image: file }))}
            onImageRemove={() => setFormData(prev => ({ ...prev, image: null }))}
            existingImage={formData.image}
            disabled={loading}
          />

          {/* Circle selection */}
          <div>
            <select
              name="circleId"
              value={formData.circleId}
              onChange={handleChange}
              disabled={loading || showCircleCreation}
              className="w-full px-3 py-2 rounded text-xs transition-all disabled:opacity-50"
              style={{
                background: '#0a0910',
                border: '1px solid #1e1c26',
                color: formData.circleId ? '#E7DED5' : '#928B91',
                paddingRight: '2.5rem',       /* keeps text clear of the native arrow */
              }}
              onFocus={(e) => (e.target.style.borderColor = accent)}
              onBlur={(e) => (e.target.style.borderColor = '#1e1c26')}
            >
              <option value="">Select circle</option>
              {visibleCircles.map((circle) => {
                const busy = (circle.topicCount || 0) >= 3;
                return (
                  <option key={circle.id} value={circle.id} disabled={busy && circle.id !== formData.circleId}>
                    {circle.name}{busy ? ' (busy)' : ''}
                  </option>
                );
              })}
            </select>

            {!showCircleCreation && (
              <button
                type="button"
                onClick={() => setShowCircleCreation(true)}
                disabled={loading}
                className="text-[11px] mt-1.5 px-1 transition-colors disabled:opacity-50"
                style={{ color: accent }}
              >
                + Create new circle
              </button>
            )}

            {showCircleCreation && (
              <div className="mt-2 space-y-2 p-3 rounded" style={{
                background: `rgba(${accentRGB},0.05)`,
                border: `1px solid rgba(${accentRGB},0.2)`,
              }}>
                <input
                  type="text"
                  placeholder="Circle name (3-100 chars)"
                  value={newCircle.name}
                  onChange={(e) => setNewCircle(prev => ({ ...prev, name: e.target.value }))}
                  disabled={creatingCircle}
                  className="w-full px-2.5 py-1.5 rounded text-xs disabled:opacity-50"
                  style={{ background: '#0a0910', border: '1px solid #1e1c26', color: '#E7DED5' }}
                />
                <textarea
                  placeholder="Circle description (10-500 chars)"
                  value={newCircle.description}
                  onChange={(e) => setNewCircle(prev => ({ ...prev, description: e.target.value }))}
                  disabled={creatingCircle}
                  rows={2}
                  className="w-full px-2.5 py-1.5 rounded text-xs resize-none disabled:opacity-50"
                  style={{ background: '#0a0910', border: '1px solid #1e1c26', color: '#E7DED5' }}
                />
                {circleError && (
                  <div className="text-[10px]" style={{ color: '#B44A4A' }}>{circleError}</div>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCreateCircle}
                    disabled={creatingCircle}
                    className="flex-1 px-3 py-1.5 rounded text-xs font-medium transition-all disabled:opacity-50"
                    style={{ background: accent, color: '#E7DED5' }}
                  >
                    {creatingCircle ? 'Creating...' : 'Create'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowCircleCreation(false); setNewCircle({ name: '', description: '' }); setCircleError(''); }}
                    disabled={creatingCircle}
                    className="px-3 py-1.5 rounded text-xs transition-all disabled:opacity-50"
                    style={{ background: '#1e1c26', color: '#928B91' }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* API error */}
          {error && (
            <div className="px-3 py-1.5 rounded text-[11px]" style={{ background: 'rgba(180,74,74,0.1)', color: '#B44A4A' }}>
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !isFormReady()}
            className="w-full py-2.5 rounded font-medium text-xs uppercase tracking-wider transition-all disabled:opacity-40"
            style={{
              background: isFormReady() ? accent : '#1e1c26',
              color: isFormReady() ? '#E7DED5' : '#928B91',
              cursor: isFormReady() ? 'pointer' : 'not-allowed',
            }}
          >
            {loading ? 'Publishing...' : isFormReady() ? 'Publish' : 'Complete to publish'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PostForm;
