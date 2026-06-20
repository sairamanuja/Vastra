import { createElement } from 'react';
import { Heart, Home, MapPin, PackageCheck, UserRound } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const customerLinks = [
  { to: '/account', label: 'Overview', Icon: Home },
  { to: '/profile', label: 'Profile', Icon: UserRound },
  { to: '/addresses', label: 'Addresses', Icon: MapPin },
  { to: '/wishlist', label: 'Wishlist', Icon: Heart },
  { to: '/orders', label: 'Orders', Icon: PackageCheck },
];

export const CustomerHeader = ({ eyebrow, title, description, meta, action }) => (
  <section className='mb-6 rounded-lg border border-[#d9e2ef] bg-white p-5 shadow-xl sm:p-6'>
    <p className='eyebrow'>{eyebrow}</p>
    <div className='mt-3 grid gap-4 md:grid-cols-[1fr_auto] md:items-end'>
      <div className='min-w-0'>
        <h1 className='text-3xl font-black leading-tight text-[#101828] sm:text-4xl'>
          {title}
        </h1>
        <p className='mt-3 max-w-2xl text-sm font-semibold leading-7 text-[#667085]'>
          {description}
        </p>
      </div>
      <div className='flex flex-wrap items-center gap-2 md:justify-end'>
        {meta ? <p className='chip max-w-full truncate'>{meta}</p> : null}
        {action}
      </div>
    </div>
  </section>
);

export const CustomerHubNav = () => (
  <nav className='mb-6 overflow-x-auto rounded-lg border border-[#d9e2ef] bg-white p-2 shadow-sm'>
    <div className='flex min-w-max gap-2'>
      {customerLinks.map(({ to, label, Icon: icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex min-h-11 items-center gap-2 rounded-md px-4 text-sm font-black transition ${
              isActive
                ? 'bg-[#101828] text-white shadow-md'
                : 'text-[#667085] hover:bg-[#f6f8fb] hover:text-[#101828]'
            }`
          }
        >
          {createElement(icon, { size: 16 })}
          {label}
        </NavLink>
      ))}
    </div>
  </nav>
);

export const CustomerPanel = ({ children, className = '' }) => (
  <section className={`rounded-lg border border-[#d9e2ef] bg-white p-5 shadow-sm sm:p-6 ${className}`}>
    {children}
  </section>
);

export const PanelTitle = ({ icon, tint = 'rose', title, subtitle }) => {
  const tone = tint === 'green'
    ? 'bg-[#eef8f6] text-[#17b26a]'
    : tint === 'dark'
      ? 'bg-[#101828] text-white'
      : 'bg-[#fff4f2] text-[#b65b6b]';

  return (
    <div className='flex items-start gap-3'>
      <span className={`flex size-10 shrink-0 items-center justify-center rounded-md ${tone}`}>
        {createElement(icon, { size: 18 })}
      </span>
      <div className='min-w-0'>
        <p className='text-lg font-black text-[#101828]'>{title}</p>
        <p className='mt-1 text-sm font-semibold leading-6 text-[#667085]'>{subtitle}</p>
      </div>
    </div>
  );
};
