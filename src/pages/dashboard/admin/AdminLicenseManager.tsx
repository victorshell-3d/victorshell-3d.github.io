import React, { useState, useEffect } from 'react';
import { Box, Typography, Card, CardContent, Button, TextField, FormGroup, FormControlLabel, Checkbox, MenuItem, Select, FormControl, InputLabel, Alert, CircularProgress, Stack } from '@mui/material';
import { VpnKey, ContentCopy, CheckCircle } from '@mui/icons-material';
import { apiClient as api } from '../../../api/client';
import { getErrorMessage } from '../../../utils/errors';

const AVAILABLE_SERVICES = [
  '3D Viewer',
  'Jewelry Configurator',
  'Sportswear Configurator',
  'Box Packaging Configurator',
  'Eyewear Virtual Try-On',
  '360° Virtual Tour',
  'Virtual 3D Exhibition'
];

interface UserItem {
  id: number;
  name: string;
  email: string;
}

export const AdminLicenseManager: React.FC = () => {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | ''>('');
  const [domainsText, setDomainsText] = useState<string>('victorshell-3d.github.io, localhost, 127.0.0.1');
  const [selectedServices, setSelectedServices] = useState<string[]>(AVAILABLE_SERVICES);
  const [expirationDays, setExpirationDays] = useState<number>(3650);
  
  const [loading, setLoading] = useState<boolean>(false);
  const [fetchingUsers, setFetchingUsers] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [issuedKey, setIssuedKey] = useState<string | null>(null);
  const [issuedPublicId, setIssuedPublicId] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);


  useEffect(() => {
    // Async loader scoped inside the effect — avoids react-hooks/set-state-in-effect.
    const load = async () => {
      setFetchingUsers(true);
      try {
        const res = await api.get('/admin/users');
        if (res.data && res.data.users) {
          setUsers(res.data.users);
          if (res.data.users.length > 0) {
            setSelectedUserId(res.data.users[0].id);
          }
        }
      } catch (err: unknown) {
        setError(getErrorMessage(err, 'Failed to fetch users'));
      } finally {
        setFetchingUsers(false);
      }
    };
    void load();
  }, []);

  const handleToggleService = (service: string) => {
    setSelectedServices((prev) =>
      prev.includes(service) ? prev.filter((s) => s !== service) : [...prev, service]
    );
  };

  const handleSelectAllServices = () => {
    if (selectedServices.length === AVAILABLE_SERVICES.length) {
      setSelectedServices([]);
    } else {
      setSelectedServices([...AVAILABLE_SERVICES]);
    }
  };

  const handleIssueLicense = async () => {
    if (!selectedUserId) {
      setError('Please select a user');
      return;
    }
    const parsedDomains = domainsText
      .split(',')
      .map((d) => d.trim())
      .filter((d) => d.length > 0);

    if (parsedDomains.length === 0) {
      setError('Please enter at least one valid domain');
      return;
    }

    setLoading(true);
    setError(null);
    setIssuedKey(null);
    setIssuedPublicId(null);

    try {
      const response = await api.post('/admin/issue-license', {
        user_id: selectedUserId,
        domains: parsedDomains,
        services: selectedServices,
        expiration_days: expirationDays,
      });

      if (response.data && response.data.api_key) {
        setIssuedKey(response.data.api_key.key || response.data.api_key);
        setIssuedPublicId(response.data.api_key.public_id || null);
      } else {
        setError('License issued, but key token was not returned.');
      }
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Failed to issue license'));
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (issuedKey) {
      navigator.clipboard.writeText(issuedKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto', p: { xs: 0, sm: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 3 }}>
        <VpnKey sx={{ fontSize: 32, color: 'primary.main' }} />
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Super Admin License Manager
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Configure domains and active features to issue cryptographic licenses.
          </Typography>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Card sx={{ mb: 4, bgcolor: 'background.paper', borderRadius: 2 }}>
        <CardContent sx={{ p: { xs: 2, sm: 4 } }}>
          {fetchingUsers ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress size={32} />
            </Box>
          ) : (
            <Stack spacing={3}>
              <FormControl fullWidth>
                <InputLabel id="user-select-label">Target Customer Account</InputLabel>
                <Select
                  labelId="user-select-label"
                  value={selectedUserId}
                  label="Target Customer Account"
                  onChange={(e) => setSelectedUserId(Number(e.target.value))}
                >
                  {users.map((u) => (
                    <MenuItem key={u.id} value={u.id}>
                      {u.name} ({u.email}) - ID: {u.id}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                fullWidth
                label="Allowed Commercial Domains (Comma-Separated)"
                value={domainsText}
                onChange={(e) => setDomainsText(e.target.value)}
                helperText="Example: victorshell-3d.github.io, mycompany.com, localhost"
              />

              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    Module Features Enabled
                  </Typography>
                  <Button size="small" onClick={handleSelectAllServices}>
                    {selectedServices.length === AVAILABLE_SERVICES.length ? 'Deselect All' : 'Select All Features'}
                  </Button>
                </Box>
                <FormGroup row sx={{ gap: 1 }}>
                  {AVAILABLE_SERVICES.map((service) => (
                    <FormControlLabel
                      key={service}
                      control={
                        <Checkbox
                          checked={selectedServices.includes(service)}
                          onChange={() => handleToggleService(service)}
                          color="primary"
                        />
                      }
                      label={<Typography variant="body2">{service}</Typography>}
                    />
                  ))}
                </FormGroup>
              </Box>

              <TextField
                fullWidth
                type="number"
                label="Validity Period (Days)"
                value={expirationDays}
                onChange={(e) => setExpirationDays(Number(e.target.value))}
                helperText="Duration before key expiration. (e.g. 3650 days for 10 years)"
              />

              <Button
                variant="contained"
                size="large"
                onClick={handleIssueLicense}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : <VpnKey />}
                sx={{ mt: 2 }}
              >
                {loading ? 'Issuing License...' : 'Issue License Key'}
              </Button>
            </Stack>
          )}
        </CardContent>
      </Card>

      {issuedKey && (
        <Card sx={{ bgcolor: 'var(--accent-bg-subtle)', border: '1px solid var(--accent-1)', borderRadius: 2 }}>
          <CardContent sx={{ p: { xs: 2, sm: 4 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <CheckCircle color="success" />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                License Successfully Generated & Active
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              The key below has been generated and saved to the customer's account:
            </Typography>
            <Box
              sx={{
                p: 2,
                bgcolor: 'var(--surface-code)',
                color: 'var(--text-main)',
                borderRadius: 1,
                border: '1px solid var(--border-subtle)',
                wordBreak: 'break-all',
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
                mb: 2,
              }}
            >
              {issuedKey}
            </Box>
            
            {issuedPublicId && (
              <>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1, mt: 3, fontWeight: 'bold' }}>
                  Public API Key (Use this in the Frontend for sync-license!):
                </Typography>
                <Box
                  sx={{
                    p: 2,
                    bgcolor: 'var(--surface-code)',
                    borderRadius: 1,
                    border: '1px solid var(--border-subtle)',
                    wordBreak: 'break-all',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 14,
                    color: 'var(--status-success-text)',
                    mb: 3,
                  }}
                >
                  {issuedPublicId}
                </Box>
              </>
            )}

            <Button
              variant="outlined"
              startIcon={copied ? <CheckCircle /> : <ContentCopy />}
              onClick={handleCopy}
              color={copied ? 'success' : 'primary'}
            >
              {copied ? 'Copied to Clipboard' : 'Copy Key'}
            </Button>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};
