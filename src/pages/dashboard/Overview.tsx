import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';
import { authStore } from '../../store/auth/AuthStore';
import { userStore } from '../../store/UserStore';
import { Activity, Users, CreditCard, DollarSign, Package, Key, Code, FileText, Shield, Zap } from 'lucide-react';
import { Box, Typography, Grid, Card, CardContent, Button, LinearProgress, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';

export const Overview = observer(() => {
  const navigate = useNavigate();
  const isSuperAdmin = authStore.user?.role === 'SUPER_ADMIN';

  useEffect(() => {
    if (!isSuperAdmin) {
      userStore.fetchMyData();
    }
  }, [isSuperAdmin]);

  if (isSuperAdmin) {
    // Super Admin Dashboard (Mock Data for presentation)
    const stats = [
      { title: 'Total Revenue', value: '$45,231.89', change: '+20.1%', icon: DollarSign, color: 'var(--accent-pink)' },
      { title: 'Active Subscriptions', value: '2,350', change: '+180', icon: Users, color: 'var(--accent-purple)' },
      { title: 'Sales', value: '+12,234', change: '+19%', icon: CreditCard, color: 'var(--accent-blue)' },
      { title: 'Active Now', value: '573', change: '+201', icon: Activity, color: 'var(--status-success-text)' },
    ];

    return (
      <Box sx={{ pb: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, textTransform: 'uppercase', letterSpacing: 1 }}>
            System Overview
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Welcome back, {authStore.user?.name}
          </Typography>
        </Box>

        <Grid container spacing={3} sx={{ mb: 4 }}>
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <Grid item xs={12} sm={6} md={3} key={idx}>
                <Card elevation={0}>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 600 }}>
                        {stat.title}
                      </Typography>
                      <Icon size={20} color={stat.color} />
                    </Box>
                    <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                      {stat.value}
                    </Typography>
                    <Typography variant="body2" sx={{ color: stat.change.startsWith('+') ? 'var(--status-success-text)' : 'var(--status-error-text)', fontWeight: 500 }}>
                      {stat.change} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>from last month</span>
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>

        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card elevation={0} sx={{ height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>
                  Revenue Overview
                </Typography>
                <Box sx={{ height: 300, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 1, pt: 4 }}>
                  {[40, 60, 45, 80, 65, 90, 75].map((h, i) => (
                    <Box 
                      key={i} 
                      sx={{ 
                        width: '100%', 
                        height: `${h}%`, 
                        bgcolor: 'primary.main', 
                        borderRadius: '4px 4px 0 0',
                        opacity: 0.8,
                        transition: 'all 0.3s',
                        '&:hover': { opacity: 1, filter: 'drop-shadow(0 0 8px var(--accent-glow))' }
                      }} 
                    />
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card elevation={0} sx={{ height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>
                  Recent Activity
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {[1, 2, 3, 4].map((i) => (
                    <Box key={i} sx={{ display: 'flex', gap: 2 }}>
                      <Box sx={{ mt: 0.5, width: 8, height: 8, borderRadius: '50%', bgcolor: 'secondary.main', flexShrink: 0 }} />
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>
                          New user registered
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {i * 2} hours ago
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    );
  }

  // CUSTOMER DASHBOARD
  const { services, apiKeys, subscriptions, isLoading } = userStore;
  
  // Extract user's primary plan info
  const activeSubs = subscriptions.filter(s => s.status === 'active' || s.status === 'trialing');
  const primarySub = activeSubs.length > 0 ? activeSubs[0] : null;
  const primaryPlanName = primarySub?.plan?.name || 'No Active Subscriptions';
  const totalSeats = subscriptions.reduce((sum, sub) => sum + (sub.seats || 0), 0);
  const keysUsed = apiKeys.length;
  
  // Calculate percentage used safely
  const seatUsagePercent = totalSeats > 0 ? Math.min(100, Math.round((keysUsed / totalSeats) * 100)) : 0;

  return (
    <Box sx={{ pb: 4 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, textTransform: 'uppercase', letterSpacing: 1 }}>
            Neural Workspace
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Command center for your 3D integration environments.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Chip icon={<Shield size={16} />} label={primaryPlanName} color="primary" sx={{ fontWeight: 700 }} />
          <Button variant="outlined" size="small" onClick={() => navigate('/dashboard/subscriptions')}>Manage</Button>
        </Box>
      </Box>

      {/* Top Metrics Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6}>
          <Card elevation={0} sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 600 }}>Domain Licenses Used</Typography>
                <Key size={20} color="var(--accent-purple)" />
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700, mb: 2 }}>
                {isLoading ? '-' : `${keysUsed} / ${totalSeats > 0 ? totalSeats : '∞'}`}
              </Typography>
              {totalSeats > 0 && (
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="caption" color="text.secondary">Usage Capacity</Typography>
                    <Typography variant="caption" color={seatUsagePercent >= 100 ? "error.main" : "text.secondary"}>{seatUsagePercent}%</Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={seatUsagePercent} 
                    color={seatUsagePercent >= 100 ? "error" : "primary"}
                    sx={{ height: 6, borderRadius: 3 }}
                  />
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Card elevation={0} sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 600 }}>Active Capabilities</Typography>
                <Package size={20} color="var(--accent-pink)" />
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>{isLoading ? '-' : services.length}</Typography>
              <Typography variant="body2" color="text.secondary">Global unlocked modules</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* SDK Injection */}
        <Grid item xs={12} md={8}>
          <Card elevation={0} sx={{ height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <Code size={20} color="var(--accent-pink)" />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>SDK Injection</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Drop your Sync Key and Fallback JWT into the <code style={{ color: 'var(--accent-pink)' }}>trikomi_config</code> global window property before importing the SDK.
                </Typography>
                <Box sx={{ bgcolor: 'var(--surface-code)', p: 1.5, borderRadius: 2, border: '1px solid var(--border-subtle)', overflowX: 'auto' }}>
                  <pre style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
{`<!-- Vanilla HTML / Self-Hosted Embed -->
<script>
  window.trikomi_config = {
      apiKey: 'vk_live_your_api_key', // Auto-syncs latest license on boot
      fallbackJwt: 'eyJhbGci...'       // Hard offline fallback string
  };
</script>
<script type="module">
  import { ThreeViewer } from '/assets/trikomi.esm.js';
</script>`}
                  </pre>
                </Box>
              </CardContent>
            </Card>
        </Grid>

        {/* Quick Links */}
        <Grid item xs={12} md={4}>
          <Card elevation={0} sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>Quick Links</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Button
                  variant="outlined"
                  color="inherit"
                  fullWidth
                  sx={{
                    justifyContent: 'flex-start',
                    p: 1.5,
                    borderColor: 'divider',
                    bgcolor: 'var(--bg-subtle)',
                    color: 'text.primary',
                    '&:hover': { bgcolor: 'var(--surface-hover)', borderColor: 'primary.main' },
                  }}
                  onClick={() => navigate('/dashboard/subscriptions')}
                  startIcon={<DollarSign size={18} />}
                >
                  Download Invoices
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  fullWidth
                  sx={{
                    justifyContent: 'flex-start',
                    p: 1.5,
                    borderColor: 'divider',
                    bgcolor: 'var(--bg-subtle)',
                    color: 'text.primary',
                    '&:hover': { bgcolor: 'var(--surface-hover)', borderColor: 'primary.main' },
                  }}
                  onClick={() => window.open('/docs', '_blank')}
                  startIcon={<FileText size={18} />}
                >
                  Integration Docs
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  fullWidth
                  sx={{
                    justifyContent: 'flex-start',
                    p: 1.5,
                    borderColor: 'divider',
                    bgcolor: 'var(--bg-subtle)',
                    color: 'text.primary',
                    '&:hover': { bgcolor: 'var(--surface-hover)', borderColor: 'primary.main' },
                  }}
                  onClick={() => navigate('/#pricing')}
                  startIcon={<Zap size={18} />}
                >
                  Upgrade Capabilities
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent API Keys */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          Recent API Keys
        </Typography>
        <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
          <Table sx={{ minWidth: 650 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: 'var(--bg-subtle)' }}>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }}>Key Token</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }}>Linked Domains</TableCell>
                <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {apiKeys.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    No API Keys generated yet.
                  </TableCell>
                </TableRow>
              ) : (
                apiKeys.slice(0, 3).map((key) => (
                  <TableRow key={key.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    <TableCell sx={{ fontFamily: 'monospace', color: 'var(--text-main)' }}>
                      {key.key ? `${key.key.substring(0, 16)}...` : 'Invalid Key'}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        {(key.allowed_domains || []).map(domain => (
                          <Chip key={domain} label={domain} size="small" variant="outlined" />
                        ))}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip label="Active" size="small" color="success" sx={{ fontWeight: 600 }} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
      
    </Box>
  );
});
