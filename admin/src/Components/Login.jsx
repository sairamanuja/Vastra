import { useState } from 'react';
import axios from 'axios';
import { backendUrl } from '../App';
import { toast } from 'react-toastify';
import {
  ArrowRight,
  Boxes,
  ChartNoAxesCombined,
  LockKeyhole,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { getErrorMessage } from '../lib/adminApi';
import { signInWithPopup } from 'firebase/auth';
import {
  firebaseAuth,
  googleProvider,
  isFirebaseConfigured,
} from '../lib/firebase';
import BrandLogo from './BrandLogo';

const Login = ({ setToken }) => {
  const [email, seteMail] = useState('');
  const [password, setPassword] = useState('');
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  const onSubmitHandler = async (e) => {
    try {
      e.preventDefault();

      const response = await axios.post(backendUrl + '/api/user/admin', {
        email,
        password,
      });
      const token = response.data.data.token;

      if (response.data.success) {
        setToken(token);
        toast.success('Login Successful!');
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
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
      const response = await axios.post(`${backendUrl}/api/user/admin/google`, { idToken });

      if (response.data.success) {
        setToken(response.data.data.token);
        toast.success('Admin login successful!');
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  return (
    <main className='admin-login-shell'>
      <section className='admin-login-story'>
        <div className='admin-login-story-content'>
          <div className='admin-login-brand'>
            <BrandLogo showSubline inverse />
          </div>
          <p className='admin-login-kicker'>Vastra retail HQ</p>
          <h1>Run the drop floor without losing the details.</h1>
          <p className='admin-login-copy'>
            Manage catalog, stock, fulfilment, offers, returns, and reviews from a
            focused workspace built for daily retail operations.
          </p>

          <div className='admin-login-metrics'>
            <div>
              <span>Live</span>
              <strong>Catalog</strong>
            </div>
            <div>
              <span>₹</span>
              <strong>INR ready</strong>
            </div>
            <div>
              <span>24h</span>
              <strong>Dispatch view</strong>
            </div>
          </div>

          <div className='admin-login-preview'>
            <div className='admin-login-preview-row'>
              <span><Boxes size={18} /></span>
              <div>
                <strong>Catalog studio</strong>
                <p>Create products, variants, pricing, and media.</p>
              </div>
            </div>
            <div className='admin-login-preview-row'>
              <span><Truck size={18} /></span>
              <div>
                <strong>Fulfilment queue</strong>
                <p>Track orders, shipments, returns, and refunds.</p>
              </div>
            </div>
            <div className='admin-login-preview-row'>
              <span><ChartNoAxesCombined size={18} /></span>
              <div>
                <strong>Retail signals</strong>
                <p>Watch bestseller movement and review status.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className='admin-login-auth'>
        <div className='admin-login-auth-card'>
          <p className='admin-login-kicker'>Admin sign in</p>
          <h2>Welcome back</h2>
          <p className='admin-login-auth-copy'>
            Continue with Google or use the admin password to enter the Vastra
            operations console.
          </p>

        <button
          type='button'
          onClick={onGoogleLogin}
          disabled={isGoogleSubmitting}
          className='admin-login-google'
        >
          <span>G</span>
          {isGoogleSubmitting ? 'Connecting Google' : 'Continue with Google'}
        </button>

        <div className='admin-login-divider'>
          <span />
          <small>or use password</small>
          <span />
        </div>

        <form onSubmit={onSubmitHandler}>
          <label className='admin-login-label'>
            Email address
            <input
              className='admin-field'
              type='email'
              placeholder='Enter your email address'
              required
              value={email}
              onChange={(e) => {
                seteMail(e.target.value);
              }}
            />
          </label>
          <label className='admin-login-label'>
            Password
            <input
              className='admin-field'
              type='password'
              placeholder='Enter your password please'
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
              }}
            />
          </label>

          <button
            className='admin-button admin-login-submit'
            type='submit'
          >
            Login
            <ArrowRight size={18} />
          </button>
        </form>

          <div className='admin-login-security'>
            <span><ShieldCheck size={16} /> Firebase verified</span>
            <span><LockKeyhole size={16} /> JWT protected</span>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Login;
