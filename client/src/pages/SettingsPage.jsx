import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import api from '../services/api';
import { PageHeader, Card, Button, Input, Select, ErrorBanner } from '../components/common/UI';

export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const { theme, setTheme } = useTheme();

  const [name, setName] = useState(user?.name || '');
  const [aiDetailLevel, setAiDetailLevel] = useState(user?.preferences?.aiDetailLevel || 'detailed');
  const [emailNotifications, setEmailNotifications] = useState(user?.preferences?.emailNotifications ?? true);
  const [criticalAlerts, setCriticalAlerts] = useState(user?.preferences?.criticalAlerts ?? true);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  const profileMutation = useMutation({
    mutationFn: (payload) => api.patch('/users/profile', payload),
    onSuccess: (res) => {
      setUser(res.data.data.user);
      setProfileErr('');
      setProfileMsg('Profile and preferences saved.');
    },
    onError: (err) => {
      setProfileMsg('');
      setProfileErr(err.message);
    },
  });

  const passwordMutation = useMutation({
    mutationFn: (payload) => api.patch('/users/password', payload),
    onSuccess: (res) => {
      setPwErr('');
      setPwMsg(res.data.data.message);
      setPasswords({ currentPassword: '', newPassword: '' });
    },
    onError: (err) => {
      setPwMsg('');
      setPwErr(err.message);
    },
  });

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader title="Settings" subtitle="Manage your profile, theme, AI preferences, and account security." />

      <Card className="space-y-4">
        <h2 className="text-base font-bold">Profile & Workspace Preferences</h2>
        <ErrorBanner message={profileErr} />
        {profileMsg && (
          <div className="p-2.5 rounded bg-[#22C55E]/15 border border-[#22C55E]/35 text-xs text-[#22C55E]">
            {profileMsg}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            profileMutation.mutate({
              name,
              preferences: { theme, aiDetailLevel, emailNotifications, criticalAlerts },
            });
          }}
          className="space-y-4"
        >
          <Input label="Display Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Email Address" value={user?.email || ''} disabled />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="Interface Theme" value={theme} onChange={(e) => setTheme(e.target.value)}>
              <option value="light">Aurora Purple (Default)</option>
              <option value="dark">Deep Indigo Dark</option>
            </Select>
            <Select label="AI Explanation Depth" value={aiDetailLevel} onChange={(e) => setAiDetailLevel(e.target.value)}>
              <option value="detailed">Detailed (Root Cause + Prevention)</option>
              <option value="concise">Concise (Direct Fix)</option>
            </Select>
          </div>

          <div className="space-y-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
              />
              <span>Enable email defect summaries</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={criticalAlerts}
                onChange={(e) => setCriticalAlerts(e.target.checked)}
              />
              <span>Alert immediately on Critical severity defects</span>
            </label>
          </div>

          <Button type="submit" disabled={profileMutation.isPending}>
            {profileMutation.isPending ? 'Saving...' : 'Save Preferences'}
          </Button>
        </form>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-base font-bold">Account Security — Change Password</h2>
        <ErrorBanner message={pwErr} />
        {pwMsg && (
          <div className="p-2.5 rounded bg-[#22C55E]/15 border border-[#22C55E]/35 text-xs text-[#22C55E]">
            {pwMsg}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            passwordMutation.mutate(passwords);
          }}
          className="space-y-4"
        >
          <Input
            label="Current Password"
            type="password"
            required
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
          />
          <Input
            label="New Password"
            type="password"
            required
            minLength={8}
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
          />
          <Button type="submit" variant="secondary" disabled={passwordMutation.isPending}>
            {passwordMutation.isPending ? 'Updating...' : 'Update Password'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
