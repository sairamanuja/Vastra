import { useContext, useEffect } from 'react';
import { Heart, Trash2 } from 'lucide-react';
import { ShopContext } from '../Context/ShopContext';
import ProductItem from '../Components/ProductItem';
import {
  CustomerHeader,
  CustomerHubNav,
  CustomerPanel,
} from '../Components/CustomerPage';

const Wishlist = () => {
  const {
    token,
    navigate,
    wishlist,
    getCustomerWishlist,
    removeFromWishlist,
  } = useContext(ShopContext);

  useEffect(() => {
    if (!token) navigate('/login');
  }, [token]);

  useEffect(() => {
    if (token) getCustomerWishlist();
  }, [token]);

  return (
    <div className='pt-10'>
      <CustomerHeader
        eyebrow='Wishlist'
        title='Saved pieces'
        description='A focused place for every product you saved while browsing.'
        meta={`${wishlist.length} saved`}
      />
      <CustomerHubNav />

      <CustomerPanel>
        {wishlist.length === 0 ? (
          <div className='rounded-lg border border-dashed border-[#b8c4d6] p-10 text-center'>
            <Heart className='mx-auto text-[#b65b6b]' size={34} />
            <p className='mt-4 text-xl font-black text-[#101828]'>No saved pieces yet.</p>
            <p className='mt-2 text-sm font-semibold text-[#667085]'>
              Save products from the detail page and they will appear here.
            </p>
            <button onClick={() => navigate('/collection')} className='button-primary mt-6 px-6'>
              Browse collection
            </button>
          </div>
        ) : (
          <div className='grid grid-cols-2 gap-4 gap-y-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'>
            {wishlist.map((item) => (
              <div key={item.id} className='relative'>
                <ProductItem
                  id={item.productId}
                  image={item.product.image}
                  name={item.product.name}
                  price={item.product.price}
                />
                <button
                  type='button'
                  onClick={() => removeFromWishlist(item.id)}
                  className='absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-md bg-white text-[#e5484d] shadow-lg transition hover:-translate-y-0.5'
                  aria-label='Remove from wishlist'
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </CustomerPanel>
    </div>
  );
};

export default Wishlist;
