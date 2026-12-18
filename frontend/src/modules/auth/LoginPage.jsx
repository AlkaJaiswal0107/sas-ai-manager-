import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Layers, Phone, Shield, ShieldCheck, Sparkles, Store } from 'lucide-react';
import { useWorkspace } from '@/app/AppProviders';
import { ReusableButton } from '@/components/ui/ReusableButton';

// Frontend-only fixtures: every demo account uses the same mock OTP.
const DEMO_OTP = '123456';
const DEMO_USERS = {
  '9999990001': { label: 'Super Admin', role: 'admin', destination: '/admin/overview' },
  '9000000001': { label: 'Owner (setup incomplete)', role: 'owner', destination: '/onboarding' },
  '9000000002': { label: 'Business Owner', role: 'owner', destination: '/dashboard' },
  '9000000003': { label: 'Manager', role: 'manager', destination: '/dashboard' },
  '9000000004': { label: 'Cashier', role: 'cashier', destination: '/dashboard' },
  '9000000005': { label: 'Staff', role: 'staff', destination: '/dashboard' },
  '9000000006': { label: 'Family Member', role: 'family', destination: '/dashboard' },
};

/** OTP mock UI. No SMS provider, API, or real authentication is connected. */
export default function LoginPage() {
  const navigate = useNavigate();
  const { setActiveRole } = useWorkspace();
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const normalizedMobile = mobile.replace(/\D/g, '').slice(-10);
  const user = DEMO_USERS[normalizedMobile];

  const sendOtp = (event) => {
    event.preventDefault();
    setError('');
    if (!/^\d{10}$/.test(normalizedMobile)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!user) {
      setError('This number is not in the demo user list below.');
      return;
    }
    setOtpSent(true);
    setOtp('');
    setNotice(`Mock OTP sent for ${user.label}. Use ${DEMO_OTP} to continue.`);
  };

  const verifyOtp = (event) => {
    event.preventDefault();
    setError('');
    if (otp !== DEMO_OTP) {
      setError(`Incorrect demo OTP. Enter ${DEMO_OTP} to continue.`);
      return;
    }
    if (user.role !== 'admin') setActiveRole(user.role);
    navigate(user.destination);
  };

  const resendOtp = () => {
    setOtp('');
    setError('');
    setNotice(`A new mock OTP was sent. Use ${DEMO_OTP} to continue.`);
  };

  const changeMobile = () => {
    setOtpSent(false);
    setOtp('');
    setNotice('');
    setError('');
  };

  const handleQuickDemoLogin = (type) => {
    if (type === 'admin') {
      navigate('/admin/overview');
    } else {
      setActiveRole('owner');
      navigate('/dashboard');
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-lavender-50 px-4 py-10 sm:px-6">
      <div className="w-full max-w-[440px]">
        <header className="mb-7 flex items-center justify-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-white shadow-sm">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight text-navy-900">AI Shop Manager</p>
            <p className="text-xs font-medium text-slate-500">Business operating system</p>
          </div>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-9">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
              {otpSent ? <ShieldCheck className="h-5 w-5" aria-hidden="true" /> : <Sparkles className="h-5 w-5" aria-hidden="true" />}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-navy-900">
              {otpSent ? 'Verify your mobile' : 'Welcome back'}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {otpSent ? `Enter the one-time code for +91 ${normalizedMobile}.` : 'Sign in with your registered mobile number.'}
            </p>
          </div>

          {!otpSent ? (
            <form className="space-y-5" onSubmit={sendOtp}>
              <div>
                <label htmlFor="login-mobile" className="mb-1.5 block text-sm font-medium text-slate-700">Mobile number</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                  <span className="pointer-events-none absolute left-10 top-1/2 -translate-y-1/2 border-r border-slate-200 pr-2 text-sm text-slate-500">+91</span>
                  <input
                    id="login-mobile"
                    name="mobile"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="Enter 10-digit number"
                    value={mobile}
                    onChange={(event) => setMobile(event.target.value.replace(/[^\d\s()-]/g, '').slice(0, 14))}
                    required
                    aria-describedby="demo-users"
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-[5.25rem] pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>
              <ReusableButton type="submit" size="lg" className="w-full">Send OTP</ReusableButton>
            </form>
          ) : (
            <form className="space-y-5" onSubmit={verifyOtp}>
              <div>
                <label htmlFor="login-otp" className="mb-1.5 block text-sm font-medium text-slate-700">One-time password</label>
                <input
                  id="login-otp"
                  name="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                  className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-center text-base font-semibold tracking-[0.35em] text-navy-900 placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <ReusableButton type="submit" size="lg" className="w-full">Verify OTP</ReusableButton>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <button type="button" onClick={changeMobile} className="inline-flex items-center gap-1 text-slate-500 hover:text-navy-900">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Change mobile number
                </button>
                <button type="button" onClick={resendOtp} className="font-medium text-indigo-600 hover:text-indigo-700">Resend OTP</button>
              </div>
            </form>
          )}

          {error && <p role="alert" className="mt-4 rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-800">{error}</p>}
          {notice && <p role="status" className="mt-4 rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-700">{notice}</p>}

          <div id="demo-users" className="mt-6 border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Quick Demo Login</p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <ReusableButton
                type="button"
                variant="secondary"
                size="sm"
                icon={Store}
                onClick={() => handleQuickDemoLogin('business')}
              >
                Business Demo
              </ReusableButton>
              <ReusableButton
                type="button"
                variant="primary"
                size="sm"
                icon={Shield}
                onClick={() => handleQuickDemoLogin('admin')}
              >
                Super Admin Demo
              </ReusableButton>
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Demo access · OTP {DEMO_OTP}</p>
            <ul className="mt-2 grid grid-cols-1 gap-x-4 gap-y-1 text-xs text-slate-500 sm:grid-cols-2">
              {Object.entries(DEMO_USERS).map(([number, demoUser]) => (
                <li key={number}><span className="font-medium text-slate-700">{demoUser.label}:</span> {number}</li>
              ))}
            </ul>
            <p className="mt-3 text-center text-[11px] leading-4 text-slate-400">Mock authentication only. No SMS, backend, API or database is connected.</p>
          </div>
        </section>
        <p className="mt-6 text-center text-xs text-slate-400">© 2026 AI Shop Manager</p>
      </div>
    </main>
  );
}
