import { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { Link, useNavigate } from 'react-router-dom';
import { authStore } from '../../store/auth/AuthStore';
import { Navbar } from '../../components/layout/Navbar';
import { Alert, Button, Checkbox, Input, Stack } from '../../components/ui';

export const Register = observer(() => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [consent, setConsent] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    if (email && password && name) {
      if (password !== passwordConfirmation) {
        setError('Passwords do not match.');
        setLoading(false);
        return;
      }
      const success = await authStore.register(email, password, name, passwordConfirmation);
      if (success) {
        const pendingPlanId = localStorage.getItem('selected_plan_id');
        if (pendingPlanId) {
          navigate('/dashboard/subscriptions');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(authStore.error || 'Registration failed.');
      }
    } else {
      setError('Please fill in all fields.');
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
          <h2 className="auth-title">Register</h2>
          <p className="auth-subtitle">Initialize your account access</p>
          
          {error && (
            <div style={{ marginBottom: '1.25rem' }}>
              <Alert variant="error">{error}</Alert>
            </div>
          )}
          
          <form onSubmit={handleRegister} className="auth-form">
            <Stack gap="md">
              <Input
                label="Name"
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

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

              <Input
                label="Confirm Password"
                type="password"
                id="password_confirmation"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                required
              />
              <Checkbox
                label="I agree to the Privacy Policy and consent to GDPR data processing."
                checked={consent}
                onChange={setConsent}
              />
              
              <Button type="submit" variant="primary" size="lg" fullWidth disabled={loading} style={{ marginTop: '0.5rem' }}>
                {loading ? 'INITIALIZING...' : 'CREATE ACCOUNT'}
              </Button>
            </Stack>
          </form>
          
          <div className="auth-links">
            <span>Already have access? </span>
            <Link to="/login">Login</Link>
          </div>
        </div>
      </div>
    </>
  );
});
