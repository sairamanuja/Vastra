import { useContext, useEffect } from 'react';
import { ShopContext } from '../Context/ShopContext';
import { PackageCheck, RefreshCw, ShoppingBag, Truck } from 'lucide-react';
import { CustomerHeader, CustomerHubNav } from '../Components/CustomerPage';

const Orders = () => {
  const { currency, token, orders, fetchCustomerOrders, navigate } = useContext(ShopContext);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchCustomerOrders();
  }, [token]);

  const formatDate = (date) => {
    const options = { day: '2-digit', month: 'short', year: 'numeric' };
    return new Date(date).toLocaleDateString('en-US', options);
  };

  return (
    <div className='pt-10'>
      <CustomerHeader
        eyebrow='Order tracking'
        title='My orders'
        description='Track every purchase, payment method, address snapshot, and delivery status in one place.'
        meta={`${orders.length} orders`}
        action={
          <button onClick={() => fetchCustomerOrders()} className='button-secondary px-5'>
            <RefreshCw size={17} />
            Refresh
          </button>
        }
      />
      <CustomerHubNav />

      {orders.length === 0 ? (
        <div className='rounded-lg border border-dashed border-[#b8c4d6] bg-white p-10 text-center'>
          <ShoppingBag className='mx-auto text-[#667085]' size={34} />
          <p className='mt-4 text-xl font-black text-[#101828]'>You have no orders.</p>
          <p className='mt-2 text-sm text-[#667085]'>Your next checkout will appear here.</p>
        </div>
      ) : (
        <div className='space-y-5'>
          {orders.map((order) => (
            <article
              key={order.id}
              className='rounded-lg border border-[#d9e2ef] bg-white p-4 shadow-sm sm:p-5'
            >
              <div className='flex flex-col justify-between gap-4 border-b border-[#edf1f7] pb-4 md:flex-row md:items-center'>
                <div>
                  <p className='text-lg font-black text-[#101828]'>{order.orderNumber}</p>
                  <p className='mt-1 text-sm font-semibold text-[#667085]'>
                    Placed {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className='flex flex-wrap gap-2'>
                  <p className='chip'>
                    <PackageCheck size={15} />
                    {order.orderStatus}
                  </p>
                  <p className='chip'>
                    {currency}
                    {Number(order.pricing?.total || order.amount || 0).toFixed(2)}
                  </p>
                </div>
              </div>

              <div className='mt-4 grid gap-4'>
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className='grid gap-4 rounded-lg bg-[#f8fafc] p-3 sm:grid-cols-[1fr_auto] sm:items-center'
                  >
                    <div className='flex items-start gap-4'>
                      <img
                        src={item.image?.[0]}
                        alt={item.name}
                        className='h-24 w-20 rounded-lg object-cover'
                      />
                      <div>
                        <p className='font-black text-[#101828]'>{item.name}</p>
                        <div className='mt-2 flex flex-wrap gap-3 text-sm font-semibold text-[#667085]'>
                          <p>
                            {currency}
                            {Number(item.price || 0).toFixed(2)}
                          </p>
                          <p>Quantity: {item.quantity}</p>
                          <p>Size: {item.size || 'Default'}</p>
                        </div>
                      </div>
                    </div>
                    <p className='chip w-fit'>
                      <Truck size={15} />
                      {order.payments?.[0]?.provider || 'cash_on_delivery'}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
