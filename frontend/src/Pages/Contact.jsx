import { assets } from '../assets/assets';
import NewsLetterBox from '../Components/NewsLetterBox';
import { Clock, Mail, MapPin, Navigation, Phone, Store } from 'lucide-react';

const Contact = () => {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });
  };
  return (
    <div className='pt-10'>
      <div className='text-center'>
        <p className='eyebrow justify-center'>Vastra stores</p>
        <h1 className='mt-3 text-3xl font-black text-[#101828] sm:text-4xl'>
          Visit the studio
        </h1>
        <p className='mx-auto mt-3 max-w-2xl text-sm font-semibold leading-7 text-[#667085] sm:text-base'>
          Try new arrivals, get fit guidance, and collect selected pieces from
          our flagship shopping floor.
        </p>
      </div>

      <div className='my-10 mb-20 grid items-center gap-8 rounded-lg border border-[#eadbd6] bg-white p-5 shadow-[0_24px_70px_rgba(16,24,40,0.08)] lg:grid-cols-[1fr_0.9fr] lg:p-8'>
        <img
          src={assets.contact_img}
          alt='Vastra store desk'
          className='h-full min-h-[380px] w-full rounded-lg object-cover'
        />

        <div className='flex flex-col items-start justify-center gap-5'>
          <h1 className='text-4xl font-black leading-tight text-[#101828]'>
            Come in for the edit, leave with the look.
          </h1>
          <div className='grid w-full gap-3'>
            <p className='flex items-start gap-3 rounded-lg border border-[#eadbd6] bg-[#fffaf7] p-4 text-[#667085]'>
              <MapPin className='mt-1 text-[#b65b6b]' size={20} />
              <span>
                Vastra Studio, 7298 King Lodge
                <br />
                North Elton, Illinois 78154
              </span>
            </p>

            <p className='flex items-center gap-3 rounded-lg border border-[#eadbd6] bg-white p-4 font-semibold text-[#101828]'>
              <Clock className='text-[#b65b6b]' size={20} />
              Open daily, 10:00 AM - 9:00 PM
            </p>
            <p className='flex items-center gap-3 rounded-lg border border-[#eadbd6] bg-white p-4 font-semibold text-[#101828]'>
              <Phone className='text-[#707762]' size={20} />
              +1 800 123 1234
            </p>
            <p className='flex items-center gap-3 rounded-lg border border-[#eadbd6] bg-white p-4 font-semibold text-[#101828]'>
              <Mail className='text-[#df806c]' size={20} />
              stores@vastra.com
            </p>
          </div>

          <p className='text-[#667085]'>
            Walk in for styling help, size exchanges, order pickup, and limited
            in-store edits.
          </p>

          <button
            className='button-primary px-6'
            onClick={scrollToTop}
          >
            <Navigation size={18} />
            Get directions
          </button>
        </div>
      </div>

      <div className='mb-20 grid gap-4 md:grid-cols-3'>
        {[
          ['Personal styling', 'One-on-one outfit guidance for workdays, weekends, and events.'],
          ['Pickup ready', 'Collect online orders and check fit before taking them home.'],
          ['Store exclusives', 'Small drops and seasonal edits selected for the studio floor.'],
        ].map(([title, copy]) => (
          <div key={title} className='rounded-lg border border-[#eadbd6] bg-[#fffaf7] p-6'>
            <Store className='text-[#b65b6b]' size={22} />
            <p className='mt-4 text-lg font-black text-[#101828]'>{title}</p>
            <p className='mt-2 text-sm font-semibold leading-6 text-[#667085]'>{copy}</p>
          </div>
        ))}
      </div>

      <NewsLetterBox />
    </div>
  );
};

export default Contact;
