import { useContext, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ShopContext } from '../Context/ShopContext';
import BrandLogo from './BrandLogo';
import {
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  LogOut,
  PackageCheck,
  Settings,
  Heart,
  MapPin,
} from 'lucide-react';

const Navbar = () => {
  const [visible, setVisible] = useState(false);
  const location = useLocation();
  const {
    setShowSearch,
    getCartCount,
    navigate,
    token,
    setToken,
    setCartItems,
    wishlist,
  } = useContext(ShopContext);

  const logout = () => {
    localStorage.removeItem('token');
    setToken('');
    setCartItems({});
    navigate('/login');
  };

  const openSearch = () => {
    setShowSearch(true);
    if (!location.pathname.includes('collection')) {
      navigate('/collection');
    }
  };

  useEffect(() => {
    setVisible(false);
  }, [location.pathname, location.hash]);

  return (
    <header className='sticky top-0 z-40 border-b border-[#d9e2ef]/80 bg-white/88 backdrop-blur-2xl'>
      <div className='hidden border-b border-[#edf1f7] bg-[#101828] px-4 py-2 text-center text-[11px] font-black uppercase tracking-[0.24em] text-white/80 md:block'>
        New season studio: everyday fits, occasion edits, and express dispatch
      </div>
      <nav className='premium-shell flex items-center justify-between px-4 py-4 sm:px-6 lg:px-10'>
        <div className='flex items-center gap-8'>
          <Link to='/' className='flex items-center gap-3'>
            <BrandLogo />
          </Link>

          <ul className='hidden items-center gap-6 text-sm font-black text-[#667085] md:flex'>
            <NavLink to='/' className='transition hover:text-[#101828]'>
              Home
              <hr className='hidden' />
            </NavLink>
            <NavLink to='/collection' className='transition hover:text-[#101828]'>
              New In
              <hr className='hidden' />
            </NavLink>
            <NavLink to='/about' className='transition hover:text-[#101828]'>
              The Edit
              <hr className='hidden' />
            </NavLink>
            <NavLink to='/contact' className='transition hover:text-[#101828]'>
              Stores
              <hr className='hidden' />
            </NavLink>
          </ul>
        </div>

        <div className='flex items-center gap-2'>
        <Link
          to='/collection'
          className='mr-2 hidden rounded-md bg-[#101828] px-4 py-2 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 sm:inline-flex'
        >
          Shop drop
        </Link>
        <button
          onClick={openSearch}
          className='icon-button'
          aria-label='Open search'
        >
          <Search size={18} />
        </button>

        <Link
          to={token ? '/wishlist' : '/login'}
          className='icon-button relative'
          aria-label='Wishlist'
        >
          <Heart size={18} />
          {token && wishlist.length > 0 && (
            <p className='absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#b65b6b] px-1 text-[10px] font-black text-white'>
              {wishlist.length}
            </p>
          )}
        </Link>

        <div className='group relative'>
          <button
            onClick={() => (token ? null : navigate('/login'))}
            className='icon-button'
            aria-label='Account'
          >
            <User size={18} />
          </button>
          {token && (
            <div className='dropdown-menu absolute right-0 hidden pt-3 group-hover:block'>
              <div className='w-48 rounded-lg border border-[#d9e2ef] bg-white p-2 text-sm font-semibold text-[#667085] shadow-xl'>
                <p
                  onClick={() => navigate('/account')}
                  className='flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 hover:bg-[#f6f8fb] hover:text-[#101828]'
                >
                  <Settings size={16} />
                  Account
                </p>
                <p
                  onClick={() => navigate('/profile')}
                  className='flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 hover:bg-[#f6f8fb] hover:text-[#101828]'
                >
                  <User size={16} />
                  Profile
                </p>
                <p
                  onClick={() => navigate('/addresses')}
                  className='flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 hover:bg-[#f6f8fb] hover:text-[#101828]'
                >
                  <MapPin size={16} />
                  Addresses
                </p>
                <p
                  onClick={() => navigate('/wishlist')}
                  className='flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 hover:bg-[#fff4f2] hover:text-[#b65b6b]'
                >
                  <Heart size={16} />
                  Wishlist
                </p>
                <p
                  onClick={() => navigate('/orders')}
                  className='flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 hover:bg-[#f6f8fb] hover:text-[#101828]'
                >
                  <PackageCheck size={16} />
                  Orders
                </p>
                <p
                  onClick={logout}
                  className='flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 hover:bg-[#fff4f2] hover:text-[#e5484d]'
                >
                  <LogOut size={16} />
                  Logout
                </p>
              </div>
            </div>
          )}
        </div>

        <Link to='/cart' className='icon-button relative'>
          <ShoppingBag size={18} />
          <p className='absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#ff6b4a] px-1 text-[10px] font-black text-white'>
            {getCartCount()}
          </p>
        </Link>

        <button
          className='icon-button md:!hidden'
          onClick={() => setVisible(!visible)}
          aria-label='Open menu'
        >
          <Menu size={18} />
        </button>
        </div>

      {visible && (
      <div
        className='fixed inset-0 z-[80] bg-[#101828]/35 backdrop-blur-[3px] md:!hidden'
        onClick={() => setVisible(false)}
      >
        <div
          className='fixed right-3 top-3 h-[calc(100dvh-24px)] w-[min(360px,calc(100vw-32px))] overflow-y-auto rounded-lg border border-[#d9e2ef] bg-white p-5 shadow-2xl'
          onClick={(event) => event.stopPropagation()}
        >
          <div
            onClick={() => {
              setVisible(false);
            }}
            className='mb-8 flex cursor-pointer items-center justify-between'
          >
            <BrandLogo size='sm' />
            <X size={22} />
          </div>

          <div className='space-y-5'>
          <div>
            <p className='mb-2 text-[11px] font-black uppercase tracking-[0.18em] text-[#98a2b3]'>
              Shop
            </p>
            <div className='space-y-2'>
          <NavLink
            onClick={() => {
              setVisible(false);
            }}
            className='block rounded-lg border border-[#d9e2ef] px-4 py-3 font-bold'
            to='/'
          >
            Home
          </NavLink>
          <NavLink
            onClick={() => {
              setVisible(false);
            }}
            className='block rounded-lg border border-[#d9e2ef] px-4 py-3 font-bold'
            to='/collection'
          >
            Collection
          </NavLink>
          <NavLink
            onClick={() => {
              setVisible(false);
            }}
            className='block rounded-lg border border-[#d9e2ef] px-4 py-3 font-bold'
            to='/about'
          >
            About
          </NavLink>
          <NavLink
            onClick={() => {
              setVisible(false);
            }}
            className='block rounded-lg border border-[#d9e2ef] px-4 py-3 font-bold'
            to='/contact'
          >
            Stores
          </NavLink>
            </div>
          </div>
          <div>
            <p className='mb-2 text-[11px] font-black uppercase tracking-[0.18em] text-[#98a2b3]'>
              Account
            </p>
            <div className='space-y-2'>
          <NavLink
            onClick={() => {
              setVisible(false);
            }}
            className='block rounded-lg border border-[#d9e2ef] px-4 py-3 font-bold'
            to={token ? '/account' : '/login'}
          >
            Overview
          </NavLink>
          <NavLink
            onClick={() => {
              setVisible(false);
            }}
            className='block rounded-lg border border-[#d9e2ef] px-4 py-3 font-bold'
            to={token ? '/wishlist' : '/login'}
          >
            Wishlist
          </NavLink>
          <NavLink
            onClick={() => {
              setVisible(false);
            }}
            className='block rounded-lg border border-[#d9e2ef] px-4 py-3 font-bold'
            to={token ? '/profile' : '/login'}
          >
            Profile
          </NavLink>
          <NavLink
            onClick={() => {
              setVisible(false);
            }}
            className='block rounded-lg border border-[#d9e2ef] px-4 py-3 font-bold'
            to={token ? '/addresses' : '/login'}
          >
            Addresses
          </NavLink>
          <NavLink
            onClick={() => {
              setVisible(false);
            }}
            className='block rounded-lg border border-[#d9e2ef] px-4 py-3 font-bold'
            to={token ? '/orders' : '/login'}
          >
            Orders
          </NavLink>
            </div>
          </div>
          </div>
        </div>
      </div>
      )}
      </nav>
    </header>
  );
};

export default Navbar;
