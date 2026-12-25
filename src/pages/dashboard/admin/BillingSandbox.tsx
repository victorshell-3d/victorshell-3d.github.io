import React, { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { Box, Typography, Card, CardContent, Grid, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip } from '@mui/material';
import { adminApi, userApi } from '../../../api/services';
import { userStore, type Service as UserService, type Subscription } from '../../../store/UserStore';
import type { Plan, Service as AdminService } from '../../../store/AdminStore';
import { getErrorMessage } from '../../../utils/errors';

export const BillingSandbox = observer(() => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPlans();
    userStore.fetchMyData(true);
  }, []);

  const fetchPlans = async () => {
    try {
      const { data } = await adminApi.getPlans();
      setPlans(data.plans || []);
    } catch (err) {
      console.error("Failed to load plans", err);
    }
  };

  const handleSimulatePurchase = async (planId: string | number) => {
    setLoading(true);
    try {
      // Create order
      const { data } = await userApi.createSubscriptionOrder(Number(planId), 'monthly');
      
      // Simulate Razorpay success (bypassing actual Razorpay UI for sandbox testing)
      if (!data.free) {
        await userApi.verifySubscriptionPayment({
          plan_id: planId,
          cycle: 'monthly',
          razorpay_order_id: data.order_id,
          razorpay_payment_id: 'pay_sandbox_' + Math.random().toString(36).substring(2, 9),
          razorpay_signature: 'sandbox_signature',
        });
      }
      
      alert('Simulated purchase successful!');
      userStore.fetchMyData(true);
    } catch (err: unknown) {
      alert(getErrorMessage(err, 'Failed to simulate purchase'));
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateTrial = async (planId: string | number) => {
    setLoading(true);
    try {
      await userApi.activateTrial(Number(planId));
      alert('Simulated trial activation successful!');
      userStore.fetchMyData(true);
    } catch (err: unknown) {
      alert(getErrorMessage(err, 'Failed to simulate trial'));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (subId: number | string) => {
    setLoading(true);
    try {
      await userApi.cancelSubscription(subId);
      alert('Subscription cancelled.');
      userStore.fetchMyData(true);
    } catch (err: unknown) {
      alert(getErrorMessage(err, 'Failed to cancel subscription'));
    } finally {
      setLoading(false);
    }
  };

  const handleRefund = async (subId: number | string) => {
    setLoading(true);
    try {
      await userApi.requestRefund(subId);
      alert('Refund requested.');
      userStore.fetchMyData(true);
    } catch (err: unknown) {
      alert(getErrorMessage(err, 'Failed to request refund'));
    } finally {
      setLoading(false);
    }
  };

  const handleApproveRefund = async (subId: number | string) => {
    setLoading(true);
    try {
      await adminApi.approveRefund(subId);
      alert('Refund approved. Subscription is now refunded and services revoked (unless overlapping).');
      userStore.fetchMyData(true);
    } catch (err: unknown) {
      alert(getErrorMessage(err, 'Failed to approve refund'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Billing & Subscriptions Sandbox</Typography>
      
      <Grid container spacing={4}>
        {/* Available Plans for Simulation */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Simulate Purchases</Typography>
              <Typography variant="body2" sx={{ mb: 3, color: 'text.secondary' }}>
                Bypass the Razorpay checkout modal and directly inject a verified subscription into your account to test overlaps.
              </Typography>
              
              {plans.map(plan => (
                <Box key={plan.id} sx={{ mb: 2, p: 2, bgcolor: 'var(--bg-subtle)', border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{plan.name}</Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
                    Provides: {plan.services?.map((s: AdminService) => s.name).join(', ') || 'None'}
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    <Button 
                      variant="contained" 
                      size="small" 
                      color="primary"
                      onClick={() => handleSimulatePurchase(plan.id)}
                      disabled={loading}
                    >
                      Buy Monthly
                    </Button>
                    <Button 
                      variant="outlined" 
                      size="small" 
                      color="secondary"
                      onClick={() => handleSimulateTrial(plan.id)}
                      disabled={loading}
                    >
                      Start Trial
                    </Button>
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Active Subscriptions & Expiry State */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Active Subscriptions & Overlaps</Typography>
              
              <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                <Table size="small">
                  <TableHead>
                      <TableRow>
                        <TableCell>Plan</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Expiry</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                  </TableHead>
                  <TableBody>
                    {userStore.subscriptions.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={4} align="center" sx={{ color: 'text.secondary' }}>No active subscriptions.</TableCell>
                      </TableRow>
                    )}
                    {userStore.subscriptions.map((sub: Subscription) => (
                      <TableRow key={sub.id}>
                        <TableCell>
                          {sub.plan?.name || 'Unknown Plan'}<br/>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>ID: {sub.id}</Typography>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={sub.status} 
                            size="small" 
                            color={sub.status === 'active' || sub.status === 'trialing' ? 'success' : 'default'} 
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {sub.current_period_end ? new Date(sub.current_period_end).toLocaleDateString() : 'Lifetime'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
                            <Button 
                              variant="outlined" 
                              size="small" 
                              color="error"
                              onClick={() => handleCancel(sub.id)}
                              disabled={loading || sub.status === 'cancelled' || sub.status === 'refunded'}
                            >
                              Cancel
                            </Button>
                            <Button 
                              variant="outlined" 
                              size="small" 
                              color="warning"
                              onClick={() => handleRefund(sub.id)}
                              disabled={loading || sub.status === 'trialing' || sub.status === 'refund_requested' || sub.status === 'refunded'}
                            >
                              Request Refund
                            </Button>
                            <Button 
                              variant="contained" 
                              size="small" 
                              color="error"
                              onClick={() => handleApproveRefund(sub.id)}
                              disabled={loading || sub.status === 'trialing' || sub.status === 'refunded'}
                            >
                              Approve Refund
                            </Button>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <Typography variant="h6" sx={{ mt: 4, mb: 2, fontWeight: 700 }}>Resolved License State</Typography>
              <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
                Based on all overlapping active subscriptions, the following services are currently licensed:
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {userStore.services.length === 0 && (
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>No active licensed services.</Typography>
                )}
                {userStore.services.map((s: UserService) => (
                  <Chip key={s.id} label={s.name} color="primary" variant="outlined" />
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
});
