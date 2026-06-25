import { useContext } from 'react';
import { ShopContext } from '../Context/ShopContext';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Sparkles } from 'lucide-react';

const ProductItem = ({ id, image, name, price }) => {
  const { currency } = useContext(ShopContext);

  return (
    <Link to={`/product/${id}`} className='block text-gray-800'>
      <div className='product-card group overflow-hidden p-3'>
        <div className='relative aspect-[4/5] overflow-hidden rounded-lg bg-[#eef3ff]'>
          <img
            src={image[0]}
            alt={name}
            className='h-full w-full object-cover transition duration-500 group-hover:scale-105'
          />
          <div className='absolute left-3 top-3 chip !bg-white/90 !py-1.5 !text-[11px]'>
            <Sparkles size={13} />
            Curated
          </div>
          <div className='absolute right-3 top-3 icon-button !h-9 !w-9 opacity-0 transition group-hover:opacity-100'>
            <ArrowUpRight size={16} />
          </div>
        </div>
        <div className='flex items-start justify-between gap-4 pt-4'>
          <div className='min-w-0'>
            <p className='line-clamp-2 min-h-10 text-sm font-bold leading-5 text-[#111827]'>
              {name}
            </p>
            <p className='mt-1 text-xs font-semibold text-[#667085]'>
              Premium essentials
            </p>
          </div>
          <p className='shrink-0 rounded-md bg-[#101828] px-2.5 py-1.5 text-sm font-black text-white'>
            {currency}
            {price}
          </p>
        </div>
      </div>
    </Link>
  );
};

export default ProductItem;
