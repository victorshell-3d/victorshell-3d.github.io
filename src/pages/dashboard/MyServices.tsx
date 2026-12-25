import { observer } from 'mobx-react-lite';
import { useState, useEffect } from 'react';
import { userApi } from '../../api/services';
import { Key, Globe, ExternalLink, Trash2, Copy } from 'lucide-react';
import { userStore } from '../../store/UserStore';
import { useRazorpay } from 'react-razorpay';
import type { RazorpayCheckoutOptions, RazorpaySuccessResponse } from '../../types/razorpay';
import { createRazorpayCheckout } from '../../utils/razorpay';
import { getErrorCode, getErrorMessage } from '../../utils/errors';
import { Box, Typography, Card, CardContent, Divider, Select, MenuItem, TextField, Button, Dialog, DialogTitle, DialogContent, DialogActions, IconButton, List, ListItem, ListItemIcon, ListItemText, Alert, Tooltip } from '@mui/material';

export const MyServices = observer(() => {
  const { services, apiKeys, subscriptions, isLoading, error } = userStore;
  const [newKeyDomain, setNewKeyDomain] = useState<string>('');
  const [selectedSub, setSelectedSub] = useState<number | ''>('');
  
  const [showSeatUpgradeModal, setShowSeatUpgradeModal] = useState(false);
  const [isPurchasingSeat, setIsPurchasingSeat] = useState(false);
  const { Razorpay } = useRazorpay();

  useEffect(() => {
    userStore.fetchMyData();
  }, []);

  const handleGenerateKey = async () => {
    if (!newKeyDomain.trim()) {
      alert('Please enter a primary commercial domain name for the API key.');
      return;
    }
    if (!selectedSub) {
      alert('Please select a module to generate a key for.');
      return;
    }
    try {
      await userApi.generateApiKey([newKeyDomain.trim()], selectedSub as number);
      setNewKeyDomain('');
      userStore.fetchMyData(true);
    } catch (err: unknown) {
      console.error('Failed to generate key', err);
      if (getErrorCode(err) === 'SEAT_LIMIT_REACHED') {
        setShowSeatUpgradeModal(true);
      } else {
        alert(getErrorMessage(err, 'Could not generate API Key. Ensure you have an active subscription.'));
      }
    }
  };

  const handlePurchaseSeat = async () => {
    try {
      setIsPurchasingSeat(true);
      const activeSub = subscriptions.find(s => s.id === selectedSub);
      if (!activeSub) throw new Error("No active subscription selected to upgrade.");
      
      const { data } = await userApi.createExtraSeatOrder(activeSub.id);
      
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
              parent_subscription_id: data.parent_subscription_id,
              razorpay_subscription_id: res.razorpay_subscription_id,
              razorpay_payment_id: res.razorpay_payment_id,
              razorpay_signature: res.razorpay_signature,
            });
            alert('Extra domain seat subscription activated successfully!');
            setShowSeatUpgradeModal(false);
            userStore.fetchMyData(true);
          } catch (err: unknown) {
            alert(getErrorMessage(err, 'Payment verification failed'));
          }
        },
        theme: { color: "#ec4899" },
      };

      const rzp = createRazorpayCheckout(Razorpay, options);
      rzp.open();
    } catch (err: unknown) {
      console.error(err);
      alert(getErrorMessage(err, "Failed to initiate subscription seat upgrade."));
    } finally {
      setIsPurchasingSeat(false);
    }
  };

  const handleRemoveSeat = async (subscriptionId: number) => {
    if (!window.confirm('Are you sure you want to remove an extra seat? This will permanently downgrade your recurring subscription. Note: You must first delete an active API key to clear the seat before removing it.')) return;
    try {
      const res = await userApi.removeExtraSeat(subscriptionId);
      if (res.data.success) {
        alert("Seat Removed Successfully! Your Razorpay subscription has been automatically downgraded and the overpaid pro-rated amount will be credited to your next billing cycle.");
        userStore.fetchMyData(true);
      }
    } catch (err: unknown) {
      console.error('Failed to remove seat', err);
      alert(getErrorMessage(err, 'Failed to downgrade subscription seats.'));
    }
  };
  const handleDeleteKey = async (keyId: string | number) => {
    if (!window.confirm('Are you sure you want to revoke this API key? This action cannot be undone and will permanently break any live applications currently using it.')) return;
    try {
      await userApi.deleteApiKey(keyId);
      userStore.fetchMyData(true);
    } catch (err: unknown) {
      console.error('Failed to delete API key', err);
      alert(getErrorMessage(err, 'Failed to delete API key.'));
    }
  };

  return (
    <Box sx={{ pb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, textTransform: 'uppercase', letterSpacing: 1 }}>
          API KEYS
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your external SDK licenses and generate access keys for your commercial deployments.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 4 }}>
          {error}
        </Alert>
      )}

      {!isLoading && services.length === 0 && !error && (
        <Card elevation={0} sx={{ textAlign: 'center', p: 6 }}>
          <Typography variant="h5" sx={{ mb: 2, fontWeight: 700 }}>
            No Active Licenses
          </Typography>
          <Typography color="text.secondary">
            You don't have any module licenses active. Please initialize an uplink to unlock features.
          </Typography>
        </Card>
      )}

      {services.length > 0 && (
        <Card elevation={0} sx={{ p: { xs: 2, md: 4 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <ExternalLink size={24} style={{ marginRight: '12px', color: 'var(--accent-pink)' }} />
            <Typography variant="h5" sx={{ fontWeight: 700 }}>Global Access Modules</Typography>
          </Box>
          
          <Box sx={{ mb: 4 }}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2, fontWeight: 600, textTransform: 'uppercase' }}>
              Licensed Neural Modules:
            </Typography>
            <List disablePadding>
              {services.map(s => (
                <ListItem key={s.id} disablePadding sx={{ py: 0.5 }}>
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main' }} />
                  </ListItemIcon>
                  <ListItemText primary={s.name} primaryTypographyProps={{ fontWeight: 500 }} />
                </ListItem>
              ))}
            </List>
          </Box>

          <Divider sx={{ my: 4 }} />

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 3, mb: 4 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Your API Keys</Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', width: { xs: '100%', md: 'auto' } }}>
              <Select 
                value={selectedSub} 
                onChange={e => setSelectedSub(Number(e.target.value) || '')}
                displayEmpty
                size="small"
                sx={{ minWidth: { xs: '100%', sm: 200 } }}
              >
                <MenuItem value="" disabled>Select Module to License</MenuItem>
                {subscriptions.filter(s => s.status === 'active' || s.status === 'trialing').map(s => (
                  <MenuItem key={s.id} value={s.id}>{s.plan.name} {s.status === 'trialing' ? '(Trial)' : ''}</MenuItem>
                ))}
              </Select>
              <TextField
                size="small"
                placeholder="Enter primary domain (e.g. myshop.com)"
                value={newKeyDomain}
                onChange={e => setNewKeyDomain(e.target.value)}
                sx={{ minWidth: { xs: '100%', sm: 250 } }}
              />
              <Button 
                variant="outlined" 
                color="primary" 
                onClick={handleGenerateKey}
                startIcon={<Key size={18} />}
                sx={{ borderWidth: 2, '&:hover': { borderWidth: 2 } }}
              >
                Generate New Key
              </Button>
              {selectedSub && (subscriptions.find(s => s.id === selectedSub)?.seats || 1) > 1 && (
                <Button
                  variant="outlined"
                  color="error"
                  onClick={() => handleRemoveSeat(selectedSub as number)}
                  sx={{ borderWidth: 2, '&:hover': { borderWidth: 2 } }}
                >
                  Downgrade Seat
                </Button>
              )}
            </Box>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {(() => {
              const domainGroups: Record<string, typeof apiKeys> = {};
              apiKeys.forEach(k => {
                const primaryDomain = (k.allowed_domains && k.allowed_domains.filter(d => d !== 'localhost' && d !== '127.0.0.1')[0]) || 'localhost';
                if (!domainGroups[primaryDomain]) domainGroups[primaryDomain] = [];
                domainGroups[primaryDomain].push(k);
              });

              const groups = Object.entries(domainGroups);
              if (groups.length === 0) {
                return <Typography color="text.secondary">No API keys generated yet.</Typography>;
              }

              return groups.map(([domain, keys]) => (
                <Card key={domain} elevation={0} sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
                  <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 3, pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Globe size={20} color="var(--accent-1)" />
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>{domain}</Typography>
                      </Box>
                      <Button 
                        variant="outlined" 
                        color="secondary" 
                        size="small"
                        onClick={() => {
                          const configStr = `window.trikomi_config = {\n` +
                            `    apiKey: '${keys[0]?.public_id}', // Auto-syncs latest license on boot\n` +
                            `    fallbackJwt: '${keys[0]?.key}' // Hard offline fallback string\n` +
                            `};`;
                          navigator.clipboard.writeText(configStr);
                          alert('JS Configuration snippet copied to clipboard!');
                        }}
                        startIcon={<Copy size={16} />}
                        sx={{ borderColor: 'divider' }}
                      >
                        Copy JS Config
                      </Button>
                    </Box>
                    
                    <Box>
                      <Typography variant="overline" color="text.secondary" sx={{ display: 'block', mb: 1, fontWeight: 600 }}>
                        Active Modules & Sync Keys
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                        {keys.map(k => {
                          const sub = subscriptions.find(s => s.id === k.subscription_id);
                          const moduleName = sub ? sub.plan.name : `Module ID: ${k.subscription_id}`;
                          return (
                            <Box key={k.id} sx={{ bgcolor: 'var(--bg-subtle)', p: 2, borderRadius: 2, border: '1px solid var(--border-subtle)' }}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                                <Typography sx={{ color: 'var(--accent-2)', fontWeight: 600 }}>{moduleName}</Typography>
                                <Tooltip title="Revoke this Module">
                                  <IconButton size="small" color="error" onClick={() => handleDeleteKey(k.id)}>
                                    <Trash2 size={16} />
                                  </IconButton>
                                </Tooltip>
                              </Box>
                              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                                <Box sx={{ flex: 1, minWidth: { xs: '100%', sm: 200 } }}>
                                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>Auto-Sync API Key:</Typography>
                                  <Box sx={{ display: 'flex', alignItems: 'center', bgcolor: 'var(--surface-code)', p: 1, pl: 1.5, borderRadius: 1, mt: 0.5, border: '1px solid var(--border-subtle)', minWidth: 0 }}>
                                    <Typography variant="body2" sx={{ fontFamily: 'var(--font-mono)', flex: 1, color: 'var(--status-success-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{k.public_id || 'Generating...'}</Typography>
                                    <Tooltip title="Copy API Key">
                                      <IconButton size="small" onClick={() => { navigator.clipboard.writeText(k.public_id); alert('Sync Key Copied!'); }}><Copy size={14} /></IconButton>
                                    </Tooltip>
                                  </Box>
                                </Box>
                                <Box sx={{ flex: 1, minWidth: { xs: '100%', sm: 200 } }}>
                                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>Offline Fallback JWT:</Typography>
                                  <Box sx={{ display: 'flex', alignItems: 'center', bgcolor: 'var(--surface-code)', p: 1, pl: 1.5, borderRadius: 1, mt: 0.5, border: '1px solid var(--border-subtle)', minWidth: 0 }}>
                                    <Typography variant="body2" sx={{ fontFamily: 'var(--font-mono)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'text.secondary' }}>{k.key}</Typography>
                                    <Tooltip title="Copy Fallback JWT">
                                      <IconButton size="small" onClick={() => { navigator.clipboard.writeText(k.key); alert('Fallback JWT Copied!'); }}><Copy size={14} /></IconButton>
                                    </Tooltip>
                                  </Box>
                                </Box>
                              </Box>
                            </Box>
                          );
                        })}
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              ));
            })()}
          </Box>
        </Card>
      )}

      <Dialog 
        open={showSeatUpgradeModal} 
        onClose={() => setShowSeatUpgradeModal(false)}
        PaperProps={{
          sx: { borderColor: 'var(--accent-pink)' }
        }}
      >
        <DialogTitle sx={{ color: 'var(--accent-pink)', display: 'flex', alignItems: 'center', gap: 1.5, fontFamily: 'var(--font-display)', fontWeight: 700 }}>
          <Key size={24} /> SEAT LIMIT REACHED
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ color: 'text.secondary', mb: 3 }}>
            Your neural workspace has reached the maximum number of API Keys allowed by your current subscription tier.
          </Typography>
          <Box sx={{ bgcolor: 'var(--accent-bg-subtle)', border: '1px solid var(--border-subtle)', p: 3, borderRadius: 2, position: 'relative', overflow: 'hidden' }}>
            <Box sx={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: 4, bgcolor: 'var(--accent-pink)' }} />
            <Typography variant="subtitle1" sx={{ color: 'text.primary', fontWeight: 600, mb: 1 }}>
              Require Additional Licensing?
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
              You can seamlessly extend your license by purchasing an additional <Typography component="span" sx={{ color: 'var(--accent-pink)', fontWeight: 'bold' }}>API Key Seat</Typography>.
              Extra seats are priced at 50% of your plan's rate. For monthly and yearly subscriptions, the cost is <Typography component="span" sx={{ color: 'var(--accent-pink)', fontWeight: 'bold' }}>fairly prorated</Typography> based on the exact days remaining in your current billing cycle.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setShowSeatUpgradeModal(false)} color="inherit">
            CANCEL
          </Button>
          <Button 
            onClick={handlePurchaseSeat} 
            disabled={isPurchasingSeat}
            variant="contained"
            sx={{ 
              background: 'var(--btn-primary-bg)',
              color: 'var(--btn-primary-text)',
              boxShadow: 'var(--btn-primary-shadow)',
              '&:hover': { boxShadow: 'var(--btn-primary-shadow-hover)' }
            }}
          >
            {isPurchasingSeat ? 'INITIALIZING UPLINK...' : 'PURCHASE EXTRA SEAT'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
});
