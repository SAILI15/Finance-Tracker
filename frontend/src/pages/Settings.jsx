import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { userApi } from '../api/endpoints';

export default function Settings() {
  const { user, refresh } = useAuth();
  const [profile, setProfile] = useState({ name: '', phone: '', creditScore: '' });
  const [profileMsg, setProfileMsg] = useState('');
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwMsg, setPwMsg] = useState('');

  useEffect(() => {
    if (user) setProfile({ name: user.name || '', phone: user.phone || '', creditScore: user.creditScore ?? '' });
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    try {
      await userApi.updateProfile(profile);
      await refresh();
      setProfileMsg('Profile updated successfully.');
    } catch (err) {
      setProfileMsg(err.response?.data?.message || 'Update failed');
    }
  };

  const handlePwSubmit = async (e) => {
    e.preventDefault();
    setPwMsg('');
    try {
      await userApi.changePassword(pwForm);
      setPwMsg('Password updated successfully.');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwMsg(err.response?.data?.message || 'Update failed');
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>Settings</h1>
      </div>

      <div className="settings-section">
        <h3>Profile Settings</h3>
        <form className="settings-form" onSubmit={handleProfileSubmit}>
          {profileMsg && <p className="form-success">{profileMsg}</p>}
          <div className="form-group">
            <label>Name</label>
            <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} placeholder="Your name" />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input value={user?.email || ''} disabled />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} placeholder="+91 98765 43210" />
          </div>
          <div className="form-group">
            <label>Credit Score (used only for the Finance Health estimate)</label>
            <input type="number" min="300" max="900" value={profile.creditScore} onChange={(e) => setProfile({ ...profile, creditScore: e.target.value })} placeholder="e.g. 750" />
          </div>
          <button type="submit" className="btn btn-primary">Save Changes</button>
        </form>
      </div>

      <div className="settings-section">
        <h3>Change Password</h3>
        <form className="settings-form" onSubmit={handlePwSubmit}>
          {pwMsg && <p className="form-success">{pwMsg}</p>}
          <div className="form-group">
            <label>Current Password</label>
            <input type="password" required value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
          </div>
          <div className="form-group">
            <label>New Password</label>
            <input type="password" required minLength={8} value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary">Update Password</button>
        </form>
      </div>
    </>
  );
}
