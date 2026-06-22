import { createElement } from 'react';
import { Headphones, RefreshCw, ShieldCheck } from 'lucide-react';

const OurPolicies = () => {
  const policies = [
    {
      icon: RefreshCw,
      title: 'Easy exchanges',
      copy: 'Hassle-free fit swaps for every order.',
    },
    {
      icon: ShieldCheck,
      title: '7-day returns',
      copy: 'Clear return windows and fast support.',
    },
    {
      icon: Headphones,
      title: 'Priority support',
      copy: 'Human help when your order needs attention.',
    },
  ];

  return (
    <section className='mt-20 grid gap-4 rounded-lg border border-[#eadbd6] bg-[#fffaf7] p-3 shadow-[0_24px_70px_rgba(16,24,40,0.08)] sm:grid-cols-3'>
      {policies.map(({ icon, title, copy }) => (
        <div
          key={title}
          className='rounded-lg border border-[#eadbd6] bg-white p-6 transition hover:-translate-y-1 hover:border-[#d9b9b2] hover:shadow-[0_18px_50px_rgba(16,24,40,0.08)]'
        >
          <span className='flex size-11 items-center justify-center rounded-full bg-[#101828] text-white'>
            {createElement(icon, { size: 22 })}
          </span>
          <p className='mt-5 text-lg font-black text-[#101828]'>{title}</p>
          <p className='mt-2 text-sm font-semibold leading-6 text-[#667085]'>{copy}</p>
        </div>
      ))}
    </section>
  );
};

export default OurPolicies;
