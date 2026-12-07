import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Droplets, User, Store } from 'lucide-react';

const inputCls =
  'w-full bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#7f8892] focus:outline-none focus:ring-2 focus:ring-[#0e6b77]/25 focus:border-[#0e6b77] transition';

export default function Register() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'owner' ? 'owner' : 'customer';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(initialRole);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await register({ name, email, phone, password, role });
      if (user.role === 'owner') navigate('/owner');
      else navigate('/profile');
    } catch (err) {
      setError(err.response?.data?.message || 'Pendaftaran gagal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-5 py-12">
      <div className="hero-enter bg-white p-7 sm:p-9 rounded-2xl border border-[#e3dfd6] max-w-md w-full">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#0e6b77] text-white inline-flex items-center justify-center mb-4">
            <Droplets className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-[#111315]">Buat Akun CarWashHub</h1>
          <p className="text-xs text-[#5c656e] mt-1.5">
            Daftar sebagai Pelanggan atau Pemilik Toko Mitra.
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
            <span className="block text-xs font-semibold text-[#3f464d] mb-2">
              Mendaftar Sebagai
            </span>
            <div className="grid grid-cols-2 gap-3">
              <label
                className={`flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-xl border cursor-pointer text-xs font-semibold transition ${
                  role === 'customer'
                    ? 'border-[#0e6b77] bg-[#e6f3f4] text-[#08434b]'
                    : 'border-[#e3dfd6] bg-[#f6f5f1] text-[#3f464d] hover:bg-[#eceae3]'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  className="sr-only"
                  checked={role === 'customer'}
                  onChange={() => setRole('customer')}
                />
                <User className="w-4 h-4" aria-hidden="true" />
                Pelanggan
              </label>
              <label
                className={`flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-xl border cursor-pointer text-xs font-semibold transition ${
                  role === 'owner'
                    ? 'border-[#0e6b77] bg-[#e6f3f4] text-[#08434b]'
                    : 'border-[#e3dfd6] bg-[#f6f5f1] text-[#3f464d] hover:bg-[#eceae3]'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  className="sr-only"
                  checked={role === 'owner'}
                  onChange={() => setRole('owner')}
                />
                <Store className="w-4 h-4" aria-hidden="true" />
                Pemilik Toko
              </label>
            </div>
            <p className="text-[11px] text-[#5c656e] mt-2 leading-relaxed">
              {role === 'owner'
                ? 'Setelah akun dibuat, Anda akan diarahkan mengisi profil & paket layanan toko mitra.'
                : 'Setelah akun dibuat, lengkapi data kendaraan dan titik alamat di peta untuk mulai memesan.'}
            </p>
          </div>

          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-[#3f464d] mb-1.5">
              Nama Lengkap
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputCls}
              placeholder="Budi Santoso"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-[#3f464d] mb-1.5">
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
              placeholder="budi@email.com"
            />
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#3f464d] mb-1.5">
              Nomor WhatsApp / HP
            </label>
            <input
              id="reg-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputCls}
              placeholder="08123456789"
            />
          </div>

          <div>
            <label htmlFor="reg-pass" className="block text-xs font-semibold text-[#3f464d] mb-1.5">
              Password
            </label>
            <input
              id="reg-pass"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
              placeholder="Minimal 8 karakter"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-press w-full min-h-[46px] bg-[#0e6b77] hover:bg-[#0a545e] text-white font-semibold rounded-xl transition disabled:opacity-50"
          >
            {loading ? 'Mendaftar...' : 'Daftar Sekarang'}
          </button>
        </form>

        <p className="text-xs text-center text-[#5c656e] mt-6 pt-5 border-t border-[#eceae3]">
          Sudah memiliki akun?{' '}
          <Link to="/login" className="text-[#0e6b77] font-semibold hover:underline">
            Masuk
          </Link>
        </p>
      </div>
    </div>
  );
}
