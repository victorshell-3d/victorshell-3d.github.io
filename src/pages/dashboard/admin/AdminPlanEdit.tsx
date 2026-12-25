import { observer } from 'mobx-react-lite';
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { adminApi } from '../../../api/services';
import { adminStore } from '../../../store/AdminStore';
import { getErrorMessage } from '../../../utils/errors';
import { ArrowLeft, Save, ShieldCheck } from 'lucide-react';
import { Box, Typography, Button, TextField, Card, CardContent, Checkbox, FormControlLabel, Grid, MenuItem, Divider } from '@mui/material';

export const AdminPlanEdit = observer(() => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id && id !== 'new');

  const { plans, services: availableServices } = adminStore;

  const [name, setName] = useState('');
  const [monthlyPrice, setMonthlyPrice] = useState<number | ''>('');
  const [yearlyPrice, setYearlyPrice] = useState<number | ''>('');
  const [oneTimePrice, setOneTimePrice] = useState<number | ''>('');
  const [trialDays, setTrialDays] = useState<number>(0);
  const [isSaving, setIsSaving] = useState(false);

  // Maps serviceId -> { featureId: numberLimit }
  const [selectedServices, setSelectedServices] = useState<Record<string, Record<string, number | string>>>({});

  useEffect(() => {
    adminStore.fetchPlans();
    adminStore.fetchServices();
    adminStore.fetchGlobalFeatures();
  }, []);

  useEffect(() => {
    if (isEditing && plans.length > 0) {
      const plan = plans.find(p => String(p.id) === String(id));
      if (plan) {
        setName(plan.name);
        setMonthlyPrice(plan.monthlyPrice ?? '');
        setYearlyPrice(plan.yearlyPrice ?? '');
        setOneTimePrice(plan.oneTimePrice ?? '');
        setTrialDays(plan.trialDays);

        const svcs: Record<string, Record<string, number | string>> = {};
        (plan.services || []).forEach(s => {
          svcs[String(s.id)] = s.featureLimits || {};
        });
        setSelectedServices(svcs);
      }
    }
  }, [id, isEditing, plans]);

  const handleToggleService = (serviceId: string | number) => {
    const stringId = String(serviceId);
    const newSet = { ...selectedServices };
    if (stringId in newSet) {
      delete newSet[stringId];
    } else {
      const service = availableServices.find(s => String(s.id) === stringId);
      const defaultLimits: Record<string, number> = {};
      if (service) {
        let featureList: string[] = [];
        if (Array.isArray(service.features)) {
          featureList = service.features;
        } else if (typeof service.features === 'string') {
          try {
            featureList = JSON.parse(service.features);
          } catch {
            featureList = [];
          }
        }
        featureList.forEach(f => {
          defaultLimits[f] = -1;
        });
      }
      newSet[stringId] = defaultLimits;
    }
    setSelectedServices(newSet);
  };

  const handleUpdateFeatureLimit = (serviceId: string | number, featureId: string, limitValue: string) => {
    const stringId = String(serviceId);
    setSelectedServices(prev => {
      const serviceLimits = { ...prev[stringId] };
      if (limitValue === 'unlimited') {
        serviceLimits[featureId] = -1;
      } else if (limitValue === 'disabled') {
        serviceLimits[featureId] = 0;
      } else {
        serviceLimits[featureId] = parseInt(limitValue, 10);
      }
      return { ...prev, [stringId]: serviceLimits };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Please provide a valid plan name.');
      return;
    }

    setIsSaving(true);
    const formattedServices = Object.keys(selectedServices).map(svcId => ({
      id: svcId,
      featureLimits: selectedServices[svcId]
    }));

    const payload = {
      name,
      monthlyPrice: monthlyPrice === '' ? undefined : Number(monthlyPrice),
      yearlyPrice: yearlyPrice === '' ? undefined : Number(yearlyPrice),
      oneTimePrice: oneTimePrice === '' ? undefined : Number(oneTimePrice),
      trialDays: Number(trialDays),
      services: formattedServices,
      isActive: true
    };

    try {
      if (isEditing && id) {
        await adminApi.updatePlan(id, payload);
      } else {
        await adminApi.createPlan(payload);
      }
      await adminStore.fetchPlans(true);
      navigate('/dashboard/admin/plans');
    } catch (err: unknown) {
      console.error(err);
      alert('Failed to save plan: ' + getErrorMessage(err, 'Unknown error', true));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Box sx={{ pb: 6, maxWidth: 1000, mx: 'auto' }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Button
          startIcon={<ArrowLeft />}
          onClick={() => navigate('/dashboard/admin/plans')}
          sx={{ color: 'text.secondary' }}
        >
          Back to Plans
        </Button>
        <Button
          variant="contained"
          color="primary"
          startIcon={<Save />}
          onClick={handleSave}
          disabled={isSaving}
          sx={{ fontWeight: 700, px: 3 }}
        >
          {isSaving ? 'Saving...' : isEditing ? 'Update Plan' : 'Create Plan'}
        </Button>
      </Box>

      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, textTransform: 'uppercase', letterSpacing: 1 }}>
        {isEditing ? `EDIT PLAN: ${name}` : 'CREATE NEW SUBSCRIPTION PLAN'}
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Configure commercial pricing tiers, Razorpay synchronization, and technical VST feature matrices.
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card elevation={0} sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                General Configuration
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <TextField
                  fullWidth
                  label="Plan Name"
                  placeholder="e.g. Enterprise 3D Tier"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                />

                <TextField
                  fullWidth
                  label="Free Trial Period (Days)"
                  type="number"
                  placeholder="0 for no trial"
                  value={trialDays}
                  onChange={e => setTrialDays(Number(e.target.value))}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card elevation={0} sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                Commercial Pricing (USD)
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <TextField
                  fullWidth
                  label="Monthly Recurring Price ($)"
                  type="number"
                  placeholder="99"
                  value={monthlyPrice}
                  onChange={e => setMonthlyPrice(e.target.value === '' ? '' : Number(e.target.value))}
                />

                <TextField
                  fullWidth
                  label="Yearly Recurring Price ($)"
                  type="number"
                  placeholder="990"
                  value={yearlyPrice}
                  onChange={e => setYearlyPrice(e.target.value === '' ? '' : Number(e.target.value))}
                />

                <TextField
                  fullWidth
                  label="One-Time Lifetime Price ($)"
                  type="number"
                  placeholder="2999"
                  value={oneTimePrice}
                  onChange={e => setOneTimePrice(e.target.value === '' ? '' : Number(e.target.value))}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card elevation={0} sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                <ShieldCheck color="var(--status-success-text)" /> VST Matrix & Module Entitlements
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Select modules included in this plan and fine-tune feature quotas.
              </Typography>

              <Grid container spacing={2}>
                {availableServices.map(s => {
                  const stringId = String(s.id);
                  const isChecked = stringId in selectedServices;

                  let featureList: string[] = [];
                  if (Array.isArray(s.features)) {
                    featureList = s.features;
                  } else if (typeof s.features === 'string') {
                    try {
                      featureList = JSON.parse(s.features);
                    } catch {
                      featureList = [];
                    }
                  }

                  return (
                    <Grid item xs={12} key={s.id}>
                      <Box sx={{ p: 2, borderRadius: 2, bgcolor: isChecked ? 'var(--status-success-bg)' : 'var(--bg-subtle)', border: '1px solid', borderColor: isChecked ? 'var(--status-success-border)' : 'divider' }}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={isChecked}
                              onChange={() => handleToggleService(s.id)}
                              color="primary"
                            />
                          }
                          label={
                            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: isChecked ? 'var(--status-success-text)' : 'text.primary' }}>
                              {s.name}
                            </Typography>
                          }
                        />

                        {isChecked && featureList.length > 0 && (
                          <Box sx={{ mt: 2, pl: { xs: 1, sm: 4 } }}>
                            <Divider sx={{ mb: 2 }} />
                            <Grid container spacing={2}>
                              {featureList.map(fid => {
                                const currentLimit = selectedServices[stringId]?.[fid] ?? -1;
                                let selectValue = 'unlimited';
                                if (currentLimit === 0) selectValue = 'disabled';
                                else if (currentLimit > 0) selectValue = String(currentLimit);

                                return (
                                  <Grid item xs={12} sm={6} md={4} key={fid}>
                                    <TextField
                                      select
                                      fullWidth
                                      size="small"
                                      label={`Feature: ${fid}`}
                                      value={selectValue}
                                      onChange={e => handleUpdateFeatureLimit(s.id, fid, e.target.value)}
                                    >
                                      <MenuItem value="unlimited">Unlimited (-1)</MenuItem>
                                      <MenuItem value="disabled">Disabled (0)</MenuItem>
                                      <MenuItem value="10">Limit: 10</MenuItem>
                                      <MenuItem value="100">Limit: 100</MenuItem>
                                      <MenuItem value="1000">Limit: 1000</MenuItem>
                                    </TextField>
                                  </Grid>
                                );
                              })}
                            </Grid>
                          </Box>
                        )}
                      </Box>
                    </Grid>
                  );
                })}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
});
