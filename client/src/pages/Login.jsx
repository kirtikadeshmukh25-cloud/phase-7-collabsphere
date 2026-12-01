import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layers, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) await register(name, email, password);
      else await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center cs-dotgrid px-4">
      <div className="w-full max-w-md cs-panel p-8 cs-glow-md">
        <div className="flex flex-col items-center mb-6">
          <div className="cs-icon-badge mb-3" style={{ width: '3rem', height: '3rem' }}>
            <Layers className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-[#fff7ed] flex items-center gap-2">
            <span className="cs-text-gradient">CollabSphere</span>
            <Sparkles className="w-5 h-5 text-[#fdba74]" />
          </h1>
          <p className="text-sm text-[#9a8d82] mt-1 text-center">
            AI-Powered Developer Collaboration Workspace
          </p>
        </div>

        {error && (
          <div className="cs-badge cs-badge-orange w-full justify-center mb-4 py-2" style={{ borderRadius: '10px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs font-medium text-[#d4c7bc] mb-1">Full Name</label>
              <input
                type="text" required value={name} onChange={(e) => setName(e.target.value)}
                className="cs-input w-full px-3.5 py-2.5 text-sm"
                placeholder="Alex Rivera"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#d4c7bc] mb-1">Email Address</label>
            <input
              type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="cs-input w-full px-3.5 py-2.5 text-sm"
              placeholder="alex@dev.io"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#d4c7bc] mb-1">Password</label>
            <input
              type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              className="cs-input w-full px-3.5 py-2.5 text-sm"
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="cs-btn-orange w-full py-2.5">
            {isRegister ? 'Create Developer Account' : 'Sign In to Workspace'}
          </button>
        </form>

        <p className="text-center text-sm text-[#9a8d82] mt-6">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="text-[#fdba74] hover:text-[#fb923c] font-medium"
          >
            {isRegister ? 'Sign In' : 'Register'}
          </button>
        </p>
      </div>
    </div>
  );
}