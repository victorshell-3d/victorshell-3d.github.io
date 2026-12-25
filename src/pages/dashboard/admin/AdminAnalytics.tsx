import { useEffect, useState } from 'react';
import { adminApi } from '../../../api/services';
import { getErrorMessage } from '../../../utils/errors';
import { Box, Typography, Card, CardContent, Grid, CircularProgress, Alert, useTheme } from '@mui/material';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Analytics, TrendingUp, AttachMoney, People, GroupRemove } from '@mui/icons-material';

interface AdminAnalyticsData {
  mrr: number;
  active_subscriptions: number;
  churn_rate: number;
  revenue_chart: Array<{ month: string; revenue: number }>;
}

export const AdminAnalytics = () => {
  const muiTheme = useTheme();
  const [data, setData] = useState<AdminAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await adminApi.getAnalytics();
        setData(res.data);
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to load analytics data.'));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!data) return null;

  return (
    <Box sx={{ pb: 4, maxWidth: 1200 }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 4, textTransform: 'uppercase', letterSpacing: 1, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>
        <Analytics fontSize="large" color="primary" /> Revenue & Analytics
      </Typography>

      <Grid container spacing={3} sx={{ mb: 6 }}>
        {/* MRR Card */}
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AttachMoney fontSize="small" /> Monthly Recurring Revenue
              </Typography>
              <Typography variant="h3" sx={{ fontWeight: 800, mt: 2, color: 'var(--status-success-text)' }}>
                ${data.mrr.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Active Subscriptions Card */}
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <People fontSize="small" /> Active Subscriptions
              </Typography>
              <Typography variant="h3" sx={{ fontWeight: 800, mt: 2, color: 'var(--accent-blue)' }}>
                {data.active_subscriptions}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Churn Rate Card */}
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <GroupRemove fontSize="small" /> 30-Day Churn Rate
              </Typography>
              <Typography variant="h3" sx={{ fontWeight: 800, mt: 2, color: data.churn_rate > 5 ? 'var(--status-error-text)' : 'var(--status-success-text)' }}>
                {data.churn_rate}%
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Typography variant="h6" sx={{ fontWeight: 700, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
        <TrendingUp /> Revenue Over Time (Last 6 Months)
      </Typography>

      <Card sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', p: { xs: 1.5, sm: 2 } }}>
        <Box sx={{ width: '100%', height: 400 }}>
          <ResponsiveContainer>
            <AreaChart data={data.revenue_chart} margin={{ top: 20, right: 20, left: 10, bottom: 5 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={muiTheme.palette.secondary.main} stopOpacity={0.55} />
                  <stop offset="95%" stopColor={muiTheme.palette.secondary.main} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={muiTheme.palette.divider} />
              <XAxis
                dataKey="month"
                stroke={muiTheme.palette.text.secondary}
                tick={{ fill: muiTheme.palette.text.secondary, fontSize: 12 }}
              />
              <YAxis
                stroke={muiTheme.palette.text.secondary}
                tick={{ fill: muiTheme.palette.text.secondary, fontSize: 12 }}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: muiTheme.palette.background.paper,
                  border: `1px solid ${muiTheme.palette.divider}`,
                  borderRadius: 10,
                  color: muiTheme.palette.text.primary,
                  boxShadow: 'var(--shadow-md)',
                }}
                itemStyle={{ color: muiTheme.palette.secondary.main }}
                formatter={(value: number) => [`$${value}`, 'Revenue']}
              />
              <Area type="monotone" dataKey="revenue" stroke={muiTheme.palette.secondary.main} strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </Box>
      </Card>
    </Box>
  );
};
