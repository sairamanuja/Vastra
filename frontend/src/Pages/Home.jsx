import BestSeller from '../Components/BestSeller';
import Hero from '../Components/Hero';
import LatestCollection from '../Components/LatestCollection';
import NewsLetterBox from '../Components/NewsLetterBox';
import OurPolicies from '../Components/OurPolicies';
import { assets, products as editorialProducts } from '../assets/assets';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

const Home = () => {
  const edits = [
    {
      label: '01',
      title: 'Tailored calm',
      copy: 'Quiet separates, clean necklines, and office-to-evening ease.',
      image: editorialProducts[20]?.image[0] || assets.about_img,
    },
    {
      label: '02',
      title: 'Street soft',
      copy: 'Tees, denim layers, and off-duty silhouettes with movement.',
      image: editorialProducts[1]?.image[0] || assets.hero_img,
    },
    {
      label: '03',
      title: 'Small drama',
      copy: 'A little texture, a better jacket, a stronger exit.',
      image: editorialProducts[34]?.image[0] || assets.contact_img,
    },
  ];

  return (
    <div>
      <div className='relative left-1/2 w-screen -translate-x-1/2'>
        <Hero />
      </div>

      <section className='my-20 grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-end'>
        <div>
          <p className='eyebrow'>The shopping floor</p>
          <h2 className='mt-4 max-w-xl text-5xl font-black leading-[0.98] text-[#101828] sm:text-6xl'>
            No aisles. Just a point of view.
          </h2>
          <p className='mt-5 max-w-lg text-base font-semibold leading-8 text-[#667085]'>
            Instead of category clutter, Vastra opens with edited moods,
            product-led stories, and quick paths to the pieces people actually
            came to find.
          </p>
          <Link to='/collection' className='button-primary mt-7 px-6'>
            Enter collection
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className='grid gap-3 border-y border-[#e6d3d0] py-3'>
          {['New arrivals', 'Topwear', 'Bottomwear', 'Winter layers', 'Best sellers'].map(
            (item, index) => (
              <Link
                to='/collection'
                key={item}
                className='group grid grid-cols-[44px_1fr_auto] items-center border-b border-[#f0e5e1] py-4 last:border-b-0'
              >
                <span className='text-xs font-black text-[#98a2b3]'>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className='text-2xl font-black text-[#101828] transition group-hover:translate-x-2'>
                  {item}
                </span>
                <span className='flex size-9 items-center justify-center rounded-full border border-[#e6d3d0] bg-white text-[#b65b6b] transition group-hover:border-[#101828] group-hover:bg-[#101828] group-hover:text-white'>
                  <ArrowUpRight size={18} />
                </span>
              </Link>
            )
          )}
        </div>
      </section>

      <section className='my-20'>
        <div className='mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end'>
          <div>
            <p className='eyebrow'>Mood rail</p>
            <h2 className='mt-3 text-4xl font-black text-[#101828] sm:text-5xl'>
              Shop the day in three moves.
            </h2>
          </div>
          <Link to='/collection' className='button-secondary w-fit px-5'>
            View all edits
            <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className='grid gap-0 overflow-hidden border border-[#e6d3d0] bg-white lg:grid-cols-3'>
          {edits.map((edit) => (
            <Link
              to='/collection'
              key={edit.title}
              className='group grid min-h-[520px] border-b border-[#e6d3d0] lg:border-b-0 lg:border-r lg:last:border-r-0'
            >
              <div className='relative min-h-[360px] overflow-hidden bg-[#101828]'>
                <img
                  src={edit.image}
                  alt={edit.title}
                  className='absolute inset-0 h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-105'
                />
                <div className='absolute inset-0 bg-gradient-to-t from-[#101828]/80 via-transparent to-transparent' />
                <span className='absolute left-5 top-5 text-sm font-black text-white/80'>
                  {edit.label}
                </span>
              </div>
              <div className='flex min-h-40 flex-col justify-between p-6'>
                <div>
                  <p className='text-3xl font-black text-[#101828]'>{edit.title}</p>
                  <p className='mt-2 max-w-xs text-sm font-semibold leading-6 text-[#667085]'>
                  {edit.copy}
                </p>
                </div>
                <span className='mt-5 inline-flex items-center gap-2 text-sm font-black text-[#b65b6b] transition group-hover:text-[#101828]'>
                  Open edit
                  <ArrowUpRight size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <LatestCollection />
      <BestSeller />
      <OurPolicies />
      <NewsLetterBox />
    </div>
  );
};

export default Home;
