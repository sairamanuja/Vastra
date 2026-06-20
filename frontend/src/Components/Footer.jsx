import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import BrandLogo from './BrandLogo';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });
  };

  return (
    <footer className='border-t border-[#eadbd6] bg-[#fffaf7]'>
      <div className='premium-shell px-4 py-10 sm:px-6 lg:px-10'>
        <div className='grid gap-10 text-sm sm:grid-cols-[2fr_1fr_1fr]'>
          <div>
            <div className='mb-5'>
              <BrandLogo showSubline />
            </div>
            <p className='max-w-md leading-7 text-[#667085]'>
              Shop with Vastra and experience the convenience of online shopping
              like never before.
            </p>
          </div>

          <div>
            <p className='mb-5 text-sm font-black uppercase text-[#101828]'>Company</p>

            <ul className='flex flex-col gap-3 font-semibold text-[#667085]'>
              <li onClick={scrollToTop} className='flex cursor-pointer items-center gap-2 hover:text-[#b65b6b]'>
                Home
                <ArrowUpRight size={14} />
              </li>
              <li onClick={scrollToTop} className='flex cursor-pointer items-center gap-2 hover:text-[#b65b6b]'>
                About Us
                <ArrowUpRight size={14} />
              </li>
              <li onClick={scrollToTop} className='flex cursor-pointer items-center gap-2 hover:text-[#b65b6b]'>
                Delivery
                <ArrowUpRight size={14} />
              </li>
              <li onClick={scrollToTop} className='flex cursor-pointer items-center gap-2 hover:text-[#b65b6b]'>
                Privacy policy
                <ArrowUpRight size={14} />
              </li>
            </ul>
          </div>

          <div>
            <p className='mb-5 text-sm font-black uppercase text-[#101828]'>Get in touch</p>
            <ul className='flex flex-col gap-3 font-semibold text-[#667085]'>
              <li className='flex items-center gap-2'><Phone className='text-[#b65b6b]' size={15} /> +123 456 7890</li>
              <li className='flex items-center gap-2'><Mail className='text-[#b65b6b]' size={15} /> contact@vastra.com</li>
            </ul>
          </div>
        </div>
        <div>
          <hr className='mt-10 border-[#eadbd6]' />
          <p className='py-5 text-center text-sm font-semibold text-[#667085]'>
            Copyright 2025@ vastra.com - All Rights Reserved
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
