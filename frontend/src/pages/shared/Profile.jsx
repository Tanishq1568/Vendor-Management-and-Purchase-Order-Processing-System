import { useRef, useState } from 'react';
import { changePassword, updateProfile } from '../../services/authService';
import { getInitials, resizeImageToDataUrl } from '../../utils/avatar';

const Profile = ({ currentUser, onUserUpdated }) => {
  const [name, setName] = useState(currentUser?.name || '');
  const [profilePhoto, setProfilePhoto] = useState(
    currentUser?.profilePhoto || null
  );
  const [profileStatus, setProfileStatus] = useState(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const fileInputRef = useRef(null);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState(null);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const savePhotoChange = async (nextPhoto, fallbackPhoto, successMessage) => {
    const activeName = name.trim() || currentUser?.name || '';
    if (!activeName) {
      setProfileStatus({ type: 'error', text: 'Full name is required.' });
      return;
    }

    setIsSavingProfile(true);
    setProfileStatus(null);
    try {
      const data = await updateProfile({
        name: activeName,
        profilePhoto: nextPhoto,
      });
      onUserUpdated?.(data.user);
      setProfilePhoto(data.user.profilePhoto || null);
      setProfileStatus({ type: 'success', text: successMessage });
    } catch (err) {
      setProfilePhoto(fallbackPhoto);
      setProfileStatus({ type: 'error', text: err.message });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePhotoSelect = async ({ target }) => {
    const file = target.files?.[0];
    if (!file) return;

    const previousPhoto = profilePhoto;
    setProfileStatus(null);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setProfilePhoto(dataUrl);
      await savePhotoChange(dataUrl, previousPhoto, 'Profile photo updated.');
    } catch (err) {
      setProfileStatus({ type: 'error', text: err.message });
    } finally {
      target.value = '';
    }
  };

  const handleRemovePhoto = async () => {
    const previousPhoto = profilePhoto;
    setProfilePhoto(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    await savePhotoChange(null, previousPhoto, 'Profile photo removed.');
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setProfileStatus({ type: 'error', text: 'Full name is required.' });
      return;
    }

    setIsSavingProfile(true);
    setProfileStatus(null);
    try {
      const data = await updateProfile({
        name: name.trim(),
        profilePhoto,
      });
      onUserUpdated?.(data.user);
      setProfilePhoto(data.user.profilePhoto || null);
      setProfileStatus({ type: 'success', text: data.message });
    } catch (err) {
      setProfileStatus({ type: 'error', text: err.message });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordChange = ({ target: { name: field, value } }) => {
    setPasswordForm((prev) => ({ ...prev, [field]: value }));
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      setPasswordStatus({
        type: 'error',
        text: 'Please fill in current and new password.',
      });
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordStatus({
        type: 'error',
        text: 'New password must be at least 6 characters.',
      });
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordStatus({
        type: 'error',
        text: 'New passwords do not match.',
      });
      return;
    }

    setIsSavingPassword(true);
    setPasswordStatus(null);
    try {
      const data = await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setPasswordStatus({ type: 'success', text: data.message });
    } catch (err) {
      setPasswordStatus({ type: 'error', text: err.message });
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">My Profile</h1>
          <p className="portal-page-subtitle">
            View your account details and update your photo, profile, or password.
          </p>
        </div>
      </div>

      <section className="portal-card">
        <div className="portal-detail-grid">
          <div>
            <p className="portal-detail-label">Email</p>
            <p className="portal-detail-value">{currentUser?.email}</p>
          </div>
          <div>
            <p className="portal-detail-label">Role</p>
            <p
              className="portal-detail-value"
              style={{ textTransform: 'capitalize' }}
            >
              {currentUser?.role}
            </p>
          </div>
          <div>
            <p className="portal-detail-label">Member Since</p>
            <p className="portal-detail-value">
              {currentUser?.createdAt
                ? new Date(currentUser.createdAt).toLocaleDateString()
                : '-'}
            </p>
          </div>
        </div>

        <h2 className="portal-card-title" style={{ marginBottom: 12 }}>
          Update Profile
        </h2>

        {profileStatus && (
          <div
            className={`auth-message auth-message--${profileStatus.type}`}
            role="alert"
          >
            {profileStatus.text}
          </div>
        )}

        <form onSubmit={handleProfileSubmit} noValidate>
          <div className="portal-form-grid">
            <div className="auth-field portal-form-full">
              <span className="auth-label">Profile Photo</span>
              <div className="portal-photo-row">
                <div className="portal-photo-preview">
                  {profilePhoto ? (
                    <img
                      src={profilePhoto}
                      alt={name || currentUser?.name || 'Profile photo'}
                      className="portal-photo-preview-img"
                    />
                  ) : (
                    getInitials(name || currentUser?.name)
                  )}
                </div>

                <div className="portal-photo-controls">
                  <div className="portal-photo-buttons">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="portal-photo-input"
                      hidden
                      onChange={handlePhotoSelect}
                    />
                    <button
                      type="button"
                      className="portal-btn-outline"
                      disabled={isSavingProfile}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {profilePhoto ? 'Change Photo' : 'Upload Photo'}
                    </button>
                    {profilePhoto && (
                      <button
                        type="button"
                        className="portal-btn-danger"
                        disabled={isSavingProfile}
                        onClick={handleRemovePhoto}
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>
                  <p className="portal-photo-hint">
                    PNG, JPG, or WebP up to 5 MB.
                  </p>
                </div>
              </div>
            </div>

            <div className="auth-field portal-form-full">
              <label className="auth-label" htmlFor="profile-name">
                Full Name
              </label>
              <input
                id="profile-name"
                className="auth-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="portal-actions">
            <button
              type="submit"
              className="portal-btn-primary"
              disabled={isSavingProfile}
            >
              {isSavingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </section>

      <section className="portal-card">
        <div className="portal-card-header">
          <div>
            <h2 className="portal-card-title">Change Password</h2>
            <p className="portal-card-subtitle">
              Keep your account secure with a strong password.
            </p>
          </div>
          <button
            type="button"
            className="portal-btn-outline"
            onClick={() => setShowPasswords((prev) => !prev)}
          >
            {showPasswords ? 'Hide Passwords' : 'Show Passwords'}
          </button>
        </div>

        {passwordStatus && (
          <div
            className={`auth-message auth-message--${passwordStatus.type}`}
            role="alert"
          >
            {passwordStatus.text}
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} noValidate>
          <div className="portal-form-grid">
            <div className="auth-field portal-form-full">
              <label className="auth-label" htmlFor="current-password">
                Current Password
              </label>
              <input
                id="current-password"
                name="currentPassword"
                className="auth-input"
                type={showPasswords ? 'text' : 'password'}
                value={passwordForm.currentPassword}
                onChange={handlePasswordChange}
                autoComplete="current-password"
                required
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="new-password">
                New Password
              </label>
              <input
                id="new-password"
                name="newPassword"
                className="auth-input"
                type={showPasswords ? 'text' : 'password'}
                placeholder="At least 6 characters"
                value={passwordForm.newPassword}
                onChange={handlePasswordChange}
                autoComplete="new-password"
                required
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="confirm-new-password">
                Confirm New Password
              </label>
              <input
                id="confirm-new-password"
                name="confirmPassword"
                className="auth-input"
                type={showPasswords ? 'text' : 'password'}
                placeholder="Re-enter new password"
                value={passwordForm.confirmPassword}
                onChange={handlePasswordChange}
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          <div className="portal-actions">
            <button
              type="submit"
              className="portal-btn-primary"
              disabled={isSavingPassword}
            >
              {isSavingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </section>
    </>
  );
};

export default Profile;
