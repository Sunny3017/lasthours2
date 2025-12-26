'use client';

import { useState } from 'react';
import { useAuth } from '../components/AuthProvider';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import { Loader2 } from 'lucide-react';

export default function Login() {
  const { login, verifyLogin } = useAuth();
  const [step, setStep] = useState(1); // 1: Creds, 2: OTP
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    otp: '',
    userId: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login({ email: formData.email, password: formData.password });
      if (res?.user) {
        toast.success('Login successful!');
      } else if (res?.userId) {
        setFormData({ ...formData, userId: res.userId });
        setStep(2);
        toast.success(res.message || 'Verification code sent');
      }
    } catch (error) {
      toast.error(error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await verifyLogin({ userId: formData.userId, otp: formData.otp });
      toast.success('Login successful!');
    } catch (error) {
      toast.error(error.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center h-full">
      <div className="bg-dark border border-gray-800 p-8 rounded-xl w-full max-w-md shadow-2xl">
        <h2 className="text-3xl font-bold mb-6 text-center">
          {step === 1 ? 'Welcome Back' : 'Verify Login'}
        </h2>
        
        {step === 1 ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
              <input 
                type="email" 
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 focus:border-primary outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Password</label>
              <input 
                type="password" 
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 focus:border-primary outline-none"
              />
            </div>
            
            <div className="flex justify-end">
              <Link href="/forgot-password" className="text-sm text-primary hover:text-red-400 transition-colors">
                Forgot Password?
              </Link>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-primary hover:bg-red-700 text-white font-bold py-3 rounded-lg transition-colors flex justify-center items-center"
            >
              {loading ? <Loader2 className="animate-spin" /> : 'Continue'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="space-y-4">
            <p className="text-gray-400 text-center text-sm mb-4">
              We sent a verification code to {formData.email}
            </p>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Enter OTP</label>
              <input 
                type="text" 
                name="otp"
                value={formData.otp}
                onChange={handleChange}
                required
                maxLength="6"
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 focus:border-primary outline-none text-center text-2xl tracking-widest"
              />
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-primary hover:bg-red-700 text-white font-bold py-3 rounded-lg transition-colors flex justify-center items-center"
            >
              {loading ? <Loader2 className="animate-spin" /> : 'Verify & Login'}
            </button>
            <button 
              type="button" 
              onClick={() => setStep(1)}
              className="w-full text-gray-500 text-sm hover:text-white"
            >
              Back to Login
            </button>
          </form>
        )}

        {step === 1 && (
          <div className="mt-6 text-center text-sm text-gray-500">
            Don't have an account?{' '}
            <Link href="/signup" className="text-primary hover:underline">
              Sign up
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
