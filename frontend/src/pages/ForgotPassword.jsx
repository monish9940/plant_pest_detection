import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { Mail, ArrowLeft, Send, CheckCircle, AlertCircle } from 'lucide-react';

const ForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await API.post('/api/auth/forgot-password', { email: data.email });
      if (res.data.success) {
        setSuccessMsg(res.data.message || 'Reset link dispatched.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to dispatch reset request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-73px)] flex items-center justify-center px-6 relative overflow-hidden bg-[var(--bg-primary)]">
      
      {/* Background glow orb */}
      <div className="absolute w-[25rem] h-[25rem] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md glass-card rounded-2xl p-8 z-10">
        
        {/* Header branding */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-100">
            Recover Password
          </h2>
          <p className="text-xs text-slate-400 mt-2 font-medium">
            Enter your email to receive a password reset recovery link
          </p>
        </div>

        {/* Success Alert */}
        {successMsg && (
          <div className="mb-6 flex items-start gap-2.5 px-4 py-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
            <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Email Sent Successfully</span>
              <span className="text-xs text-emerald-400/80 mt-1 block">{successMsg}</span>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {errorMsg && (
          <div className="mb-6 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
            <AlertCircle className="w-4.5 h-4.5 shrink-0" />
            <span className="font-medium">{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        {!successMsg && (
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

            {/* Action CTA */}
            <button
              type="submit"
              disabled={loading}
              className="group mt-2 w-full py-3.5 rounded-xl text-sm font-semibold text-black bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-500 hover:to-cyan-500 transition-all shadow-glow flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="w-5 h-5 rounded-full border-2 border-black border-t-transparent animate-spin"></span>
              ) : (
                <>
                  Send Recovery Link
                  <Send className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>

          </form>
        )}

        {/* Back to login redirect */}
        <div className="text-center mt-6">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Sign In
          </Link>
        </div>

      </div>
    </div>
  );
};

export default ForgotPassword;
