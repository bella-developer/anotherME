import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { selectAuth, setUser, clearUser } from '../features/authSlice';
import PageTransition from '../components/PageTransition';
import LoadingSpinner from '../components/LoadingSpinner';
import Layout from '../components/Layout';
import { getCurrentUser, updateUserProfile } from '../services/userService';
import { logout } from '../services/authService';
import { usePageTitle } from '../hooks/usePageTitle';

/**
 * Profile Page - Artistic Redesign
 * Clean, elegant display of user identity
 * Username-based identity (no alias/anonymous concept)
 */
function Profile() {
  usePageTitle('Profile');
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector(selectAuth);
  const { vaultBookmarks } = useSelector((state) => state.sanctuary || {});
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const [profileData, setProfileData] = useState({
    username: '',
    fullName: '',
    age: '',
    gender: ''
  });
  
  const [formData, setFormData] = useState({
    fullName: '',
    age: '',
    gender: ''
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    loadUserData();
  }, [isAuthenticated, navigate]);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const userData = await getCurrentUser();
      const user = userData.user || userData;
      
      const data = {
        username: user.username || '',
        fullName: user.fullName || '',
        age: user.age || '',
        gender: user.gender || ''
      };
      setProfileData(data);
      setFormData({ fullName: data.fullName, age: data.age, gender: data.gender });
    } catch (err) {
      setError(err.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError(null);
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    try {
      setSaving(true);
      setError(null);
      
      const updateData = {
        ...(formData.fullName !== undefined && formData.fullName !== '' && { fullName: formData.fullName }),
        ...(formData.age !== undefined && formData.age !== '' && { age: parseInt(formData.age, 10) }),
        ...(formData.gender !== undefined && formData.gender !== '' && { gender: formData.gender })
      };

      // Handle empty fullName separately (set to null to clear it)
      if (formData.fullName === '') {
        updateData.fullName = null;
      }

      const updatedUser = await updateUserProfile(updateData);
      const user = updatedUser.user || updatedUser;
      
      const data = {
        username: user.username || '',
        fullName: user.fullName || '',
        age: user.age || '',
        gender: user.gender || ''
      };
      setProfileData(data);
      setFormData({ fullName: data.fullName, age: data.age, gender: data.gender });
      dispatch(setUser({ user }));
      
      setSuccess(true);
      setIsEditing(false);
      
      // Reload user data to ensure display is in sync
      await loadUserData();
      
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    try {
      setLoggingOut(true);
      await logout();
      dispatch(clearUser());
      navigate('/login');
    } catch (err) {
      dispatch(clearUser());
      navigate('/login');
    }
  };

  if (loading) {
    return (
      <PageTransition>
        <Layout leftSidebar={null} rightSidebar={null}>
          <div className="min-h-screen flex items-center justify-center">
            <LoadingSpinner />
          </div>
        </Layout>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <Layout leftSidebar={null} rightSidebar={null}>
        <div className="min-h-screen pt-2 pb-12 px-4 relative z-10">
          <div className="max-w-4xl mx-auto">
            
            {/* Header */}
            <div className="mb-10">
              <button
                onClick={() => navigate(-1)}
                className="text-[10px] tracking-[0.2em] hover:text-white transition-colors mb-8 uppercase flex items-center gap-2"
                style={{ color: 'rgba(231, 222, 213, 0.72)' }}
              >
                ← Back
              </button>

              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="w-8 h-px mb-5" style={{ background: 'linear-gradient(to right, rgba(255,255,255,0.35), transparent)' }} />
                  <h1 className="text-3xl font-light tracking-[0.25em] uppercase mb-3" style={{ color: '#F5EFE9' }}>
                    Profile
                  </h1>
                  <p className="text-[11px] tracking-[0.15em] uppercase" style={{ color: 'rgba(231, 222, 213, 0.65)' }}>
                    Your Identity
                  </p>
                </div>
              </div>
            </div>

            {/* Success Message */}
            {success && (
              <div className="mb-6 p-4 transition-all duration-200" style={{
                background: 'rgba(34, 197, 94, 0.1)',
                border: '1px solid rgba(34, 197, 94, 0.3)',
                borderRadius: '3px'
              }}>
                <p className="text-green-400 text-xs tracking-wide">✓ Profile updated successfully</p>
              </div>
            )}

            {/* Main Profile Card */}
            <div className="mb-8 p-8" style={{
              background: 'rgba(14, 14, 20, 0.88)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255,255,255,0.1)',
              borderRadius: '6px'
            }}>
              {/* Username Display */}
              <div className="flex items-center gap-6 mb-8 pb-8" style={{ borderBottom: '1px solid rgba(255,255,255,0.09)' }}>
                <div className="relative flex-shrink-0">
                  {/* Concentric circles */}
                  <div className="absolute inset-0 rounded-full" style={{
                    border: '1px solid rgba(130, 130, 145, 0.35)',
                    transform: 'scale(1.3)'
                  }} />
                  <div className="absolute inset-0 rounded-full" style={{
                    border: '1px solid rgba(130, 130, 145, 0.3)',
                    transform: 'scale(1.15)'
                  }} />
                  {/* Avatar */}
                  <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{
                    background: 'black',
                    boxShadow: '0 0 0 1px rgba(255,255,255,0.14), inset 0 0 20px rgba(0,0,0,0.3)'
                  }}>
                    <span className="text-2xl font-light" style={{ color: '#D97757' }}>
                      {(profileData.fullName || profileData.username).charAt(0).toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-2xl font-light tracking-wide" style={{ color: '#F5EFE9' }}>
                      {profileData.fullName || profileData.username}
                    </h2>
                  </div>
                  <p className="text-[11px] tracking-[0.15em] uppercase" style={{ color: 'rgba(231, 222, 213, 0.68)' }}>
                    @{profileData.username}
                  </p>
                </div>
              </div>

              {/* Demographics */}
              {!isEditing ? (
                <div className="grid grid-cols-3 gap-6 mb-6">
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase mb-2" style={{ color: 'rgba(231, 222, 213, 0.62)' }}>Name</p>
                    <p className="text-lg font-light" style={{ color: '#F5EFE9' }}>
                      {profileData.fullName || <span style={{ color: 'rgba(231, 222, 213, 0.42)' }}>Not specified</span>}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase mb-2" style={{ color: 'rgba(231, 222, 213, 0.62)' }}>Age</p>
                    <p className="text-lg font-light" style={{ color: '#F5EFE9' }}>
                      {profileData.age || <span style={{ color: 'rgba(231, 222, 213, 0.42)' }}>Not specified</span>}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase mb-2" style={{ color: 'rgba(231, 222, 213, 0.62)' }}>Gender</p>
                    <p className="text-lg font-light capitalize" style={{ color: '#F5EFE9' }}>
                      {profileData.gender ? profileData.gender.replace('-', ' ') : <span style={{ color: 'rgba(231, 222, 213, 0.42)' }}>Not specified</span>}
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6 mb-6">
                  <div className="grid grid-cols-3 gap-6">
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] text-[#E7DED5]/70 uppercase mb-2">
                        Name
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        maxLength={50}
                        className="w-full bg-black/50 text-white px-4 py-2 text-sm focus:outline-none transition-all"
                        style={{
                          border: '1px solid rgba(255,255,255,0.16)',
                          borderRadius: '2px'
                        }}
                        placeholder="Optional"
                      />
                      {formData.fullName && (
                        <p className="text-[9px] mt-1 tabular-nums" style={{ color: formData.fullName.length > 40 ? '#D97757' : 'rgba(231,222,213,0.55)' }}>
                          {formData.fullName.length}/50
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] text-[#E7DED5]/70 uppercase mb-2">
                        Age
                      </label>
                      <input
                        type="number"
                        name="age"
                        value={formData.age}
                        onChange={handleChange}
                        className="w-full bg-black/50 text-white px-4 py-2 text-sm focus:outline-none transition-all"
                        style={{
                          border: '1px solid rgba(255,255,255,0.16)',
                          borderRadius: '2px'
                        }}
                        min={18}
                        max={100}
                        placeholder="Optional"
                      />
                      {formData.age && (formData.age < 18 || formData.age > 100) && (
                        <p className="text-[9px] mt-1 text-red-400">Must be 18-100</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] text-[#E7DED5]/70 uppercase mb-2">
                        Gender
                      </label>
                      <select
                        name="gender"
                        value={formData.gender}
                        onChange={handleChange}
                        className="w-full bg-black/50 text-white px-4 py-2 text-sm focus:outline-none transition-all"
                        style={{
                          border: '1px solid rgba(255,255,255,0.16)',
                          borderRadius: '2px'
                        }}
                      >
                        <option value="">Not specified</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                      </select>
                    </div>
                  </div>

                  {error && (
                    <div className="p-3 text-xs" style={{
                      background: 'rgba(239, 68, 68, 0.1)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      borderRadius: '2px',
                      color: 'rgba(239, 68, 68, 0.9)'
                    }}>
                      {error}
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-2 text-[10px] tracking-[0.15em] uppercase font-medium transition-all disabled:opacity-50"
                      style={{
                        background: 'rgba(255,255,255,0.1)',
                        color: 'white',
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '2px'
                      }}
                    >
                      {saving ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setFormData({ fullName: profileData.fullName, age: profileData.age, gender: profileData.gender });
                        setError(null);
                      }}
                      className="px-6 py-2 text-[10px] tracking-[0.15em] uppercase transition-all"
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        color: 'rgba(255,255,255,0.5)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '2px'
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Action Buttons */}
              {!isEditing && (
                <div className="flex gap-3">
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-6 py-2 text-[10px] tracking-[0.15em] uppercase transition-all hover:brightness-110"
                    style={{
                      background: 'rgba(255,255,255,0.09)',
                      color: '#F5EFE9',
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '3px'
                    }}
                  >
                    Edit Profile
                  </button>
                  <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="px-6 py-2 text-[10px] tracking-[0.15em] uppercase transition-all disabled:opacity-50 hover:brightness-110"
                    style={{
                      background: 'rgba(239, 68, 68, 0.14)',
                      color: '#FCA5A5',
                      border: '1px solid rgba(239, 68, 68, 0.42)',
                      borderRadius: '3px'
                    }}
                  >
                    {loggingOut ? 'Logging out...' : 'Logout'}
                  </button>
                </div>
              )}
            </div>

            {/* Saved Feature inside Profile */}
            <div 
              className="mb-8 p-5 transition-all duration-300 font-mono"
              style={{
                background: 'rgba(14, 14, 20, 0.88)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                boxShadow: '0 8px 28px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1)',
                borderRadius: '6px',
              }}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div 
                    className="w-10 h-10 rounded flex items-center justify-center flex-shrink-0"
                    style={{
                      background: 'rgba(255, 255, 255, 0.06)',
                      border: '1px solid rgba(255, 255, 255, 0.14)',
                      color: '#F5EFE9',
                    }}
                  >
                    <Bookmark size={18} strokeWidth={1.8} />
                  </div>
                  <div>
                    <h3 className="text-xs uppercase tracking-[0.18em] font-semibold text-[#F5EFE9]">
                      Saved Posts
                    </h3>
                    <p className="text-[10px] text-[#BEB6BC] tracking-wider mt-0.5">
                      {vaultBookmarks?.length || 0} {(vaultBookmarks?.length === 1) ? 'item' : 'items'} in your personal vault
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/vault')}
                  className="px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] transition-all rounded font-medium flex items-center gap-1.5 border border-white/20 bg-white/[0.08] text-[#F5EFE9] hover:bg-white/[0.14] hover:border-white/35"
                >
                  <span>Open Vault</span>
                  <span className="text-[11px]">→</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    </PageTransition>
  );
}

export default Profile;
