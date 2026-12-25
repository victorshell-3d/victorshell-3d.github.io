import React, { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { userStore } from '../../store/UserStore';
import { userApi } from '../../api/services';
import { useRazorpay } from 'react-razorpay';
import type { RazorpayCheckoutOptions, RazorpaySuccessResponse } from '../../types/razorpay';
import { createRazorpayCheckout } from '../../utils/razorpay';
import { getErrorCode, getErrorMessage } from '../../utils/errors';
import {
  Box, Typography, Button, Card, CardContent, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Select, MenuItem,
  FormControl, InputLabel, Chip, Alert
} from '@mui/material';
import { Add, Delete, Key } from '@mui/icons-material';

export const ApiKeys = observer(() => {
  const [open, setOpen] = useState(false);
  const [selectedSubId, setSelectedSubId] = useState<string>('');
  const [domainsInput, setDomainsInput] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    userStore.fetchMyData();
  }, []);

  const { Razorpay } = useRazorpay();
  const [isBuyingSeat, setIsBuyingSeat] = useState(false);

  const handleBuyExtraSeat = async () => {
    if (!selectedSubId) return;
    try {
      setIsBuyingSeat(true);
      const { data } = await userApi.createExtraSeatOrder(selectedSubId);
      
      const options: RazorpayCheckoutOptions = {
        key: data.key,
        name: "VictorShell Infrastructure",
        description: "Extra Domain Seat Subscription (+50%)",
        subscription_id: data.subscription_id,
        currency: 'USD',
        handler: async (res: RazorpaySuccessResponse) => {
          try {
            await userApi.verifySubscriptionPayment({
              plan_id: data.plan_id,
              cycle: data.cycle,
              razorpay_subscription_id: res.razorpay_subscription_id,
              razorpay_payment_id: res.razorpay_payment_id,
              razorpay_signature: res.razorpay_signature,
            });
            alert('Extra domain seat subscription activated successfully!');
            setError(null);
            setErrorCode(null);
            await userStore.fetchMyData(true);
          } catch (err: unknown) {
            alert(getErrorMessage(err, 'Payment verification failed'));
          }
        },
        theme: { color: "#6366f1" },
      };

      const rzp = createRazorpayCheckout(Razorpay, options);
      rzp.open();
    } catch (err: unknown) {
      alert(getErrorMessage(err, 'Failed to purchase extra seat.'));
    } finally {
      setIsBuyingSeat(false);
    }
  };

  const handleGenerate = async () => {
    setError(null);
    setErrorCode(null);
    if (!selectedSubId) {
      setError('Please select a subscription.');
      return;
    }
    const domains = domainsInput.split(',').map(d => d.trim()).filter(Boolean);
    if (domains.length === 0) {
      setError('Please enter at least one domain.');
      return;
    }

    try {
      setIsGenerating(true);
      await userApi.generateApiKey(domains, parseInt(selectedSubId));
      await userStore.fetchMyData(true); // refresh keys
      setOpen(false);
      setSelectedSubId('');
      setDomainsInput('');
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to generate API Key'));
      setErrorCode(getErrorCode(err));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRevoke = async (id: string | number) => {
    if (!window.confirm('Are you sure you want to revoke this API Key? Any integrations using this key will immediately break.')) {
      return;
    }
    try {
      await userApi.deleteApiKey(id);
      await userStore.fetchMyData(true);
    } catch (err: unknown) {
      alert(getErrorMessage(err, 'Failed to revoke API key.'));
    }
  };

  // Only subscriptions that are active or trialing
  const eligibleSubscriptions = userStore.subscriptions.filter(
    s => s.status === 'active' || s.status === 'trialing'
  );

  return (
    <Box sx={{ pb: 4, maxWidth: 1000 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, textTransform: 'uppercase', letterSpacing: 1 }}>
            API KEYS
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your technical license tokens for external API integration.
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="primary"
          startIcon={<Add />}
          onClick={() => setOpen(true)}
        >
          Generate New Key
        </Button>
      </Box>

      {userStore.isLoading ? (
        <Typography>Loading...</Typography>
      ) : userStore.apiKeys.length === 0 ? (
        <Card elevation={0} sx={{ textAlign: 'center', py: 8, px: 2 }}>
          <Key sx={{ fontSize: 64, color: 'primary.main', mb: 2, opacity: 0.8 }} />
          <Typography variant="h5" sx={{ mb: 1, fontWeight: 600 }}>Welcome to your License Manager</Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}>
            You haven't generated any API keys yet. To get started, select an active subscription module and whitelist the main domain (e.g. <code>brand.com</code>) where the 3D Viewer will be embedded. Subdomains are automatically approved!
          </Typography>
          <Button variant="contained" size="large" onClick={() => setOpen(true)} startIcon={<Add />}>Generate Your First Key</Button>
        </Card>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {userStore.apiKeys.filter(keyData => {
            const sub = userStore.subscriptions.find(s => s.id === keyData.subscription_id);
            return sub && ['active', 'trialing'].includes(sub.status);
          }).map(keyData => {
            const sub = userStore.subscriptions.find(s => s.id === keyData.subscription_id);
            const moduleName = sub ? sub.plan.name : `Module ID: ${keyData.subscription_id}`;

            return (
              <Card key={keyData.id} elevation={0} sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
                <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 2, pb: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: 'var(--accent-2)' }}>
                        {moduleName}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                      <Button
                        variant="outlined"
                        color="secondary"
                        size="small"
                        onClick={() => {
                          const configStr = `window.trikomi_config = {\n` +
                            `    apiKey: '${keyData.public_id}', // Auto-syncs latest license on boot\n` +
                            `    fallbackJwt: '${keyData.key}' // Hard offline fallback string\n` +
                            `};`;
                          navigator.clipboard.writeText(configStr);
                          alert('JS Configuration snippet copied to clipboard!');
                        }}
                        sx={{ borderColor: 'divider', textTransform: 'none', fontSize: '0.8rem' }}
                      >
                        Copy JS Config
                      </Button>
                      <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        startIcon={<Delete />}
                        onClick={() => handleRevoke(keyData.id)}
                        disabled={(sub?.revocation_count || 0) >= 3}
                        title={(sub?.revocation_count || 0) >= 3 ? "Revocation limit reached. Key is permanently disabled." : ""}
                      >
                        Revoke
                      </Button>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap', mb: 2 }}>
                    <Box sx={{ flex: 1, minWidth: { xs: '100%', sm: 220 } }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
                        AUTO-SYNC API KEY (public_id)
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', bgcolor: 'var(--surface-code)', p: 1, px: 1.5, borderRadius: 1.5, border: '1px solid var(--border-subtle)', minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontFamily: 'var(--font-mono)', flex: 1, color: 'var(--status-success-text)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {keyData.public_id || 'Generating...'}
                        </Typography>
                        <Button
                          size="small"
                          sx={{ minWidth: 'auto', p: 0.5, color: 'text.secondary' }}
                          onClick={() => {
                            navigator.clipboard.writeText(keyData.public_id);
                            alert('API Key copied to clipboard!');
                          }}
                        >
                          Copy
                        </Button>
                      </Box>
                    </Box>

                    <Box sx={{ flex: 1, minWidth: { xs: '100%', sm: 220 } }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
                        OFFLINE FALLBACK JWT TOKEN
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', bgcolor: 'var(--surface-code)', p: 1, px: 1.5, borderRadius: 1.5, border: '1px solid var(--border-subtle)', minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontFamily: 'var(--font-mono)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'text.secondary' }}>
                          {keyData.key}
                        </Typography>
                        <Button
                          size="small"
                          sx={{ minWidth: 'auto', p: 0.5, color: 'text.secondary' }}
                          onClick={() => {
                            navigator.clipboard.writeText(keyData.key);
                            alert('Fallback JWT Token copied to clipboard!');
                          }}
                        >
                          Copy
                        </Button>
                      </Box>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      Allowed Domains:
                    </Typography>
                    {(keyData.allowed_domains || []).map((domain: string) => (
                      <Chip key={domain} label={domain} size="small" variant="outlined" sx={{ height: 20, fontSize: '0.7rem' }} />
                    ))}
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Generate API Key</DialogTitle>
        <DialogContent dividers sx={{ borderColor: 'divider' }}>
          {error && (
            <Alert 
              severity="error" 
              sx={{ mb: 3 }}
              action={
                errorCode === 'SEAT_LIMIT_REACHED' ? (
                  <Button 
                    color="primary" 
                    variant="contained"
                    size="small" 
                    onClick={handleBuyExtraSeat}
                    disabled={isBuyingSeat}
                    sx={{ fontWeight: 700, ml: 1 }}
                  >
                    {isBuyingSeat ? 'Upgrading...' : 'Buy Extra Seat (+50%)'}
                  </Button>
                ) : null
              }
            >
              {error}
            </Alert>
          )}
          <FormControl fullWidth sx={{ mb: 3 }}>
            <InputLabel id="sub-label">Select Subscription Module</InputLabel>
            <Select
              labelId="sub-label"
              value={selectedSubId}
              label="Select Subscription Module"
              onChange={(e) => setSelectedSubId(e.target.value as string)}
            >
              {eligibleSubscriptions.length === 0 && (
                <MenuItem disabled value="">
                  No active subscriptions available
                </MenuItem>
              )}
              {eligibleSubscriptions.filter(s => !s.is_extra_seat).map(baseSub => {
                // Find all child sub-plans (extra seats) attached to this base plan
                const childSubIds = eligibleSubscriptions.filter(s => s.is_extra_seat && String(s.parent_subscription_id) === String(baseSub.id)).map(s => String(s.id));
                const allLinkedSubIds = [String(baseSub.id), ...childSubIds];

                // Total seats = 1 (base) + number of active extra seat sub-subscriptions
                const totalSeats = 1 + childSubIds.length;

                // Used seats = total API keys generated under base or any tied child sub-plan
                const usedSeats = userStore.apiKeys.filter(k => allLinkedSubIds.includes(String(k.subscription_id))).length;
                const availableSeats = Math.max(0, totalSeats - usedSeats);

                return (
                  <MenuItem key={baseSub.id} value={baseSub.id}>
                    {baseSub.plan?.name || 'Unknown Plan'} — {availableSeats}/{totalSeats} Seats Available ({baseSub.status})
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Commercial Production Root Domain"
            placeholder="brand.com"
            helperText="1 Seat covers 1 primary brand across all domain extension variants (e.g. brand.com, brand.in, brand.co.uk, brand.io, brand.store) as well as all subdomains (app.brand.com, shop.brand.in) and local dev hosts (localhost, 127.0.0.1)!"
            value={domainsInput}
            onChange={(e) => setDomainsInput(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button onClick={() => setOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleGenerate} variant="contained" disabled={isGenerating}>
            {isGenerating ? 'Generating...' : 'Generate Key'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
});
