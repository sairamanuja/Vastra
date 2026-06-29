import { createElement, useContext, useEffect } from 'react';
import { ArrowRight, Heart, MapPin, PackageCheck, UserRound } from 'lucide-react';
import { ShopContext } from '../Context/ShopContext';
import { CustomerHeader, CustomerHubNav, CustomerPanel } from '../Components/CustomerPage';

const AccountStat = ({ icon, label, value, action, onClick }) => (
  <button
    type='button'
    onClick={onClick}
    className='group rounded-lg border border-[#d9e2ef] bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-[#eadbd6] hover:shadow-xl'
  >
    <div className='flex items-start justify-between gap-4'>
      <span className='flex size-11 items-center justify-center rounded-md bg-[#fff4f2] text-[#b65b6b]'>
        {createElement(icon, { size: 19 })}
      </span>
      <ArrowRight className='text-[#98a2b3] transition group-hover:translate-x-1 group-hover:text-[#101828]' size={18} />
    </div>
    <p className='mt-5 text-3xl font-black text-[#101828]'>{value}</p>
    <p className='mt-1 text-sm font-black text-[#101828]'>{label}</p>
    <p className='mt-3 text-sm font-semibold leading-6 text-[#667085]'>{action}</p>
  </button>
);

const Account = () => {
  const {
    token,
    navigate,
    customer,
    addresses,
    wishlist,
    orders,
    getCustomerAddresses,
    getCustomerWishlist,
    fetchCustomerOrders,
  } = useContext(ShopContext);

  useEffect(() => {
    if (!token) navigate('/login');
  }, [token]);

  useEffect(() => {
    if (token) {
      getCustomerAddresses();
      getCustomerWishlist();
      fetchCustomerOrders();
    }
  }, [token]);

  return (
    <div className='pt-10'>
      <CustomerHeader
        eyebrow='Member studio'
        title='Your Vastra account'
        description='A clean overview for your profile, delivery addresses, wishlist, and order activity.'
        meta={customer?.email || 'Signed in'}
      />
      <CustomerHubNav />

      <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        <AccountStat
          icon={UserRound}
          label='Profile'
          value={customer?.name ? 'Ready' : 'Add'}
          action='Update your name, phone, and account details.'
          onClick={() => navigate('/profile')}
        />
        <AccountStat
          icon={MapPin}
          label='Saved addresses'
          value={addresses.length}
          action='Manage reusable delivery addresses.'
          onClick={() => navigate('/addresses')}
        />
        <AccountStat
          icon={Heart}
          label='Wishlist'
          value={wishlist.length}
          action='Return to the pieces you saved.'
          onClick={() => navigate('/wishlist')}
        />
        <AccountStat
          icon={PackageCheck}
          label='Orders'
          value={orders.length}
          action='Track recent purchases and payment status.'
          onClick={() => navigate('/orders')}
        />
      </div>

      <CustomerPanel className='mt-6'>
        <div className='flex flex-col justify-between gap-4 sm:flex-row sm:items-center'>
          <div>
            <p className='eyebrow'>Recent orders</p>
            <h2 className='mt-3 text-2xl font-black text-[#101828]'>Latest activity</h2>
          </div>
          <button onClick={() => navigate('/orders')} className='button-secondary w-fit px-5'>
            <PackageCheck size={17} />
            View orders
          </button>
        </div>
        <div className='mt-6 grid gap-3'>
          {orders.slice(0, 3).map((order) => (
            <div
              key={order.id}
              className='flex flex-col justify-between gap-3 rounded-lg border border-[#d9e2ef] bg-[#f8fafc] p-4 sm:flex-row sm:items-center'
            >
              <div>
                <p className='font-black text-[#101828]'>{order.orderNumber}</p>
                <p className='text-sm font-semibold text-[#667085]'>{order.items.length} item(s)</p>
              </div>
              <p className='chip w-fit'>{order.orderStatus}</p>
            </div>
          ))}
          {orders.length === 0 && (
            <div className='rounded-lg border border-dashed border-[#b8c4d6] p-8 text-center text-sm font-semibold text-[#667085]'>
              Orders will appear here after checkout.
            </div>
          )}
        </div>
      </CustomerPanel>
    </div>
  );
};

export default Account;
