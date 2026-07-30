import React, { useState } from 'react';
import { User, Lock } from 'lucide-react';
import { SurfaceCard } from '../../components/SurfaceCard/SurfaceCard.tsx';
import { FormField, TextInput } from '../../components/FormField/FormField.tsx';
import { Button } from '../../components/Button/Button.tsx';
import './LoginScreen.css';

interface LoginScreenProps {
  onLogin: (username: string, password: string) => Promise<boolean>;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (username && password) {
      setIsSubmitting(true);
      setError(null);
      const success = await onLogin(username, password);
      setIsSubmitting(false);
      if (!success) {
        setError('Login failed. Please check your username and password.');
      }
    }
  };

  return (
    <div className="login-screen-container">
      {error && (
        <div className="login-error-bar">
          <span className="login-error-message">{error}</span>
          <button className="login-error-close" onClick={() => setError(null)}>×</button>
        </div>
      )}
      <SurfaceCard className="login-card">
        <div className="login-header">
          <div className="login-logo-placeholder">
            <span className="login-logo-text">[LOGO]</span>
          </div>
          <h1 className="login-title">Welcome Back</h1>
          <p className="login-subtitle">
            Please sign in to start a new experiment.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <FormField
            label="Username"
            icon={<User className="h-5 w-5 text-text-muted" />}>

            <TextInput
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              required
              hasIcon />

          </FormField>

          <FormField
            label="Password"
            icon={<Lock className="h-5 w-5 text-text-muted" />}>

            <TextInput
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              hasIcon />

          </FormField>

          <Button
            type="submit"
            variant="primary"
            size="none"
            fullWidth
            disabled={isSubmitting}
            className="login-submit-btn">

            {isSubmitting ? 'Signing in...' : 'Login'}
          </Button>
        </form>
      </SurfaceCard>
    </div>);
}