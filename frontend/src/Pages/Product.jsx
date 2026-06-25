import { useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ShopContext } from '../Context/ShopContext';
import RelatedProducts from '../Components/RelatedProducts';
import { BadgeCheck, Heart, PackagePlus, RotateCcw, ShieldCheck, Star } from 'lucide-react';

const Product = () => {
  const { productId } = useParams();
  const { products, currency, addToCart, addToWishlist } = useContext(ShopContext);
  const [productsData, setProductsData] = useState(false);
  const [image, setImage] = useState('');
  const [size, setSize] = useState('');

  const fetchProductsData = () => {
    products.map((product) => {
      if (product._id === productId) {
        setProductsData(product);
        setImage(product.image[0]);
        return null;
      }
    });
  };

  useEffect(() => {
    fetchProductsData();
  }, [productId, products]);

  return productsData ? (
    <div className='pt-10 opacity-100 transition-opacity duration-500'>
      <div className='grid gap-8 rounded-lg border border-[#d9e2ef] bg-white p-4 shadow-xl lg:grid-cols-[1.05fr_0.95fr] lg:p-6'>
        <div className='flex flex-col-reverse gap-3 sm:flex-row'>
          <div className='flex w-full justify-between gap-3 overflow-x-auto sm:w-[18%] sm:flex-col sm:justify-normal sm:overflow-y-auto'>
            {productsData.image.map((item, index) => (
              <img
                key={index}
                src={item}
                alt='product'
                onClick={() => setImage(item)}
                className={`w-[24%] flex-shrink-0 cursor-pointer rounded-lg border object-cover transition sm:w-full ${
                  image === item ? 'border-[#2457ff] p-1' : 'border-[#d9e2ef]'
                }`}
              />
            ))}
          </div>

          <div className='w-full overflow-hidden rounded-lg bg-[#eef3ff] sm:w-[82%]'>
            <img
              src={image}
              alt='product'
              className='h-full min-h-[420px] w-full object-cover'
            />
          </div>
        </div>

        <div className='flex flex-col justify-center'>
          <p className='eyebrow'>Style detail</p>
          <h1 className='mt-4 text-4xl font-black leading-tight text-[#101828]'>
            {productsData.name}
          </h1>

          <div className='mt-4 flex items-center gap-2'>
            {[1, 2, 3, 4].map((rating) => (
              <Star key={rating} size={17} className='fill-[#f5a524] text-[#f5a524]' />
            ))}
            <Star size={17} className='text-[#d9e2ef]' />
            <p className='pl-2 text-sm font-semibold text-[#667085]'>(122 reviews)</p>
          </div>

          <p className='mt-6 text-4xl font-black text-[#101828]'>
            {currency}
            {productsData.price}
          </p>
          <p className='mt-5 max-w-xl text-base leading-8 text-[#667085]'>
            {productsData.description}
          </p>

          <div className='my-8 flex flex-col gap-4'>
            <p className='text-sm font-black uppercase text-[#101828]'>Select Size</p>
            <div className='flex flex-wrap gap-2'>
              {productsData.sizes.map((item, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setSize(item);
                  }}
                  className={`flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-md border px-3 text-sm font-black transition
                  ${item === size ? 'border-[#2457ff] bg-[#eef3ff] text-[#2457ff]' : 'border-[#d9e2ef] bg-white text-[#667085]'}
                  `}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className='flex flex-col gap-3 sm:flex-row'>
            <button
              onClick={() => addToCart(productsData._id, size)}
              className='button-primary w-full px-8 sm:w-fit'
            >
              <PackagePlus size={18} />
              Add to cart
            </button>
            <button
              onClick={() => {
                const variant = productsData.variants?.find((item) => item.size === size);
                addToWishlist(productsData._id, variant?.id || null);
              }}
              className='button-secondary w-full px-8 sm:w-fit'
            >
              <Heart size={18} />
              Save
            </button>
          </div>

          <div className='mt-8 grid gap-3 sm:grid-cols-3'>
            <p className='chip'><BadgeCheck size={15} /> Original</p>
            <p className='chip'><ShieldCheck size={15} /> Free over $49</p>
            <p className='chip'><RotateCcw size={15} /> 7-day returns</p>
          </div>
        </div>
      </div>

      <div className='mt-10 rounded-lg border border-[#d9e2ef] bg-white p-5 shadow-sm'>
        <div className='flex'>
          <b className='rounded-l-md border border-[#d9e2ef] bg-[#101828] px-5 py-3 text-sm text-white'>
            Description
          </b>
          <p className='rounded-r-md border border-l-0 border-[#d9e2ef] px-5 py-3 text-sm font-semibold text-[#667085]'>
            Reviews (122)
          </p>
        </div>

        <div className='mt-5 flex flex-col gap-4 text-sm leading-7 text-[#667085]'>
          <p>
            An e-commerce website is an online platform that facilitates the
            buying and selling of products or services over the internet. It
            serves as a virtual marketplace where businesses and individuals
            showcase their products, interact with customers, and conduct
            transactions without the need for a physical presence. E-commerce
            websites have goned immense popularity due to their convenience,
            accessibility, and the global reach they offer.
          </p>
          <p>
            E-commerce websites typically display products or services along
            with detailed descriptions, images, prices, and available
            variations such as sizes and colors. Each product usually has its own
            dedicated page with relevant information.
          </p>
        </div>
      </div>

      {/* ----------------------  Display Products  Products ----------------------*/}

      <RelatedProducts
        category={productsData.category}
        subCategory={productsData.subCategory}
      />
    </div>
  ) : (
    <div className='opacity-0'></div>
  );
};

export default Product;
