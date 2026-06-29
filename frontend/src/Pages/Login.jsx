import { createElement, useContext, useEffect, useState } from 'react';
import { ShopContext } from '../Context/ShopContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import { assets } from '../assets/assets';
import {
  ArrowRight,
  BadgeCheck,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { signInWithPopup } from 'firebase/auth';
import {
  firebaseAuth,
  googleProvider,
  isFirebaseConfigured,
} from '../lib/firebase';

const Login = () => {
  const { token, setToken, navigate, backendUrl } = useContext(ShopContext);
  const [currentState, setCurrentState] = useState('Login');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    terms: false,
  });

  const setField = (field, value) => {
    setFormData((data) => ({ ...data, [field]: value }));
  };

  const persistSession = (authToken) => {
    setToken(authToken);
    localStorage.setItem('token', authToken);
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (currentState === 'Sign Up') {
        if (formData.password !== formData.confirmPassword) {
          toast.error('Passwords do not match.');
          return;
        }
        if (!formData.terms) {
          toast.error('Please accept the member terms to continue.');
          return;
        }

        const response = await axios.post(`${backendUrl}/api/user/register`, {
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          password: formData.password,
        });

        if (response.data.success) {
          persistSession(response.data.data.token);
          toast.success('Account created successfully.');
        } else {
          toast.error(response.data.message);
        }
      } else {
        const response = await axios.post(`${backendUrl}/api/user/login`, {
          email: formData.email,
          password: formData.password,
        });
        if (response.data.success) {
          persistSession(response.data.data.token);
          toast.success('Signed in successfully.');
        } else {
          toast.error(response.data.message);
        }
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const onGoogleLogin = async () => {
    if (!isFirebaseConfigured || !firebaseAuth) {
      toast.error('Firebase Google login is not configured yet.');
      return;
    }

    setIsGoogleSubmitting(true);
    try {
      const result = await signInWithPopup(firebaseAuth, googleProvider);
      const idToken = await result.user.getIdToken();
      const response = await axios.post(`${backendUrl}/api/user/google`, { idToken });

      if (response.data.success) {
        persistSession(response.data.data.token);
        toast.success('Signed in with Google.');
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message || 'Google sign-in failed.');
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  useEffect(() => {
    if (token) navigate('/');
  }, [token]);

  const isSignup = currentState === 'Sign Up';

  return (
    <section className='relative left-1/2 w-screen -translate-x-1/2 overflow-hidden bg-[#fffaf7]'>
      <div className='grid min-h-[calc(100vh-106px)] lg:grid-cols-[1.03fr_0.97fr]'>
        <div className='relative hidden min-h-full overflow-hidden lg:block'>
          <img
            src={assets.about_img}
            alt='Vastra member styling'
            className='absolute inset-0 h-full w-full object-cover object-center'
          />
          <div className='absolute inset-0 bg-[linear-gradient(90deg,rgba(16,24,40,0.86)_0%,rgba(16,24,40,0.64)_48%,rgba(16,24,40,0.38)_100%)]' />
          <div className='relative z-10 flex min-h-full flex-col justify-between px-12 py-12 xl:px-16'>
            <div>
              <p className='inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-white/72'>
                <span className='h-px w-8 bg-[#d98b98]' />
                Vastra member access
              </p>
              <h1 className='mt-5 max-w-3xl text-6xl font-black leading-[0.96] text-white xl:text-7xl'>
                Your wardrobe, orders, and saved pieces in one place.
              </h1>
              <p className='mt-6 max-w-xl text-base font-semibold leading-8 text-white/72'>
                Create your account to save wishlist edits, reusable delivery
                addresses, and checkout details for every new drop.
              </p>
            </div>

            <div className='grid max-w-3xl border-y border-white/16 sm:grid-cols-3 sm:divide-x sm:divide-white/16'>
              {[
                [Sparkles, 'Early edits'],
                [BadgeCheck, 'Verified orders'],
                [LockKeyhole, 'Secure login'],
              ].map(([icon, label]) => (
                <div key={label} className='flex items-center gap-3 py-5 sm:px-5 first:sm:pl-0'>
                  <span className='flex size-10 items-center justify-center rounded-full bg-white text-[#101828]'>
                    {createElement(icon, { size: 18 })}
                  </span>
                  <p className='text-sm font-black text-white'>{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className='flex min-h-[calc(100vh-106px)] items-center justify-center px-5 py-10 sm:px-8 lg:px-12'>
          <form onSubmit={onSubmitHandler} className='w-full max-w-xl'>
            <div className='mb-8 lg:hidden'>
              <p className='eyebrow'>Vastra member access</p>
              <h1 className='mt-4 text-4xl font-black leading-tight text-[#101828]'>
                Your wardrobe, orders, and saved pieces in one place.
              </h1>
            </div>

            <div className='mb-7 grid grid-cols-2 rounded-lg border border-[#eadbd6] bg-white p-1 shadow-sm'>
              {[
                ['Login', 'Sign in'],
                ['Sign Up', 'Create account'],
              ].map(([state, label]) => (
                <button
                  key={state}
                  type='button'
                  onClick={() => setCurrentState(state)}
                  className={`min-h-11 rounded-md text-sm font-black transition ${
                    currentState === state
                      ? 'bg-[#101828] text-white shadow-md'
                      : 'text-[#667085] hover:text-[#101828]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div>
              <p className='eyebrow'>{isSignup ? 'Join Vastra' : 'Welcome back'}</p>
              <h2 className='mt-3 text-4xl font-black text-[#101828]'>
                {isSignup ? 'Create your account' : 'Sign in'}
              </h2>
              <p className='mt-3 text-sm font-semibold leading-7 text-[#667085]'>
                {isSignup
                  ? 'Add your essentials once so checkout, addresses, orders, and wishlist stay connected.'
                  : 'Access saved bags, orders, wishlist, and faster checkout.'}
              </p>
            </div>

            <button
              type='button'
              onClick={onGoogleLogin}
              disabled={isGoogleSubmitting}
              className='mt-7 flex min-h-13 w-full items-center justify-center gap-3 rounded-lg border border-[#d9e2ef] bg-white px-5 text-sm font-black text-[#101828] shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60'
            >
              <span className='flex size-7 items-center justify-center rounded-full bg-[#101828] text-sm font-black text-white'>
                G
              </span>
              {isGoogleSubmitting ? 'Connecting Google' : 'Continue with Google'}
            </button>

            <div className='my-6 flex items-center gap-3 text-xs font-black uppercase tracking-[0.18em] text-[#98a2b3]'>
              <span className='h-px flex-1 bg-[#eadbd6]' />
              or use email
              <span className='h-px flex-1 bg-[#eadbd6]' />
            </div>

            <div className='grid gap-4'>
              {isSignup && (
                <div className='grid gap-4 sm:grid-cols-2'>
                  <label className='field flex min-h-14 items-center gap-3 px-4'>
                    <UserRound size={18} className='text-[#b65b6b]' />
                    <input
                      onChange={(e) => setField('name', e.target.value)}
                      value={formData.name}
                      type='text'
                      className='w-full bg-transparent outline-none'
                      placeholder='Full name'
                      autoComplete='name'
                      required
                    />
                  </label>
                  <label className='field flex min-h-14 items-center gap-3 px-4'>
                    <Phone size={18} className='text-[#b65b6b]' />
                    <input
                      onChange={(e) => setField('phone', e.target.value)}
                      value={formData.phone}
                      type='tel'
                      className='w-full bg-transparent outline-none'
                      placeholder='Phone number'
                      autoComplete='tel'
                      required
                    />
                  </label>
                </div>
              )}

              <label className='field flex min-h-14 items-center gap-3 px-4'>
                <Mail size={18} className='text-[#b65b6b]' />
                <input
                  onChange={(e) => setField('email', e.target.value)}
                  value={formData.email}
                  type='email'
                  className='w-full bg-transparent outline-none'
                  placeholder='Email address'
                  autoComplete='email'
                  required
                />
              </label>

              <div className={`grid gap-4 ${isSignup ? 'sm:grid-cols-2' : ''}`}>
                <label className='field flex min-h-14 items-center gap-3 px-4'>
                  <LockKeyhole size={18} className='text-[#b65b6b]' />
                  <input
                    onChange={(e) => setField('password', e.target.value)}
                    value={formData.password}
                    type='password'
                    className='w-full bg-transparent outline-none'
                    placeholder='Password'
                    autoComplete={isSignup ? 'new-password' : 'current-password'}
                    minLength={6}
                    required
                  />
                </label>
                {isSignup && (
                  <label className='field flex min-h-14 items-center gap-3 px-4'>
                    <ShieldCheck size={18} className='text-[#b65b6b]' />
                    <input
                      onChange={(e) => setField('confirmPassword', e.target.value)}
                      value={formData.confirmPassword}
                      type='password'
                      className='w-full bg-transparent outline-none'
                      placeholder='Confirm password'
                      autoComplete='new-password'
                      minLength={6}
                      required
                    />
                  </label>
                )}
              </div>

              {isSignup && (
                <label className='flex items-start gap-3 rounded-lg border border-[#eadbd6] bg-white p-4 text-sm font-semibold leading-6 text-[#667085]'>
                  <input
                    type='checkbox'
                    checked={formData.terms}
                    onChange={(e) => setField('terms', e.target.checked)}
                    className='mt-1 accent-[#101828]'
                    required
                  />
                  <span>
                    I agree to receive account, order, and member access updates
                    for my Vastra profile.
                  </span>
                </label>
              )}

              <div className='flex w-full justify-between gap-4 text-sm font-semibold text-[#667085]'>
                <button type='button' className='hover:text-[#101828]'>
                  Forgot password?
                </button>
                <button
                  type='button'
                  onClick={() => setCurrentState(isSignup ? 'Login' : 'Sign Up')}
                  className='text-[#b65b6b] hover:text-[#101828]'
                >
                  {isSignup ? 'Login Here' : 'Create Account'}
                </button>
              </div>
              <button className='button-primary mt-2 min-h-14 w-full px-8' disabled={isSubmitting}>
                {isSubmitting ? 'Please wait' : isSignup ? 'Create Account' : 'Sign In'}
                <ArrowRight size={18} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Login;
