import { useContext, useState } from 'react';
import { ShopContext } from '../Context/ShopContext';
import Title from './Title';
import { BadgePercent, TicketPercent, Truck, X } from 'lucide-react';
import { toast } from 'react-toastify';

const money = (value) => Number(value || 0).toFixed(2);

const CartTotal = () => {
  const {
    currency,
    delivery_fee,
    getCartAmount,
    checkoutQuote,
    applyCoupon,
    removeCoupon,
    token,
  } = useContext(ShopContext);
  const [couponCode, setCouponCode] = useState('');
  const [isApplying, setIsApplying] = useState(false);

  const subtotal = checkoutQuote?.subtotal ?? getCartAmount();
  const hasItems = subtotal > 0;
  const deliveryFee = hasItems ? checkoutQuote?.deliveryFee ?? delivery_fee : 0;
  const discount = hasItems ? checkoutQuote?.discount ?? 0 : 0;
  const total = hasItems ? checkoutQuote?.total ?? subtotal + deliveryFee : 0;

  const onApplyCoupon = async (event) => {
    event.preventDefault();
    if (!couponCode.trim()) return;

    setIsApplying(true);
    try {
      await applyCoupon(couponCode);
      setCouponCode('');
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || 'Coupon could not be applied.');
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div className='w-full rounded-lg border border-[#d9e2ef] bg-white p-5 shadow-xl'>
      <Title text1='CART' text2='TOTAL' />

      <div className='mt-5 flex flex-col gap-3 text-sm font-semibold text-[#667085]'>
        <div className='flex justify-between rounded-md bg-[#f6f8fb] px-4 py-3'>
          <p>Subtotal</p>
          <p className='text-[#101828]'>
            {currency}
            {money(subtotal)}
          </p>
        </div>
        <div className='flex justify-between rounded-md bg-[#f6f8fb] px-4 py-3'>
          <p className='flex items-center gap-2'>
            <Truck size={16} />
            Shipping fee
          </p>
          <p className='text-[#101828]'>
            {currency}
            {money(deliveryFee)}
          </p>
        </div>
        {discount > 0 && (
          <div className='flex justify-between rounded-md bg-[#fff4f2] px-4 py-3 text-[#b65b6b]'>
            <p className='flex items-center gap-2'>
              <TicketPercent size={16} />
              Discount
            </p>
            <p>
              -{currency}
              {money(discount)}
            </p>
          </div>
        )}

        <form onSubmit={onApplyCoupon} className='grid grid-cols-[1fr_auto] gap-2'>
          <input
            className='field !min-h-11'
            placeholder='Coupon code'
            value={couponCode}
            onChange={(event) => setCouponCode(event.target.value)}
            disabled={!token}
          />
          <button className='button-secondary px-4' disabled={!token || isApplying}>
            {isApplying ? 'Apply' : 'Apply'}
          </button>
        </form>

        {checkoutQuote?.coupon && (
          <button
            type='button'
            onClick={removeCoupon}
            className='flex items-center justify-between rounded-md border border-[#eadbd6] bg-[#fffaf7] px-4 py-3 text-left text-[#b65b6b]'
          >
            <span className='font-black'>{checkoutQuote.coupon.code}</span>
            <X size={16} />
          </button>
        )}

        <div className='flex items-center gap-2 rounded-md border border-[#d9e2ef] bg-white px-4 py-3 text-[#17b26a]'>
          <BadgePercent size={16} />
          Free returns for seven days
        </div>
        <div className='mt-2 flex justify-between border-t border-[#d9e2ef] pt-5 text-lg font-black text-[#101828]'>
          <p>Total</p>
          <p>
            {currency}
            {money(total)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CartTotal;
