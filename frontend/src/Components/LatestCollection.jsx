import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../Context/ShopContext';
import ProductItem from '../Components/ProductItem';

const LatestCollection = () => {
  const { products } = useContext(ShopContext);
  const [latestProducts, setLatestProducts] = useState([]);

  useEffect(() => {
    const latest = products.slice(0, 10);
    setLatestProducts(latest);
  }, [products]);
  return (
    <section className='my-24'>
      <div className='mx-auto max-w-3xl py-8 text-center'>
        <p className='eyebrow justify-center'>Fresh arrivals</p>
        <h2 className='mt-3 text-3xl font-black text-[#101828] sm:text-4xl'>
          Latest collections
        </h2>
        <p className='m-auto mt-3 text-sm leading-7 text-[#667085] sm:text-base'>
          Discover our newest arrivals that blend style and comfort. Explore the
          latest trends in fashion, curated just for you.
        </p>
      </div>

      {latestProducts.length === 0 ? (
        <div className='rounded-lg border border-[#eadbd6] bg-[#fffaf7] p-8 text-center shadow-[0_18px_55px_rgba(16,24,40,0.06)]'>
          <p className='text-lg font-black text-[#101828]'>Catalog is syncing</p>
          <p className='mx-auto mt-2 max-w-xl text-sm leading-7 text-[#667085]'>
            Product cards will appear here once the catalog API is available.
            The editorial shopping experience above stays ready for browsing.
          </p>
        </div>
      ) : (
        <div className='grid grid-cols-2 gap-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'>
          {latestProducts.map((product) => (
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

export default LatestCollection;
