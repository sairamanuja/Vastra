import { ShopContext } from '../Context/ShopContext';
import { useContext, useEffect, useState } from 'react';
import Title from './Title';
import ProductdItem from './ProductItem';

const RelatedProducts = ({ category, subCategory }) => {
  const { products } = useContext(ShopContext);

  const [relatedProd, setRelatedProd] = useState([]);

  useEffect(() => {
    if (products.length > 0) {
      let productsCopy = [...products];

      productsCopy = productsCopy.filter(
        (product) =>
          product.category === category && product.subCategory === subCategory
      );

      setRelatedProd(productsCopy.slice(0, 5));
    }
  }, [products, category, subCategory]);

  return (
    <div className='my-24'>
      <div className='mb-8 text-center'>
        <p className='eyebrow justify-center'>Complete the look</p>
        <div className='mt-3'>
        <Title text1={'RELATED'} text2={'PRODUCTS'} />
        </div>
      </div>

      <div className='grid grid-cols-2 gap-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'>
        {relatedProd.map((item, index) => (
          <ProductdItem
            key={index}
            id={item._id}
            name={item.name}
            price={item.price}
            image={item.image}
            className='cursor-pointer w-[24%]  sm:w-full sm:mb-3 flex-shrink-0  object-cover'
          />
        ))}
      </div>
    </div>
  );
};

export default RelatedProducts;
