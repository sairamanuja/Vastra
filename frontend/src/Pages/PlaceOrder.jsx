import { useContext, useEffect, useState } from 'react';
import CartTotal from '../Components/CartTotal';
import Title from '../Components/Title';
import { ShopContext } from '../Context/ShopContext';
import { toast } from 'react-toastify';
import axios from 'axios';
import {
  CreditCard,
  LockKeyhole,
  MapPin,
  PackageCheck,
  Truck,
  WalletCards,
} from 'lucide-react';

const emptyAddress = {
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  country: '',
  postalCode: '',
};

const loadRazorpayCheckout = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error('Unable to load Razorpay checkout'));
    document.body.appendChild(script);
  });

const PlaceOrder = () => {
  const {
    navigate,
    backendUrl,
    token,
    customer,
    addresses,
    products,
    cartItems,
    setCartItems,
    cartLines,
    getCartCount,
    placeCodOrder,
    getCustomerAddresses,
    fetchCheckoutQuote,
  } = useContext(ShopContext);

  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [selectedAddressId, setSelectedAddressId] = useState('new');
  const [formData, setFormData] = useState(emptyAddress);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    getCustomerAddresses();
    fetchCheckoutQuote();
  }, [token]);

  useEffect(() => {
    if (addresses.length > 0 && selectedAddressId === 'new') {
      const defaultAddress = addresses.find((address) => address.isDefault) || addresses[0];
      setSelectedAddressId(defaultAddress.id);
    }
  }, [addresses]);

  const onChangeHandler = (e) => {
    const { name, value } = e.target;
    setFormData((data) => ({ ...data, [name]: value }));
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    if (getCartCount() === 0 || cartLines.length === 0) {
      toast.error('Your bag is empty.');
      navigate('/cart');
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedAddress = addresses.find((address) => address.id === selectedAddressId);
      const address = selectedAddressId === 'new' ? formData : selectedAddress;

      if (paymentMethod === 'cod') {
        await placeCodOrder({
          addressId: selectedAddressId !== 'new' ? selectedAddressId : null,
          address: selectedAddressId === 'new' ? formData : null,
        });
        toast.success('Order placed successfully.');
        navigate('/orders');
      } else {
        const idempotencyKey = crypto.randomUUID();
        const orderItems = [];
        for (const productId in cartItems) {
          for (const size in cartItems[productId]) {
            if (cartItems[productId][size] > 0) {
              const itemInfo = structuredClone(
                products.find((product) => product._id === productId)
              );
              if (itemInfo) {
                itemInfo.size = size;
                itemInfo.quantity = cartItems[productId][size];
                orderItems.push(itemInfo);
              }
            }
          }
        }

        const response = await axios.post(
          `${backendUrl}/api/order/razorpay`,
          {
            address,
            items: orderItems,
          },
          { headers: { token, 'idempotency-key': idempotencyKey } }
        );

        if (response.data.success) {
          await loadRazorpayCheckout();

          const options = {
            key: response.data.key,
            amount: response.data.amount,
            currency: response.data.currency,
            name: response.data.name,
            description: response.data.description,
            order_id: response.data.razorpayOrderId,
            prefill: {
              name: address?.fullName || customer?.name || '',
              email: customer?.email || '',
              contact: address?.phone || customer?.phone || '',
            },
            notes: {
              vastra_order_id: response.data.orderId,
            },
            theme: {
              color: '#101828',
            },
            handler: async (paymentResponse) => {
              try {
                const verifyResponse = await axios.post(
                  `${backendUrl}/api/order/verifyRazorpay`,
                  {
                    orderId: response.data.orderId,
                    ...paymentResponse,
                  },
                  { headers: { token } }
                );

                if (verifyResponse.data.success) {
                  setCartItems({});
                  toast.success('Payment confirmed.');
                  navigate('/orders');
                } else {
                  toast.error(verifyResponse.data.message || 'Payment verification failed.');
                  navigate('/cart');
                }
              } catch (error) {
                console.log(error);
                toast.error(error.response?.data?.message || 'Payment verification failed.');
                navigate('/cart');
              } finally {
                setIsSubmitting(false);
              }
            },
            modal: {
              ondismiss: () => {
                setIsSubmitting(false);
                toast.info('Payment was not completed.');
              },
            },
          };

          const razorpay = new window.Razorpay(options);
          razorpay.on('payment.failed', (paymentError) => {
            setIsSubmitting(false);
            toast.error(paymentError.error?.description || 'Payment failed.');
          });
          razorpay.open();
        } else {
          toast.error(response.data.message);
        }
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message || 'Unable to place order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={onSubmitHandler}
      className='grid gap-8 pt-10 lg:grid-cols-[1fr_420px]'
    >
      <div className='rounded-lg border border-[#d9e2ef] bg-white p-5 shadow-xl sm:p-7'>
        <p className='eyebrow'>Secure checkout</p>
        <div className='mt-3'>
          <Title text1='DELIVERY' text2='INFORMATION' />
        </div>
        <p className='mt-3 text-sm leading-7 text-[#667085]'>
          Choose a saved delivery address or add a new one for this order.
        </p>

        {addresses.length > 0 && (
          <div className='mt-8 grid gap-3'>
            {addresses.map((address) => (
              <button
                key={address.id}
                type='button'
                onClick={() => setSelectedAddressId(address.id)}
                className={`rounded-lg border p-4 text-left transition ${
                  selectedAddressId === address.id
                    ? 'border-[#b65b6b] bg-[#fff4f2]'
                    : 'border-[#d9e2ef] bg-white hover:border-[#b8c4d6]'
                }`}
              >
                <p className='font-black text-[#101828]'>{address.fullName}</p>
                <p className='mt-1 text-sm font-semibold leading-6 text-[#667085]'>
                  {address.line1}
                  {address.line2 ? `, ${address.line2}` : ''}, {address.city}, {address.state}, {address.country} {address.postalCode}
                </p>
                <p className='mt-1 text-sm font-semibold text-[#667085]'>{address.phone}</p>
              </button>
            ))}
            <button
              type='button'
              onClick={() => setSelectedAddressId('new')}
              className={`rounded-lg border p-4 text-left font-black transition ${
                selectedAddressId === 'new'
                  ? 'border-[#b65b6b] bg-[#fff4f2] text-[#101828]'
                  : 'border-dashed border-[#b8c4d6] text-[#667085]'
              }`}
            >
              Add a new delivery address
            </button>
          </div>
        )}

        {selectedAddressId === 'new' && (
          <div className='mt-8 grid gap-4'>
            <input
              name='fullName'
              onChange={onChangeHandler}
              value={formData.fullName}
              type='text'
              required
              placeholder='Full name'
              className='field'
            />
            <input
              name='phone'
              onChange={onChangeHandler}
              value={formData.phone}
              type='tel'
              required
              placeholder='Phone'
              className='field'
            />
            <input
              name='line1'
              onChange={onChangeHandler}
              value={formData.line1}
              type='text'
              required
              placeholder='Address line 1'
              className='field'
            />
            <input
              name='line2'
              onChange={onChangeHandler}
              value={formData.line2}
              type='text'
              placeholder='Address line 2'
              className='field'
            />
            <div className='grid gap-3 sm:grid-cols-2'>
              <input
                name='city'
                onChange={onChangeHandler}
                value={formData.city}
                type='text'
                required
                placeholder='City'
                className='field'
              />
              <input
                name='state'
                onChange={onChangeHandler}
                value={formData.state}
                type='text'
                required
                placeholder='State'
                className='field'
              />
            </div>
            <div className='grid gap-3 sm:grid-cols-2'>
              <input
                name='country'
                onChange={onChangeHandler}
                value={formData.country}
                type='text'
                required
                placeholder='Country'
                className='field'
              />
              <input
                name='postalCode'
                onChange={onChangeHandler}
                value={formData.postalCode}
                type='text'
                required
                placeholder='Postal code'
                className='field'
              />
            </div>
          </div>
        )}

        <div className='mt-8 grid gap-3 sm:grid-cols-3'>
          <p className='chip'>
            <MapPin size={15} /> Address snapshot
          </p>
          <p className='chip'>
            <LockKeyhole size={15} /> Secure checkout
          </p>
          <p className='chip'>
            <PackageCheck size={15} /> Order tracking
          </p>
        </div>
      </div>

      <aside className='lg:sticky lg:top-28 lg:h-fit'>
        <CartTotal />

        <div className='mt-5 rounded-lg border border-[#d9e2ef] bg-white p-5 shadow-xl'>
          <Title text1='PAYMENT' text2='METHOD' />

          <div className='mt-5 grid gap-3'>
            <button
              type='button'
              onClick={() => setPaymentMethod('cod')}
              className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 text-left transition ${
                paymentMethod === 'cod'
                  ? 'border-[#17b26a] bg-[#effbf8]'
                  : 'border-[#d9e2ef] bg-white'
              }`}
            >
              <WalletCards size={20} className='text-[#17b26a]' />
              <div>
                <p className='font-black text-[#101828]'>Cash on delivery</p>
                <p className='text-xs font-semibold text-[#667085]'>Pay when the package arrives</p>
              </div>
            </button>
            <button
              type='button'
              onClick={() => setPaymentMethod('card')}
              className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 text-left transition ${
                paymentMethod === 'card'
                  ? 'border-[#b65b6b] bg-[#fff4f2]'
                  : 'border-[#d9e2ef] bg-white'
              }`}
            >
              <CreditCard size={20} className='text-[#b65b6b]' />
              <div className='flex-1'>
                <p className='font-black text-[#101828]'>Card payment</p>
                <p className='text-xs font-semibold text-[#667085]'>Powered by Razorpay checkout</p>
              </div>
            </button>
          </div>

          <div className='mt-6 rounded-lg bg-[#101828] p-4 text-white'>
            <div className='flex items-center gap-2 text-sm font-black'>
              <Truck size={17} />
              Express dispatch
            </div>
            <p className='mt-2 text-xs font-semibold leading-6 text-white/64'>
              Orders are written with pricing, payment, and address snapshots for reliable tracking.
            </p>
          </div>

          <button
            type='submit'
            className='button-primary mt-6 w-full px-8'
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Placing order' : 'Place order'}
          </button>
        </div>
      </aside>
    </form>
  );
};

export default PlaceOrder;
