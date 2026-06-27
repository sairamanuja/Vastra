import { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../Context/ShopContext';
import Title from '../Components/Title';
import CartTotal from '../Components/CartTotal';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';

const Cart = () => {
  const { products, currency, cartItems, updateQuantity, navigate } =
    useContext(ShopContext);
  const [cartData, setCartData] = useState([]);

  useEffect(() => {
    if (products.length > 0) {
      let tempData = [];
      for (const item in cartItems) {
        for (const size in cartItems[item]) {
          if (cartItems[item][size] > 0) {
            tempData.push({
              _id: item,
              size: size,
              quantity: cartItems[item][size],
            });
          }
        }
      }
      setCartData(tempData);
    }
  }, [cartItems, products]);

  return (
    <div className='pt-10'>
      <div className='mb-8 rounded-lg border border-[#d9e2ef] bg-white p-6 shadow-xl'>
        <p className='eyebrow'>Your wardrobe edit</p>
        <div className='mt-3 flex flex-col justify-between gap-4 md:flex-row md:items-end'>
          <div>
        <Title text1={'YOUR'} text2={'CART'} />
            <p className='mt-3 text-sm leading-7 text-[#667085]'>
              Review sizes, quantities, and delivery before moving into checkout.
            </p>
          </div>
          <p className='chip w-fit'>
            <ShoppingBag size={15} />
            {cartData.length} styles
          </p>
        </div>
      </div>

      <div className='grid gap-8 lg:grid-cols-[1fr_400px]'>
      <div className='space-y-4'>
        {cartData.length === 0 && (
          <div className='rounded-lg border border-dashed border-[#b8c4d6] bg-white p-10 text-center'>
            <p className='text-xl font-black text-[#101828]'>Your bag is empty</p>
            <p className='mt-2 text-sm text-[#667085]'>Add a few pieces from the collection to start checkout.</p>
            <button onClick={() => navigate('/collection')} className='button-primary mt-6 px-6'>
              Browse collection
            </button>
          </div>
        )}
        {cartData.map((item, index) => {
          const productsData = products.find(
            (product) => product._id === item._id
          );

          // Skip rendering this item if we can't find the product data
          if (!productsData) {
            return null;
          }

          return (
            <div
              key={index}
              className='grid gap-4 rounded-lg border border-[#d9e2ef] bg-white p-4 shadow-sm sm:grid-cols-[1fr_auto] sm:items-center'
            >
              <div className='flex items-start gap-4'>
                <img
                  src={productsData.image[0]}
                  alt={productsData.name}
                  className='h-28 w-24 rounded-lg object-cover sm:h-32 sm:w-28'
                />
                <div>
                  <p className='text-base font-black text-[#101828] sm:text-lg'>
                    {productsData.name}
                  </p>

                  <div className='mt-3 flex flex-wrap items-center gap-3 text-sm font-semibold text-[#667085]'>
                    <p className='font-black text-[#101828]'>
                      {currency}
                      {productsData.price}
                    </p>
                    <p className='chip !py-1.5'>
                      Size {item.size}
                    </p>
                  </div>
                </div>
              </div>

              <div className='flex items-center justify-between gap-3 sm:justify-end'>
                <div className='flex items-center rounded-lg border border-[#d9e2ef] bg-[#f6f8fb] p-1'>
                  <button
                    type='button'
                    onClick={() =>
                      updateQuantity(item._id, item.size, Math.max(0, item.quantity - 1))
                    }
                    className='icon-button !h-9 !w-9 !border-0 !bg-white'
                    aria-label='Decrease quantity'
                  >
                    <Minus size={15} />
                  </button>
                  <input
                    onChange={(e) => {
                      e.target.value === '' || e.target.value < 0
                        ? null
                        : updateQuantity(
                            item._id,
                            item.size,
                            Number(e.target.value)
                          );
                    }}
                    className='h-9 w-12 bg-transparent text-center text-sm font-black outline-none'
                    type='number'
                    min={1}
                    value={item.quantity}
                    readOnly
                  />
                  <button
                    type='button'
                    onClick={() => updateQuantity(item._id, item.size, item.quantity + 1)}
                    className='icon-button !h-9 !w-9 !border-0 !bg-white'
                    aria-label='Increase quantity'
                  >
                    <Plus size={15} />
                  </button>
                </div>
                <button
                  type='button'
                  onClick={() => updateQuantity(item._id, item.size, 0)}
                  className='icon-button text-[#e5484d]'
                  aria-label='Remove item'
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <aside className='lg:sticky lg:top-28 lg:h-fit'>
          <CartTotal />

          <div className='mt-4'>
            <button
              disabled={cartData.length === 0}
              onClick={() => {
                navigate('/place-order');
              }}
              className='button-primary w-full px-8 disabled:cursor-not-allowed disabled:opacity-50'
            >
              Proceed to checkout
              <ArrowRight size={18} />
            </button>
          </div>
      </aside>
      </div>
    </div>
  );
};

export default Cart;
