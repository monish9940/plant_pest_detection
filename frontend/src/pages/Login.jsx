import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, LogIn, AlertCircle } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm();

  // Redirect path after logging in successfully
  const redirectPath = location.state?.from?.pathname || '/dashboard';

  const onSubmit = async (data) => {
    setApiError('');
    setLoading(true);
    const result = await login(data.email, data.password);
    setLoading(false);
    
    if (result.success) {
      navigate(redirectPath, { replace: true });
    } else {
      setApiError(result.error);
    }
  };

  return (
    <div className="min-h-[calc(100vh-73px)] flex items-center justify-center px-6 relative overflow-hidden bg-[var(--bg-primary)]">
      
      {/* Background glow orb */}
      <div className="absolute w-[25rem] h-[25rem] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md glass-card rounded-2xl p-8 z-10">
        
        {/* Title branding */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-100">
            Welcome Back
          </h2>
          <p className="text-xs text-slate-400 mt-2 font-medium">
            Access your agricultural disease telemetry center
          </p>
        </div>

        {/* Global Error Banner */}
        {apiError && (
          <div className="mb-6 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
            <AlertCircle className="w-4.5 h-4.5 shrink-0" />
            <span className="font-medium">{apiError}</span>
          </div>
        )}

        {/* Form Inputs */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          
          {/* Email Input */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-mono tracking-wider text-slate-400">EMAIL ADDRESS</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <Mail className="w-4.5 h-4.5" />
              </span>
              <input
                type="email"
                placeholder="farmer@leaflens.ai"
                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm glass-input"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                    message: 'Invalid email address'
                  }
                })}
              />
            </div>
            {errors.email && (
              <span className="text-xs text-rose-400 font-medium pl-1">{errors.email.message}</span>
            )}
          </div>

          {/* Password Input */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono tracking-wider text-slate-400">PASSWORD</label>
              <Link to="/forgot-password" className="text-xs font-medium text-cyan-400 hover:underline">
                Forgot?
              </Link>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <Lock className="w-4.5 h-4.5" />
              </span>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm glass-input"
                {...register('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters'
                  }
                })}
              />
            </div>
            {errors.password && (
              <span className="text-xs text-rose-400 font-medium pl-1">{errors.password.message}</span>
            )}
          </div>

          {/* Login Action CTA */}
          <button
            type="submit"
            disabled={loading}
            className="group mt-2 w-full py-3.5 rounded-xl text-sm font-semibold text-black bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-500 hover:to-cyan-500 transition-all shadow-glow flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="w-5 h-5 rounded-full border-2 border-black border-t-transparent animate-spin"></span>
            ) : (
              <>
                Sign In
                <LogIn className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </>
            )}
          </button>

        </form>

        {/* Sign Up Redirect */}
        <p className="text-xs text-center text-slate-500 mt-6 font-medium">
          New to LeafLens AI?{' '}
          <Link to="/register" className="text-emerald-400 hover:underline">
            Create Account
          </Link>
        </p>

      </div>
    </div>
  );
};

export default Login;
