import { Activity, LogIn, UserPlus, Shield, Zap } from 'lucide-react';
import React, { useState } from 'react';
import { authService } from '../services/AuthenticationService';

interface AuthPageProps {
  onLoginSuccess: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onLoginSuccess }) => {
  const [isLoginView, setIsLoginView] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isLoginView) {
        await authService.login(username, password);
        onLoginSuccess();
      } else {
        await authService.register(username, email, password);
        await authService.login(username, password);
        onLoginSuccess();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-700 via-primary-600 to-primary-800 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-72 h-72 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary-400/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
        </div>
        
        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-20">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
              <Activity className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Uptime Monitor</h1>
              <p className="text-primary-200 text-sm">Professional Website Monitoring</p>
            </div>
          </div>
          
          <h2 className="text-4xl xl:text-5xl font-bold text-white mb-6 leading-tight">
            Keep your websites<br />
            <span className="text-primary-200">running smoothly</span>
          </h2>
          
          <p className="text-primary-100 text-lg mb-10 max-w-md">
            Real-time monitoring, instant alerts, and detailed analytics to ensure your websites are always available.
          </p>
          
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-white/90">
              <div className="p-2 bg-white/10 rounded-lg">
                <Zap className="w-5 h-5" />
              </div>
              <span>Real-time uptime monitoring</span>
            </div>
            <div className="flex items-center gap-3 text-white/90">
              <div className="p-2 bg-white/10 rounded-lg">
                <Shield className="w-5 h-5" />
              </div>
              <span>Instant downtime alerts</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center mb-8 gap-3">
            <div className="p-2 bg-primary-600 rounded-lg">
              <Activity className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-surface-900">Uptime Monitor</h1>
            </div>
          </div>
          
          <div className="card-static p-8 sm:p-10">
            <h2 className="text-2xl font-bold text-surface-900 text-center mb-2">
              {isLoginView ? 'Welcome back!' : 'Create your account'}
            </h2>
            <p className="text-surface-500 text-center mb-8">
              {isLoginView 
                ? 'Sign in to access your monitoring dashboard' 
                : 'Start monitoring your websites for free'}
            </p>
            
            <form onSubmit={handleSubmit} className="space-y-5">
              {!isLoginView && (
                <div>
                  <label className="block text-sm font-medium text-surface-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input"
                    required
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-2">
                  Username
                </label>
                <input
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input"
                  required
                />
              </div>

              {error && (
                <div className="p-3.5 bg-danger-50 border border-danger-200 rounded-lg">
                  <p className="text-sm text-danger-600 font-medium">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3 text-base"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Processing...
                  </span>
                ) : isLoginView ? (
                  <span className="flex items-center justify-center gap-2">
                    <LogIn className="w-5 h-5" />
                    Sign In
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <UserPlus className="w-5 h-5" />
                    Create Account
                  </span>
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-surface-500">
                {isLoginView ? "Don't have an account?" : 'Already have an account?'}
                <button
                  onClick={() => {
                    setIsLoginView(!isLoginView);
                    setError(null);
                  }}
                  className="ml-1 text-primary-600 hover:text-primary-700 font-semibold transition-colors"
                >
                  {isLoginView ? 'Sign up free' : 'Sign in'}
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
