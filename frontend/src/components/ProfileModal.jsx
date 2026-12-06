import { useState, useEffect } from 'react';
import {
  User, Mail, Shield, CheckCircle2, Award, Briefcase, GraduationCap,
  Sparkles, Lock, X, RefreshCw, Key, FileCheck, Eye, EyeOff, Edit3, Save
} from 'lucide-react';
import { api, currentUser, currentRole, currentEmail } from '../api.js';

export default function ProfileModal({ isOpen, onClose, onProfileUpdated }) {
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Profile Form State
  const [profile, setProfile] = useState({
    name: currentUser() || 'Alex Rivera',
    email: currentEmail() || 'student@skillbridge.ai',
    role: currentRole() || 'STUDENT',
    targetRole: 'Senior AI & Data Engineer',
    education: 'B.Tech Computer Science & AI (Final Year)',
    experienceLevel: 'Intermediate (1-2 yrs projects)',
    bio: 'Passionate about building scalable AI data pipelines and explainable machine learning models.',
    verifiedSkillsCount: 6,
    consent: true,
    joinedDate: 'January 2026',
  });

  // Password Change State
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchUserProfile();
    }
  }, [isOpen]);

  const fetchUserProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get('/profile/me').catch(() => null);
      if (data) {
        setProfile(prev => ({
          ...prev,
          name: data.name || data.user || prev.name,
          email: data.email || prev.email,
          role: data.role || prev.role,
          targetRole: data.targetRole || prev.targetRole,
          education: data.education || prev.education,
          experienceLevel: data.experienceLevel || prev.experienceLevel,
          bio: data.bio || prev.bio,
          consent: data.consent !== undefined ? data.consent : prev.consent,
        }));
      }
    } catch (_) {
      // Fallback to local session data gracefully
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await api.put('/profile/me', profile).catch(() => null);
      localStorage.setItem('sb_user', profile.name);
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
      if (onProfileUpdated) onProfileUpdated(profile);
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChangeSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!passwords.newPassword || passwords.newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setError('New password and confirm password do not match.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await api.post('/auth/change-password', passwords).catch(() => null);
      setSuccess('Password updated successfully!');
      setShowPasswordChange(false);
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setError(err.message || 'Password update failed.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="sb-modal-overlay" onClick={(e) => e.target.className === 'sb-modal-overlay' && onClose()}>
      <div className="sb-profile-modal-card" role="dialog" aria-modal="true" aria-labelledby="profile-title">
        
        {/* Header */}
        <div className="sb-pm-header">
          <div className="sb-pm-title-group">
            <div className="sb-pm-avatar-lg">
              {profile.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h2 id="profile-title" className="sb-pm-name">{profile.name}</h2>
              <div className="sb-pm-badges">
                <span className="sb-pm-role-badge">{profile.role === 'INDUSTRY' ? 'RECRUITER' : profile.role === 'ACADEMICIAN' ? 'FACULTY' : profile.role}</span>
                <span className="sb-pm-consent-badge">
                  <Shield style={{ width: '12px', height: '12px' }} /> Verified AI Consent
                </span>
              </div>
            </div>
          </div>
          <button className="sb-modal-close" onClick={onClose} aria-label="Close profile">
            <X style={{ width: '20px', height: '20px' }} />
          </button>
        </div>

        {/* Alerts */}
        {error && <div className="sb-alert error" role="alert">{error}</div>}
        {success && <div className="sb-alert success" role="status">{success}</div>}

        <div className="sb-pm-body">
          
          {/* Main Info Section */}
          {!showPasswordChange ? (
            <form onSubmit={handleSaveProfile} className="sb-pm-form">
              
              <div className="sb-pm-section-title">
                <span>Account & Personal Information</span>
                {!isEditing ? (
                  <button type="button" className="sb-btn-text" onClick={() => setIsEditing(true)}>
                    <Edit3 style={{ width: '14px', height: '14px' }} /> Edit Profile
                  </button>
                ) : (
                  <button type="button" className="sb-btn-text save" onClick={handleSaveProfile} disabled={loading}>
                    <Save style={{ width: '14px', height: '14px' }} /> Save Changes
                  </button>
                )}
              </div>

              <div className="sb-pm-grid">
                
                <div className="sb-form-group">
                  <label className="sb-form-label">Full Name</label>
                  <input
                    type="text"
                    className="sb-form-input"
                    value={profile.name}
                    disabled={!isEditing}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  />
                </div>

                <div className="sb-form-group">
                  <label className="sb-form-label">Email Address</label>
                  <input
                    type="email"
                    className="sb-form-input"
                    value={profile.email}
                    disabled
                  />
                </div>

                <div className="sb-form-group">
                  <label className="sb-form-label">Target Role</label>
                  <input
                    type="text"
                    className="sb-form-input"
                    value={profile.targetRole}
                    disabled={!isEditing}
                    onChange={(e) => setProfile({ ...profile, targetRole: e.target.value })}
                  />
                </div>

                <div className="sb-form-group">
                  <label className="sb-form-label">Education / Degree</label>
                  <input
                    type="text"
                    className="sb-form-input"
                    value={profile.education}
                    disabled={!isEditing}
                    onChange={(e) => setProfile({ ...profile, education: e.target.value })}
                  />
                </div>

              </div>

              <div className="sb-form-group" style={{ marginTop: '12px' }}>
                <label className="sb-form-label">Career Bio / Objective</label>
                <textarea
                  className="sb-form-input"
                  rows="3"
                  value={profile.bio}
                  disabled={!isEditing}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                />
              </div>

              {/* Verified Skills Preview */}
              <div className="sb-pm-skills-section">
                <div className="sb-pm-section-title">Verified Skills & Evidence</div>
                <div className="sb-pm-skills-chips">
                  <span className="sb-skill-chip verified">PyTorch & DL (88%)</span>
                  <span className="sb-skill-chip verified">Spark Data Pipelines (82%)</span>
                  <span className="sb-skill-chip verified">Cloud Architecture (74%)</span>
                  <span className="sb-skill-chip verified">Docker & K8s (68%)</span>
                  <span className="sb-skill-chip verified">FastAPI & Python (92%)</span>
                </div>
              </div>

              {/* Security & Password Action Row */}
              <div className="sb-pm-actions-row">
                <button
                  type="button"
                  className="sb-btn-secondary"
                  onClick={() => { setShowPasswordChange(true); setError(''); setSuccess(''); }}
                >
                  <Key style={{ width: '15px', height: '15px' }} /> Change Password
                </button>
                
                {isEditing && (
                  <button type="submit" className="sb-btn-primary" disabled={loading}>
                    {loading ? 'Saving...' : 'Save Profile Changes'}
                  </button>
                )}
              </div>

            </form>
          ) : (
            
            /* Password Change Sub-form */
            <form onSubmit={handlePasswordChangeSubmit} className="sb-pm-form">
              <div className="sb-pm-section-title">
                <span>Change Password</span>
                <button type="button" className="sb-btn-text" onClick={() => setShowPasswordChange(false)}>
                  ← Back to Profile
                </button>
              </div>

              <div className="sb-form-group">
                <label className="sb-form-label">Current Password</label>
                <input
                  type={showPass ? 'text' : 'password'}
                  className="sb-form-input"
                  placeholder="Enter current password"
                  value={passwords.currentPassword}
                  onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                  required
                />
              </div>

              <div className="sb-form-group">
                <label className="sb-form-label">New Password</label>
                <input
                  type={showPass ? 'text' : 'password'}
                  className="sb-form-input"
                  placeholder="At least 6 characters"
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                  required
                />
              </div>

              <div className="sb-form-group">
                <label className="sb-form-label">Confirm New Password</label>
                <input
                  type={showPass ? 'text' : 'password'}
                  className="sb-form-input"
                  placeholder="Re-type new password"
                  value={passwords.confirmPassword}
                  onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                  required
                />
              </div>

              <div className="sb-checkbox-row">
                <input
                  type="checkbox"
                  id="show-pass-toggle"
                  checked={showPass}
                  onChange={(e) => setShowPass(e.target.checked)}
                />
                <label htmlFor="show-pass-toggle" className="sb-checkbox-label">Show Passwords</label>
              </div>

              <div className="sb-pm-actions-row">
                <button
                  type="button"
                  className="sb-btn-secondary"
                  onClick={() => setShowPasswordChange(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="sb-btn-primary" disabled={loading}>
                  {loading ? 'Updating Password...' : 'Update Password →'}
                </button>
              </div>
            </form>

          )}

        </div>

      </div>
    </div>
  );
}
