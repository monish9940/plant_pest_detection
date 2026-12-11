import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, UserPlus, AlertCircle } from 'lucide-react';

const Register = () => {
  const { register: signup } = useAuth();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm();

  const onSubmit = async (data) => {
    setApiError('');
    setLoading(true);
    const result = await signup(data.name, data.email, data.password);
    setLoading(false);

    if (result.success) {
      navigate('/dashboard', { replace: true });
    } else {
      setApiError(result.error);
    }
  };

  return (
    <div className="min-h-[calc(100vh-73px)] flex items-center justify-center px-6 relative overflow-hidden bg-[var(--bg-primary)]">
      
      {/* Background glow orb */}
      <div className="absolute w-[25rem] h-[25rem] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md glass-card rounded-2xl p-8 z-10">
        
        {/* Title Branding */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-100">
            Create Account
          </h2>
          <p className="text-xs text-slate-400 mt-2 font-medium">
            Join the smart agriculture network to protect your crops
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
          
          {/* Full Name Input */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-mono tracking-wider text-slate-400">FULL NAME</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <User className="w-4.5 h-4.5" />
              </span>
              <input
                type="text"
                placeholder="Ramanujam Farmer"
                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm glass-input"
                {...register('name', {
                  required: 'Name is required',
                  minLength: {
                    value: 2,
                    message: 'Name must be at least 2 characters'
                  }
                })}
              />
            </div>
            {errors.name && (
              <span className="text-xs text-rose-400 font-medium pl-1">{errors.name.message}</span>
            )}
          </div>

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
            <label className="text-xs font-mono tracking-wider text-slate-400">PASSWORD</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <Lock className="w-4.5 h-4.5" />
              </span>
              <input
                type="password"
                placeholder="Minimum 6 characters"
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

          {/* Submit Action CTA */}
          <button
            type="submit"
            disabled={loading}
            className="group mt-2 w-full py-3.5 rounded-xl text-sm font-semibold text-black bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-500 hover:to-cyan-500 transition-all shadow-glow flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="w-5 h-5 rounded-full border-2 border-black border-t-transparent animate-spin"></span>
            ) : (
              <>
                Register Account
                <UserPlus className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </>
            )}
          </button>

        </form>

        {/* Sign In Redirect */}
        <p className="text-xs text-center text-slate-500 mt-6 font-medium">
          Already registered?{' '}
          <Link to="/login" className="text-emerald-400 hover:underline">
            Sign In
          </Link>
        </p>

      </div>
    </div>
  );
};

export default Register;
