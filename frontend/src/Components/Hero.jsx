import { assets } from '../assets/assets';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const Hero = () => {
  return (
    <section className='relative overflow-hidden bg-[#f7d8d3] text-[#101828]'>
      <div className='absolute inset-0'>
        <img
          src={assets.hero_img}
          alt='Vastra fashion editorial'
          className='h-full w-full object-cover object-[68%_center] opacity-100'
        />
        <div className='absolute inset-0 bg-[linear-gradient(90deg,rgba(255,250,247,0.98)_0%,rgba(255,250,247,0.92)_34%,rgba(255,250,247,0.46)_62%,rgba(255,250,247,0.08)_100%)]' />
        <div className='absolute inset-y-0 left-0 w-[58%] bg-[radial-gradient(circle_at_20%_30%,rgba(255,255,255,0.9),transparent_40%)]' />
      </div>

      <div className='relative mx-auto min-h-[680px] max-w-[1800px] px-5 py-8 sm:min-h-[760px] sm:px-8 lg:min-h-[780px] lg:px-12'>
        <div className='relative z-10 flex min-h-[700px] max-w-[760px] flex-col justify-between sm:min-h-[760px] lg:min-h-[800px] xl:max-w-[820px]'>
          <div className='flex items-center justify-between gap-3 text-xs font-black uppercase tracking-[0.22em] text-[#667085]'>
            <span>Vastra Studio / Drop 26</span>
            <span className='hidden sm:inline'>Women • Men • Kids</span>
          </div>

          <div className='py-10'>
            <p className='inline-flex items-center gap-2 rounded-full border border-[#e6d3d0] bg-white/80 px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-[#b65b6b] shadow-sm backdrop-blur'>
              <Sparkles size={15} />
              New season edit
            </p>
            <h1 className='mt-7 text-6xl font-black leading-[0.9] text-[#101828] sm:text-7xl lg:text-[104px] xl:text-[112px]'>
              Dress like the day has plans.
            </h1>
            <p className='mt-7 max-w-xl text-base font-semibold leading-8 text-[#667085] sm:text-lg'>
              A sharper shopping floor for polished essentials, expressive layers,
              and pieces that move from coffee runs to late plans without changing
              the mood.
            </p>
            <div className='mt-8 flex flex-col gap-3 sm:flex-row'>
              <Link
                to='/collection'
                className='inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-[#101828] px-6 font-black text-white shadow-2xl transition hover:-translate-y-0.5'
              >
                Shop the drop
                <ArrowRight size={18} />
              </Link>
              <Link
                to='/collection'
                className='inline-flex min-h-12 items-center justify-center rounded-md border border-[#eadbd6] bg-white/80 px-6 font-black text-[#101828] backdrop-blur transition hover:-translate-y-0.5'
              >
                Explore edits
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
