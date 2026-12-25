import { observer } from 'mobx-react-lite';
import { useEffect, useState, useCallback } from 'react';
import { userStore, type Invoice } from '../../store/UserStore';
import type { PlanServiceItem } from '../../store/AppStore';
import { CreditCard, CheckCircle, Package } from 'lucide-react';
import { useRazorpay } from 'react-razorpay';
import { userApi, publicApi } from '../../api/services';
import type { RazorpayCheckoutOptions, RazorpayFailureResponse, RazorpaySuccessResponse } from '../../types/razorpay';
import { createRazorpayCheckout } from '../../utils/razorpay';
import { getErrorMessage } from '../../utils/errors';
import { Box, Typography, Card, CardContent, CircularProgress, Alert, Chip, Grid, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Snackbar } from '@mui/material';
import { Download } from 'lucide-react';

interface SubscriptionPlanOption {
  id: number;
  name: string;
  isActive?: boolean;
  monthlyPrice?: number | null;
  oneTimePrice?: number | null;
  trial_days?: number;
  services?: PlanServiceItem[];
}

export const Subscriptions = observer(() => {
  const { subscriptions, invoices, isLoading, error } = userStore;
  const { Razorpay } = useRazorpay();
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | number | null>(null);
  const [availablePlans, setAvailablePlans] = useState<SubscriptionPlanOption[]>([]);
  const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'error' | 'success' | 'info' | 'warning' }>({
    open: false,
    message: '',
    severity: 'error'
  });

  useEffect(() => {
    userStore.fetchMyData();
    publicApi.getPlans().then(res => setAvailablePlans(res.data)).catch(console.error);

    // Auto Checkout Hook
    const checkPendingPayment = async () => {
      const pendingPlanId = localStorage.getItem('selected_plan_id');
      const intent = localStorage.getItem('checkout_intent');
      if (!pendingPlanId) return;
      await initiateCheckout(Number(pendingPlanId), intent || 'monthly');
    };

    checkPendingPayment();
  }, [initiateCheckout]);

  const initiateCheckout = useCallback(async (planId: number, cycleOrIntent: string) => {
    setCheckoutLoading(true);
    try {
      if (cycleOrIntent === 'trial') {
        await userApi.activateTrial(planId);
        localStorage.removeItem('selected_plan_id');
        localStorage.removeItem('checkout_intent');
        alert('1-Month Free Trial activated! Watermarked access granted.');
        userStore.fetchMyData(true);
        return;
      }

      const cycle = cycleOrIntent;
      const { data } = await userApi.createSubscriptionOrder(planId, cycle);
      localStorage.removeItem('selected_plan_id');
      localStorage.removeItem('checkout_intent');
      
      if (data.free) {
        alert('Free plan activated successfully!');
        userStore.fetchMyData(true);
        return;
      }

      const options: RazorpayCheckoutOptions = {
        key: data.key,
        name: "Victor Shell",
        description: "Software License Upgrade",
        ...(data.subscription_id ? { subscription_id: data.subscription_id, currency: 'USD' } : { order_id: data.order_id, amount: data.amount, currency: data.currency }),
        handler: async (res: RazorpaySuccessResponse) => {
          try {
            await userApi.verifySubscriptionPayment({
              plan_id: planId,
              cycle: cycle,
              razorpay_order_id: res.razorpay_order_id,
              razorpay_payment_id: res.razorpay_payment_id,
              razorpay_signature: res.razorpay_signature,
            });
            alert('Upgrade Established! Subscription active.');
            userStore.fetchMyData(true);
          } catch (err: unknown) {
            console.error('Payment verification failed', err);
            alert(getErrorMessage(err, 'Payment verification failed'));
          }
        },
        theme: { color: "#ec4899" },
      };
      const rzp = createRazorpayCheckout(Razorpay, options);
      rzp.on('payment.failed', function (response: RazorpayFailureResponse) {
        alert(`Payment Failed: ${response.error.description}`);
      });
      rzp.open();
    } catch (err: unknown) {
      console.error('Failed to initiate subscription', err);
      localStorage.removeItem('selected_plan_id');
      localStorage.removeItem('checkout_intent');
      alert(getErrorMessage(err, 'Failed to initiate purchase'));
    } finally {
      setCheckoutLoading(false);
    }
  }, [Razorpay]);

  const handleCancel = async (id: string | number) => {
    if (!window.confirm(
      '⚠️ SUBSCRIPTION CANCELLATION NOTICE:\n\n' +
      '• Cancelling stops future auto-renewals on Razorpay.\n' +
      '• THIS DOES NOT ISSUE A REFUND. To get your money back within 7 days, use "Request Refund" instead.\n\n' +
      'Do you wish to proceed with cancelling auto-renewal?'
    )) return;

    setActionLoading(id);
    try {
      await userApi.cancelSubscription(id);
      setToast({ open: true, message: 'Subscription cancelled. Auto-renewal stopped.', severity: 'success' });
      userStore.fetchMyData(true);
    } catch (err: unknown) {
      const errorMsg = getErrorMessage(err, 'Failed to cancel subscription.');
      setToast({ open: true, message: errorMsg, severity: 'error' });
    } finally {
      setActionLoading(null);
    }
  };  const handleCancelSeat = async (id: string | number) => {
    if (!window.confirm(
      '⚠️ EXTRA SEAT CANCELLATION NOTICE:\n\n' +
      '• Cancelling an extra seat stops future auto-renewals for this seat on Razorpay.\n' +
      '• Extra seat licenses are NON-REFUNDABLE. Access for this domain seat will remain active until the end of the current billing cycle.\n\n' +
      'Do you wish to proceed with cancelling auto-renewal for this extra seat?'
    )) return;

    setActionLoading(id);
    try {
      await userApi.cancelSubscription(id);
      setToast({ open: true, message: 'Extra seat subscription cancelled. Auto-renewal stopped.', severity: 'success' });
      userStore.fetchMyData(true);
    } catch (err: unknown) {
      const errorMsg = getErrorMessage(err, 'Failed to cancel extra seat.');
      setToast({ open: true, message: errorMsg, severity: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleRefund = async (id: string | number) => {
    if (!window.confirm(
      '💸 7-DAY MONEY-BACK GUARANTEE REFUND:\n\n' +
      '• Requesting a refund will immediately cancel your subscription and revoke module access.\n' +
      '• Purchases within 7 days are automatically refunded directly to your original payment method via Razorpay.\n\n' +
      'Do you wish to proceed with requesting a refund?'
    )) return;

    setActionLoading(id);
    try {
      const res = await userApi.requestRefund(id);
      setToast({ open: true, message: res.data?.message || 'Refund request processed.', severity: 'success' });
      userStore.fetchMyData(true);
    } catch (err: unknown) {
      const errorMsg = getErrorMessage(err, 'Failed to request refund.');
      setToast({ open: true, message: errorMsg, severity: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDownloadInvoice = async (invoice: Invoice) => {
    try {
      const response = await userApi.downloadInvoice(invoice.id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${invoice.id}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error(e);
      alert('Failed to download invoice');
    }
  };

  return (
    <Box sx={{ pb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, textTransform: 'uppercase', letterSpacing: 1 }}>
          SUBSCRIPTIONS
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your active plans and billing
        </Typography>
      </Box>

      {checkoutLoading && (
        <Alert icon={<CircularProgress size={20} color="inherit" />} severity="info" sx={{ mb: 4, bgcolor: 'var(--status-info-bg)', color: 'var(--status-info-text)', border: '1px solid var(--status-info-border)' }}>
          Initiating checkout session. Please do not close this window...
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 4 }}>
          {error}
        </Alert>
      )}

      {!isLoading && subscriptions.length === 0 && !error && (
        <Card elevation={0} sx={{ textAlign: 'center', p: 6 }}>
          <Typography variant="h5" sx={{ mb: 2, fontWeight: 700 }}>
            No Active Subscriptions
          </Typography>
          <Typography color="text.secondary">
            You don't have any active subscriptions yet.
          </Typography>
        </Card>
      )}

      {subscriptions.length > 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {subscriptions.filter(s => !s.is_extra_seat && !s.parent_subscription_id).map(sub => {
            const childSeats = subscriptions.filter(cs => (cs.is_extra_seat || cs.parent_subscription_id) && String(cs.parent_subscription_id) === String(sub.id));

            return (
              <Card 
                key={sub.id} 
                elevation={0}
                sx={{ 
                  borderLeft: sub.status === 'active' ? '4px solid var(--status-success)' : '4px solid var(--text-subtle)',
                  bgcolor: 'background.paper'
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, pb: 2, borderBottom: '1px solid', borderColor: 'divider', flexWrap: 'wrap', gap: 2 }}>
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1, flexWrap: 'wrap' }}>
                        <CreditCard size={24} color={sub.status === 'active' ? 'var(--status-success-text)' : 'var(--text-subtle)'} />
                        <Typography variant="h6" sx={{ fontWeight: 800 }}>
                          {sub.plan?.name || 'Unknown Plan'}
                        </Typography>
                        <Chip 
                          label="BASE PLAN" 
                          color="primary"
                          size="small"
                          sx={{ fontWeight: 800, textTransform: 'uppercase', borderRadius: 1, fontSize: '0.65rem' }}
                        />
                        <Chip 
                          label={sub.status} 
                          color={sub.status === 'active' ? 'success' : sub.status === 'refund_requested' ? 'warning' : sub.status === 'trialing' ? 'info' : 'default'}
                          size="small"
                          sx={{ fontWeight: 700, textTransform: 'uppercase', borderRadius: 1 }}
                        />
                        <Chip 
                          label={`REVOCATIONS: ${sub.revocation_count || 0}/3`} 
                          color={(sub.revocation_count || 0) >= 3 ? 'error' : 'secondary'}
                          variant="outlined"
                          size="small"
                          sx={{ fontWeight: 700, borderRadius: 1, fontSize: '0.65rem' }}
                        />
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                        {sub.current_period_end 
                          ? (['expired', 'cancelled', 'refunded'].includes(sub.status) 
                             ? `Ended: ${new Date(sub.current_period_end).toLocaleDateString()}`
                             : sub.auto_renew === false
                               ? `Valid until: ${new Date(sub.current_period_end).toLocaleDateString()} (Auto-Renew: Off)`
                               : `Renews: ${new Date(sub.current_period_end).toLocaleDateString()}`)
                          : 'Lifetime Access'}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                      {(sub.status === 'active' || sub.status === 'trialing') && (
                        <Button 
                          onClick={() => handleCancel(sub.id)}
                          disabled={actionLoading === sub.id || sub.auto_renew === false}
                          color={sub.auto_renew === false ? 'inherit' : 'error'}
                          variant="outlined"
                          size="small"
                          sx={{ fontWeight: 700 }}
                        >
                          {sub.auto_renew === false ? 'Auto-Renew Off' : 'Cancel Auto-Renewal'}
                        </Button>
                      )}
                      {sub.status === 'active' && sub.created_at && (Date.now() - new Date(sub.created_at).getTime() <= 7 * 24 * 60 * 60 * 1000) && (
                        <Button 
                          onClick={() => handleRefund(sub.id)}
                          disabled={actionLoading === sub.id}
                          color="warning"
                          variant="outlined"
                          size="small"
                          sx={{ fontWeight: 700 }}
                        >
                          Request 7-Day Refund
                        </Button>
                      )}
                    </Box>
                  </Box>
                  
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, fontWeight: 600 }}>
                      <Package size={18} /> Included Features & Services:
                    </Typography>
                    
                    <Grid container spacing={2}>
                      {sub.plan?.services?.map(s => (
                        <Grid item xs={12} sm={6} md={4} key={s.id}>
                          <Box sx={{ bgcolor: 'var(--surface-code)', p: 1.5, borderRadius: 2, border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <CheckCircle size={18} color="var(--accent-pink)" />
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>{s.name}</Typography>
                          </Box>
                        </Grid>
                      ))}
                      {(!sub.plan?.services || sub.plan.services.length === 0) && (
                        <Grid item xs={12}>
                          <Typography color="text.secondary" variant="body2">No specific features listed.</Typography>
                        </Grid>
                      )}
                    </Grid>
                  </Box>

                  {/* Sub-Plans / Extra Seats Section Nested Inside Base Plan */}
                  {childSeats.length > 0 && (
                    <Box sx={{ mt: 3, pt: 2.5, borderTop: '1px dashed var(--border-subtle)' }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'var(--accent-2)', mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                        Subscribed Extra Domain Seats ({childSeats.length}):
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                        {childSeats.map(cs => (
                          <Box 
                            key={cs.id} 
                            sx={{ 
                              p: 1.5, 
                              px: 2, 
                              bgcolor: 'var(--accent-bg-subtle)', 
                              border: '1px solid var(--border-subtle)', 
                              borderRadius: 2,
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              gap: 1
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Chip label={`Sub-Plan #${cs.id}`} size="small" color="secondary" sx={{ height: 20, fontSize: '0.65rem', fontWeight: 800 }} />
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                Extra Domain Seat (+50%)
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Chip label={cs.status} color={cs.status === 'active' ? 'success' : 'default'} size="small" sx={{ height: 20, fontSize: '0.65rem', textTransform: 'uppercase' }} />
                              <Typography variant="caption" color="text.secondary">
                                {cs.current_period_end 
                                  ? (cs.auto_renew === false 
                                     ? `Valid until: ${new Date(cs.current_period_end).toLocaleDateString()} (Auto-Renew: Off)`
                                     : `Renews: ${new Date(cs.current_period_end).toLocaleDateString()}`)
                                  : 'Active'}
                              </Typography>
                              {cs.status === 'active' && (
                                <Button 
                                  size="small" 
                                  color={cs.auto_renew === false ? 'inherit' : 'error'}
                                  variant="text" 
                                  onClick={() => handleCancelSeat(cs.id)}
                                  disabled={actionLoading === cs.id || cs.auto_renew === false}
                                  sx={{ minWidth: 'auto', p: 0.5, fontSize: '0.75rem', fontWeight: 700 }}
                                >
                                  {cs.auto_renew === false ? 'Auto-Renew Off' : 'Cancel Seat'}
                                </Button>
                              )}
                            </Box>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}

      {availablePlans && availablePlans.length > 0 && (
        <Box sx={{ mt: 6 }}>
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 3, textTransform: 'uppercase', letterSpacing: 1 }}>
            Available Plans
          </Typography>
          <Grid container spacing={3}>
            {availablePlans.filter(p => p.isActive).map(plan => (
              <Grid item xs={12} md={4} key={plan.id}>
                <Card elevation={0} sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
                  <CardContent sx={{ flexGrow: 1, p: 3, display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>{plan.name}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'baseline', mb: 2 }}>
                      <Typography variant="h4" sx={{ fontWeight: 800 }}>${plan.monthlyPrice || plan.oneTimePrice || 0}</Typography>
                      {plan.monthlyPrice && <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>/mo</Typography>}
                    </Box>
                    <Box sx={{ flexGrow: 1, mb: 3 }}>
                      {plan.services?.map((s: PlanServiceItem) => (
                        <Box key={s.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                          <CheckCircle size={16} color="var(--accent-pink)" />
                          <Typography variant="body2">{s.name}</Typography>
                        </Box>
                      ))}
                    </Box>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      {(plan.monthlyPrice ?? 0) > 0 && (
                        <Button 
                          variant="contained" 
                          color="primary"
                          fullWidth 
                          onClick={() => initiateCheckout(plan.id, 'monthly')}
                          disabled={checkoutLoading}
                          sx={{ fontWeight: 700 }}
                        >
                          Subscribe Monthly
                        </Button>
                      )}
                      {(plan.trial_days ?? 0) > 0 && (
                        <Button 
                          variant="outlined" 
                          fullWidth 
                          onClick={() => initiateCheckout(plan.id, 'trial')}
                          disabled={checkoutLoading}
                          sx={{ fontWeight: 700 }}
                        >
                          Start {plan.trial_days}-Day Trial
                        </Button>
                      )}
                      {(plan.oneTimePrice ?? 0) > 0 && (
                        <Button 
                          variant="contained" 
                          color="secondary"
                          fullWidth 
                          onClick={() => initiateCheckout(plan.id, 'onetime')}
                          disabled={checkoutLoading}
                          sx={{ fontWeight: 700 }}
                        >
                          Buy Lifetime
                        </Button>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {invoices && invoices.length > 0 && (
        <Box sx={{ mt: 6 }}>
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 3, textTransform: 'uppercase', letterSpacing: 1 }}>
            Billing History
          </Typography>
          <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
            <Table sx={{ minWidth: 650 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: 'var(--bg-subtle)' }}>
                  <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }}>Date</TableCell>
                  <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }}>Description</TableCell>
                  <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }}>Amount</TableCell>
                  <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }}>Status</TableCell>
                  <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }} align="right">Receipt</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {invoices.map((invoice) => (
                  <TableRow key={invoice.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    <TableCell sx={{ color: 'var(--text-main)' }}>
                      {new Date(invoice.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell sx={{ color: 'var(--text-main)', fontWeight: 500 }}>
                      {invoice.description}
                    </TableCell>
                    <TableCell sx={{ color: 'var(--text-main)' }}>
                      ${(invoice.amount / 100).toFixed(2)} {invoice.currency}
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={invoice.status} 
                        size="small" 
                        color={invoice.status === 'paid' ? 'success' : 'default'}
                        sx={{ fontWeight: 600, textTransform: 'uppercase' }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<Download size={14} />}
                        onClick={() => handleDownloadInvoice(invoice)}
                      >
                        PDF
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      <Snackbar
        open={toast.open}
        autoHideDuration={8000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setToast({ ...toast, open: false })} 
          severity={toast.severity} 
          variant="filled"
          sx={{ width: '100%', fontWeight: 600 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
});
