import { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { Link, useNavigate } from 'react-router-dom';
import { authStore } from '../../store/auth/AuthStore';
import { appStore } from '../../store/AppStore';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { Navbar } from '../../components/layout/Navbar';
import { Alert, Button, Input, Stack } from '../../components/ui';

export const Login = observer(() => {
  const navigate = useNavigate();
  const { theme } = appStore;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    if (email && password) {
      const success = await authStore.login(email, password);
      if (success) {
        navigate('/dashboard');
      } else {
        setError(authStore.error || 'Login failed.');
      }
    } else {
      setError('Please enter valid credentials.');
    }
    setLoading(false);
  };

  return (
    <>
      <Navbar />
      <div className="auth-container">
        <div className="bg-glow"></div>
        <div className="bg-glow-2"></div>

        <div className="auth-card">
          <h2 className="auth-title">Login</h2>
          <p className="auth-subtitle">Access your control panel</p>
          
          {error && (
            <div style={{ marginBottom: '1.25rem' }}>
              <Alert variant="error">{error}</Alert>
            </div>
          )}
          
          <form onSubmit={handleLogin} className="auth-form">
            <Stack gap="md">
              <Input
                label="Email"
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              
              <Input
                label="Password"
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              
              <Button type="submit" variant="primary" size="lg" fullWidth disabled={loading} style={{ marginTop: '0.5rem' }}>
                {loading ? 'AUTHENTICATING...' : 'ENTER'}
              </Button>
            </Stack>
          </form>
          
          <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
            <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || 'your-google-client-id.apps.googleusercontent.com'}>
              <GoogleLogin
                key={theme}
                onSuccess={async (credentialResponse) => {
                  if (credentialResponse.credential) {
                    const success = await authStore.googleLogin(credentialResponse.credential);
                    if (success) {
                      navigate('/dashboard');
                    } else {
                      setError(authStore.error || 'Google Login failed.');
                    }
                  }
                }}
                onError={() => {
                  setError('Google Login failed.');
                }}
                useOneTap
                ux_mode="popup"
                theme={theme === 'dark' ? 'filled_black' : 'outline'}
                shape="rectangular"
                text="continue_with"
                size="large"
              />
            </GoogleOAuthProvider>
          </div>
          
          <div className="auth-links">
            <span>Don't have an account? </span>
            <Link to="/register">Request Access</Link>
          </div>
        </div>
      </div>
    </>
  );
});
