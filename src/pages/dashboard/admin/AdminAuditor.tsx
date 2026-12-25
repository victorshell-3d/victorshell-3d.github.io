import { observer } from 'mobx-react-lite';
import { useEffect, useMemo } from 'react';
import { adminStore } from '../../../store/AdminStore';
import { FeatureID, FEATURE_METADATA } from '../../../constants/features';
import { Box, Typography, Card, CardContent, Grid, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, Divider } from '@mui/material';
import { Download, Analytics, Category, VpnKey } from '@mui/icons-material';

export const AdminAuditor = observer(() => {
  useEffect(() => {
    adminStore.fetchServices();
    adminStore.fetchPlans();
  }, []);

  // Group features by category
  const categorizedFeatures = useMemo(() => {
    const groups: Record<string, { id: string; name: string; status: string }[]> = {};
    Object.entries(FEATURE_METADATA).forEach(([id, meta]) => {
      if (!groups[meta.category]) groups[meta.category] = [];
      groups[meta.category].push({ id, name: meta.name, status: meta.status });
    });
    return groups;
  }, []);

  // Map features to the plans that expose them.
  // adminStore.plans is a MobX observable; the component is wrapped in observer(),
  // so MobX tracks this access reactively without needing it in the React dep array.
  const featureExposure = useMemo(() => {
    const exposure: Record<string, string[]> = {};
    Object.keys(FEATURE_METADATA).forEach(fid => {
      exposure[fid] = [];
      adminStore.plans.forEach(plan => {
        const hasFeature = plan.services.some(s => s.features && s.features.includes(fid));
        if (hasFeature) {
          exposure[fid].push(plan.name);
        }
      });
    });
    return exposure;
  }, []);

  const handleExportServices = () => {
    const blob = new Blob([JSON.stringify(adminStore.services, null, 4)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'v3d_services_export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPlans = () => {
    const exportData = adminStore.plans.map(p => ({
      ...p,
      services: p.services.map(s => ({
        id: s.id,
        name: s.name,
        featureLimits: s.featureLimits
      }))
    }));
    const blob = new Blob([JSON.stringify(exportData, null, 4)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'v3d_plans_export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Box sx={{ pb: 4, maxWidth: 1200 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, textTransform: 'uppercase', letterSpacing: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Analytics fontSize="large" color="primary" /> Neural Auditor
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Global Technical Lifecycle & Commercial Exposure Matrix
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
          <Button variant="outlined" startIcon={<Download />} onClick={handleExportServices} sx={{ borderColor: 'divider' }}>
            Export Services DB
          </Button>
          <Button variant="outlined" startIcon={<Download />} onClick={handleExportPlans} sx={{ borderColor: 'divider' }}>
            Export Plans DB
          </Button>
        </Box>
      </Box>

      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
        <Category /> Technical Lifecycle Matrix
      </Typography>
      <Grid container spacing={3} sx={{ mb: 6 }}>
        {Object.entries(categorizedFeatures).map(([category, features]) => (
          <Grid item xs={12} md={6} lg={4} key={category}>
            <Card sx={{ height: '100%', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2, color: 'primary.main', borderBottom: '1px solid', borderColor: 'divider', pb: 1 }}>
                  {category}
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {features.map(f => (
                    <Box key={f.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" sx={{ color: 'text.primary', fontSize: '0.8rem' }}>
                        {f.name}
                      </Typography>
                      <Chip 
                        label={f.status} 
                        size="small" 
                        sx={{ 
                          fontSize: '0.65rem', 
                          height: '20px', 
                          fontWeight: 700,
                          bgcolor: f.status === 'ACTIVE' ? 'var(--status-success-bg)' : f.status === 'WIP' ? 'var(--status-warning-bg)' : 'var(--accent-bg-subtle)',
                          color: f.status === 'ACTIVE' ? 'var(--status-success-text)' : f.status === 'WIP' ? 'var(--status-warning-text)' : 'var(--accent-1)',
                        }} 
                      />
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Divider sx={{ my: 6 }} />

      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
        <VpnKey /> Commercial Exposure Matrix
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        This table maps every technical feature to the commercial subscription plans that currently grant access to it. Use this to audit premium feature leakage.
      </Typography>

      <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'background.paper', backgroundImage: 'none', border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
        <Table size="small">
          <TableHead sx={{ bgcolor: 'var(--bg-subtle)' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>Feature ID</TableCell>
              <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>Feature Name</TableCell>
              <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>Exposed In Plans</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {Object.keys(FEATURE_METADATA).map(fid => {
              const meta = FEATURE_METADATA[fid as FeatureID];
              const plans = featureExposure[fid] || [];
              
              return (
                <TableRow key={fid} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  <TableCell sx={{ color: 'var(--accent-2)', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                    {fid}
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.85rem' }}>
                    {meta.name}
                  </TableCell>
                  <TableCell>
                    {plans.length === 0 ? (
                      <Typography variant="caption" sx={{ color: 'text.disabled', fontStyle: 'italic' }}>Unexposed (Internal Only)</Typography>
                    ) : (
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        {plans.map(p => (
                          <Chip key={p} label={p} size="small" variant="outlined" sx={{ fontSize: '0.7rem', height: '22px', borderColor: 'divider' }} />
                        ))}
                      </Box>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
});
