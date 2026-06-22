import { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../Context/ShopContext';
import ProductItem from './ProductItem';

const BestSeller = () => {
  const { products } = useContext(ShopContext);
  const [bestSeller, setBestSeller] = useState([]);

  useEffect(() => {
    if (products) {
      const bestProduct = products.filter((product) => product.bestseller);
      setBestSeller(bestProduct.slice(0, 5));
    }
  }, [products]);

  return (
    <section className='my-24'>
      <div className='mx-auto max-w-3xl py-8 text-center'>
        <p className='eyebrow justify-center'>Top performing edits</p>
        <h2 className='mt-3 text-3xl font-black text-[#101828] sm:text-4xl'>
          Best sellers
        </h2>
        <p className='m-auto mt-3 text-sm leading-7 text-[#667085] sm:text-base'>
          Our best-selling products that our customers cannot get enough of.
          Shop the most popular items from our store.
        </p>
      </div>

      {bestSeller.length === 0 ? (
        <div className='rounded-lg border border-[#eadbd6] bg-[#fffaf7] p-8 text-center shadow-[0_18px_55px_rgba(16,24,40,0.06)]'>
          <p className='text-lg font-black text-[#101828]'>Best sellers syncing</p>
          <p className='mx-auto mt-2 max-w-xl text-sm leading-7 text-[#667085]'>
            Bestseller products are pulled from your live catalog, so this
            section fills as soon as products are available.
          </p>
        </div>
      ) : (
        <div className='grid grid-cols-2 gap-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'>
          {bestSeller.map((product) => (
            <ProductItem
              key={product._id}
              id={product._id}
              image={product.image}
              name={product.name}
              price={product.price}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default BestSeller;
