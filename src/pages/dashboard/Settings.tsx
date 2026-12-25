import { observer } from 'mobx-react-lite';
import { authStore } from '../../store/auth/AuthStore';
import { Save, AlertTriangle, Lock, User, Trash2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Card, CardContent, TextField, Button, Divider,
  Alert, Dialog, DialogTitle, DialogContent, DialogActions, CircularProgress
} from '@mui/material';
import { userApi } from '../../api/services';
import { getErrorMessage } from '../../utils/errors';

export const Settings = observer(() => {
  const navigate = useNavigate();

  // ── Profile ────────────────────────────────────────────────────────────
  const [name, setName] = useState(authStore.user?.name || '');
  const [email, setEmail] = useState(authStore.user?.email || '');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // ── Password ───────────────────────────────────────────────────────────
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // ── Delete Account ────────────────────────────────────────────────────
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteMsg, setDeleteMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Seed local form fields when the authenticated user object changes.
  // authStore.user is a MobX observable; this component is wrapped in observer(),
  // so MobX tracks the access reactively — it is not a valid React dep array entry.
  useEffect(() => {
    if (authStore.user) {
      setName(authStore.user.name || '');
      setEmail(authStore.user.email);
    }
  }, []);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMsg(null);
    try {
      const { data } = await userApi.updateProfile({ name, email });
      authStore.setUser({ ...authStore.user!, ...data.user });
      setProfileMsg({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err: unknown) {
      setProfileMsg({ type: 'error', text: getErrorMessage(err, 'Failed to update profile.') });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordMsg({ type: 'error', text: 'New password must be at least 8 characters.' });
      return;
    }
    setPasswordLoading(true);
    setPasswordMsg(null);
    try {
      await userApi.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
        new_password_confirmation: confirmPassword,
      });
      setPasswordMsg({ type: 'success', text: 'Password changed successfully.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      setPasswordMsg({ type: 'error', text: getErrorMessage(err, 'Failed to change password.') });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    setDeleteMsg(null);
    try {
      await userApi.deleteAccount({ password: deletePassword });
      authStore.logout();
      navigate('/');
    } catch (err: unknown) {
      setDeleteMsg({ type: 'error', text: getErrorMessage(err, 'Failed to delete account.') });
      setDeleteLoading(false);
    }
  };

  return (
    <Box sx={{ pb: 4, maxWidth: 720 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5, textTransform: 'uppercase', letterSpacing: 1 }}>
          Settings
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage your account, security, and preferences.
        </Typography>
      </Box>

      {/* ── Profile Section ──────────────────────────────────────────────── */}
      <Card elevation={0} sx={{ mb: 3 }}>
        <CardContent sx={{ p: '24px !important' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
            <User size={18} color="var(--accent-purple)" />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Profile Information</Typography>
          </Box>
          {profileMsg && (
            <Alert severity={profileMsg.type} sx={{ mb: 3 }} onClose={() => setProfileMsg(null)}>
              {profileMsg.text}
            </Alert>
          )}
          <Box component="form" onSubmit={handleProfileSave} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <TextField
              label="Full Name"
              variant="outlined"
              fullWidth
              value={name}
              onChange={(e) => setName(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Email Address"
              type="email"
              variant="outlined"
              fullWidth
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <Box>
              <Button
                type="submit"
                variant="contained"
                disabled={profileLoading}
                startIcon={profileLoading ? <CircularProgress size={16} color="inherit" /> : <Save size={16} />}
                sx={{ px: 4, py: 1.5 }}
              >
                {profileLoading ? 'Saving…' : 'Save Changes'}
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* ── Password Section ─────────────────────────────────────────────── */}
      <Card elevation={0} sx={{ mb: 3 }}>
        <CardContent sx={{ p: '24px !important' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
            <Lock size={18} color="var(--accent-blue)" />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Change Password</Typography>
          </Box>
          {passwordMsg && (
            <Alert severity={passwordMsg.type} sx={{ mb: 3 }} onClose={() => setPasswordMsg(null)}>
              {passwordMsg.text}
            </Alert>
          )}
          <Box component="form" onSubmit={handlePasswordChange} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <TextField
              label="Current Password"
              type="password"
              variant="outlined"
              fullWidth
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              InputLabelProps={{ shrink: true }}
              autoComplete="current-password"
            />
            <TextField
              label="New Password"
              type="password"
              variant="outlined"
              fullWidth
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              InputLabelProps={{ shrink: true }}
              helperText="Minimum 8 characters"
              autoComplete="new-password"
            />
            <TextField
              label="Confirm New Password"
              type="password"
              variant="outlined"
              fullWidth
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              InputLabelProps={{ shrink: true }}
              autoComplete="new-password"
              error={confirmPassword.length > 0 && newPassword !== confirmPassword}
              helperText={confirmPassword.length > 0 && newPassword !== confirmPassword ? 'Passwords do not match' : ''}
            />
            <Box>
              <Button
                type="submit"
                variant="outlined"
                disabled={passwordLoading}
                startIcon={passwordLoading ? <CircularProgress size={16} color="inherit" /> : <Lock size={16} />}
                sx={{ px: 4, py: 1.5, borderWidth: 2, '&:hover': { borderWidth: 2 } }}
              >
                {passwordLoading ? 'Updating…' : 'Update Password'}
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* ── Danger Zone ──────────────────────────────────────────────────── */}
      <Card elevation={0} sx={{ border: '1px solid var(--status-error-border)', bgcolor: 'var(--status-error-bg)' }}>
        <CardContent sx={{ p: '24px !important' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
            <AlertTriangle size={18} color="var(--status-error-text)" />
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'var(--status-error-text)' }}>Danger Zone</Typography>
          </Box>
          <Typography variant="body2" sx={{ mb: 3, color: 'text.secondary' }}>
            Permanently delete your account and all associated data — subscriptions, API keys, and billing records. <strong>This cannot be undone.</strong>
          </Typography>
          <Button
            variant="outlined"
            color="error"
            startIcon={<Trash2 size={16} />}
            onClick={() => setDeleteDialogOpen(true)}
            sx={{ borderWidth: 2, '&:hover': { borderWidth: 2, bgcolor: 'var(--status-error-bg)' } }}
          >
            Delete My Account
          </Button>
        </CardContent>
      </Card>

      {/* ── Delete Confirmation Dialog ────────────────────────────────────── */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => { if (!deleteLoading) { setDeleteDialogOpen(false); setDeletePassword(''); setDeleteMsg(null); } }}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderColor: 'var(--status-error-border)' } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: 'var(--status-error-text)', display: 'flex', alignItems: 'center', gap: 1 }}>
          <AlertTriangle size={20} /> Confirm Account Deletion
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 3 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Enter your password to permanently delete your account. All data will be erased immediately.
          </Typography>
          {deleteMsg && (
            <Alert severity={deleteMsg.type} sx={{ mb: 2 }}>
              {deleteMsg.text}
            </Alert>
          )}
          <TextField
            label="Your Password"
            type="password"
            variant="outlined"
            fullWidth
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            InputLabelProps={{ shrink: true }}
            autoFocus
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button
            onClick={() => { setDeleteDialogOpen(false); setDeletePassword(''); setDeleteMsg(null); }}
            disabled={deleteLoading}
            variant="outlined"
            sx={{ borderWidth: 2, '&:hover': { borderWidth: 2 } }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteAccount}
            disabled={deleteLoading || !deletePassword}
            variant="contained"
            color="error"
            startIcon={deleteLoading ? <CircularProgress size={16} color="inherit" /> : <Trash2 size={16} />}
          >
            {deleteLoading ? 'Deleting…' : 'Delete Account'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
});
