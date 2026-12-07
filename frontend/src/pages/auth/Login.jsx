import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { Droplets, Eye, EyeOff } from 'lucide-react';

const inputCls =
  'w-full bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#7f8892] focus:outline-none focus:ring-2 focus:ring-[#0e6b77]/25 focus:border-[#0e6b77] transition';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const customerNeedsSetup = async () => {
    try {
      const [v, a] = await Promise.all([
        api.get('/customer/vehicles'),
        api.get('/customer/addresses'),
      ]);
      return (v.data.vehicles || []).length === 0 || (a.data.addresses || []).length === 0;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'owner') navigate('/owner');
      else if (user.role === 'employee') navigate('/employee');
      else if (user.role === 'admin') navigate('/admin');
      else if (await customerNeedsSetup()) navigate('/profile');
      else navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Email atau password salah.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[78vh] flex items-center justify-center px-5 py-12">
      <div className="hero-enter bg-white p-7 sm:p-9 rounded-2xl border border-[#e3dfd6] max-w-md w-full">
        <div className="text-center mb-7">
          <div className="w-12 h-12 rounded-2xl bg-[#0e6b77] text-white inline-flex items-center justify-center mb-4">
            <Droplets className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-[#111315]">Masuk ke CarWashHub</h1>
          <p className="text-xs text-[#5c656e] mt-1.5">
            Kelola pesanan cuci kendaraan, toko mitra, atau tugas lapangan Anda.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 mb-5 text-xs bg-red-50 border border-red-200 text-red-700 rounded-xl font-medium"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#3f464d] mb-1.5">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
              placeholder="nama@email.com"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#3f464d] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls + ' pr-11'}
                placeholder="Masukkan password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-[#5c656e] hover:bg-[#eceae3] flex items-center justify-center"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-press w-full min-h-[46px] bg-[#0e6b77] hover:bg-[#0a545e] text-white font-semibold rounded-xl transition disabled:opacity-50"
          >
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="text-xs text-center text-[#5c656e] mt-6 pt-5 border-t border-[#eceae3]">
          Belum punya akun?{' '}
          <Link to="/register" className="text-[#0e6b77] font-semibold hover:underline">
            Daftar Sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}
