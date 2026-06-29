import { assets } from '../assets/assets';
import NewsLetterBox from '../Components/NewsLetterBox';
import Title from '../Components/Title';
import { Award, Gem, HeartHandshake } from 'lucide-react';

const About = () => {
  return (
    <div className='pt-10'>
      <div className='text-center'>
        <p className='eyebrow justify-center'>Built for trust</p>
        <div className='mt-3'>
        <Title text1={'ABOUT'} text2={'US'} />
        </div>
      </div>

      <div className='my-10 grid items-center gap-10 rounded-lg border border-[#d9e2ef] bg-white p-5 shadow-xl md:grid-cols-[0.9fr_1.1fr] md:p-8'>
        <img
          src={assets.about_img}
          alt='Vastra studio collection'
          className='h-full min-h-[360px] w-full rounded-lg object-cover'
        />

        <div className='flex flex-col justify-center gap-6 text-[#667085]'>
          <h1 className='text-4xl font-black leading-tight text-[#101828]'>
            A sharper way to shop everyday fashion.
          </h1>
          <p className='leading-8'>
            Vastra was born out of a passion for innovation and a desire to
            revolutionize the way people shop online. Our journey began with a
            simple idea to provide a platform where customers can easily
            discover, explore, and purchase a wide range of products from the
            comfort of their homes.
          </p>
          <p className='leading-8'>
            Since our inception, we&apos;ve worked firelessly to curate a
            diverse selection of high-quality products that cater to every taste
            and preference. From fashion and beauty to electronics and home
            essentials, we offer an extensive collection sourced from frusted
            brands and suppliers.
          </p>
          <div className='rounded-lg border border-[#d9e2ef] bg-[#f6f8fb] p-5'>
            <b className='text-[#101828]'>Our Mission</b>
            <p className='mt-2 leading-8'>
            Our mission at Vastra is to empower customers with
            choice, convenience, and confidence. We`\re dedicated to providing a
            seamless shopping experience that exceeds expectations, from
            browsing and ordering to delivery and beyond.
          </p>
          </div>
        </div>
      </div>

      <div className='py-4'>
        <Title text1={'WHY'} text2={'CHOOSE US'} />
      </div>

      <div className='mb-20 grid gap-4 text-sm md:grid-cols-3'>
        <div className='surface-panel rounded-lg p-6'>
          <Award className='text-[#2457ff]' />
          <b className='mt-5 block text-[#101828]'>Quality Assurance</b>
          <p className='mt-3 leading-7 text-[#667085]'>
            We take pride in offering only the highest quality products that
            meet our stringent standards for durability, performance, and value.
          </p>
        </div>
        <div className='surface-panel rounded-lg p-6'>
          <Gem className='text-[#13a38b]' />
          <b className='mt-5 block text-[#101828]'>Convenience</b>
          <p className='mt-3 leading-7 text-[#667085]'>
            Our user-friendly website and mobile app make it easy to browse,
            compare, and purchase products on the go.
          </p>
        </div>
        <div className='surface-panel rounded-lg p-6'>
          <HeartHandshake className='text-[#ff6b4a]' />
          <b className='mt-5 block text-[#101828]'>Exceptional Service</b>
          <p className='mt-3 leading-7 text-[#667085]'>
            Our dedicated team of customer service representatives is available
            around the clock to assist you with any queries or concerns you may
            have.{' '}
          </p>
        </div>
      </div>

      <NewsLetterBox />
    </div>
  );
};

export default About;
