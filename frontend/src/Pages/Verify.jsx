import { useContext, useEffect } from 'react';
import { ShopContext } from '../Context/ShopContext';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { LoaderCircle, ShieldCheck } from 'lucide-react';

const Verify = () => {
  const { navigate, token, setCartItems, backendUrl } = useContext(ShopContext);
  const [searchParams] = useSearchParams();

  const success = searchParams.get('success');
  const orderId = searchParams.get('orderId');
  const razorpayOrderId = searchParams.get('razorpay_order_id');
  const razorpayPaymentId = searchParams.get('razorpay_payment_id');
  const razorpaySignature = searchParams.get('razorpay_signature');

  const verifyRazorpayPayment = async () => {
    try {
      if (!token) {
        return null;
      }

      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        if (success === 'false') {
          toast.error('Payment failed.');
        }
        navigate('/cart');
        return null;
      }

      const response = await axios.post(
        backendUrl + '/api/order/verifyRazorpay',
        {
          orderId,
          razorpay_order_id: razorpayOrderId,
          razorpay_payment_id: razorpayPaymentId,
          razorpay_signature: razorpaySignature,
        },
        {
          headers: { token },
        }
      );

      if (response.data.success) {
        setCartItems({});
        navigate('/orders');
      } else {
        navigate('/cart');
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response.data.message);
    }
  };

  useEffect(() => {
    verifyRazorpayPayment();
  }, [token]);
  return (
    <div className='flex min-h-[60vh] items-center justify-center py-12'>
      <div className='max-w-md rounded-lg border border-[#d9e2ef] bg-white p-8 text-center shadow-xl'>
        <ShieldCheck className='mx-auto text-[#13a38b]' size={36} />
        <h1 className='mt-4 text-2xl font-black text-[#101828]'>Verifying payment</h1>
        <p className='mt-3 text-sm leading-7 text-[#667085]'>
          Hold tight while we confirm your payment and prepare your order view.
        </p>
        <LoaderCircle className='mx-auto mt-5 animate-spin text-[#2457ff]' size={24} />
      </div>
    </div>
  );
};

export default Verify;
