import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { PackageCheck, Search, Send, Truck } from 'lucide-react';
import { EmptyState, Field, LoadingState, PageHeader, StatusBadge, TableShell } from '../Components/AdminUI';
import { adminRequest, getErrorMessage, money } from '../lib/adminApi';

const orderStatuses = [
  'placed',
  'payment_pending',
  'paid',
  'confirmed',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
  'returned',
  'refunded',
];

const shipmentStatuses = ['pending', 'packed', 'shipped', 'in_transit', 'delivered', 'failed', 'returned'];

const Orders = ({ token }) => {
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [shipment, setShipment] = useState({
    carrier: '',
    trackingNumber: '',
    trackingUrl: '',
    status: 'pending',
  });

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (query) params.set('q', query);
      if (status) params.set('status', status);
      const data = await adminRequest(token, {
        method: 'GET',
        url: `/api/admin/orders?${params.toString()}`,
      });
      setOrders(data.orders);
      if (selected) {
        const updated = data.orders.find((order) => order.id === selected.id);
        setSelected(updated || null);
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  const updateStatus = async (order, nextStatus) => {
    try {
      const data = await adminRequest(token, {
        method: 'PATCH',
        url: `/api/admin/orders/${order.id}/status`,
        data: { status: nextStatus },
      });
      toast.success(data.message);
      await fetchOrders();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const saveShipment = async () => {
    if (!selected) return;
    try {
      const data = await adminRequest(token, {
        method: 'POST',
        url: `/api/admin/orders/${selected.id}/shipments`,
        data: shipment,
      });
      toast.success(data.message);
      setShipment({ carrier: '', trackingNumber: '', trackingUrl: '', status: 'pending' });
      await fetchOrders();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow='Fulfilment desk'
        title='Orders that show payment, shipment, returns, and timeline together.'
        copy='Move orders through the operation while keeping payment state and customer address context visible.'
        action={<button className='admin-button' onClick={fetchOrders}><PackageCheck size={17} />Refresh</button>}
      />

      <div className='admin-panel mb-6 flex flex-col gap-3 p-3 lg:flex-row'>
        <div className='flex min-h-11 flex-1 items-center gap-3 rounded-lg border border-[#eadbd6] bg-white px-3'>
          <Search size={17} className='text-[#b65b6b]' />
          <input className='w-full border-none bg-transparent font-bold outline-none' placeholder='Search order number or customer' value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <select className='admin-field lg:w-56' value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value=''>All statuses</option>
          {orderStatuses.map((item) => <option key={item} value={item}>{item.replaceAll('_', ' ')}</option>)}
        </select>
        <button className='admin-button' onClick={fetchOrders}>Apply</button>
      </div>

      {loading ? <LoadingState /> : orders.length === 0 ? (
        <EmptyState title='No orders found' copy='Orders will appear here after checkout.' />
      ) : (
        <TableShell>
          <table className='admin-table'>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Move</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <button className='text-left' onClick={() => {
                      setSelected(order);
                      setShipment(order.shipments?.[0] || { carrier: '', trackingNumber: '', trackingUrl: '', status: 'pending' });
                    }}>
                      <span className='block font-black'>{order.orderNumber}</span>
                      <span className='text-xs font-bold text-[#667085]'>{new Date(order.createdAt).toLocaleString()}</span>
                    </button>
                  </td>
                  <td>{order.customer?.name || order.customer?.email || 'Guest'}</td>
                  <td>{order.items.length}</td>
                  <td>{money(order.amount)}</td>
                  <td><StatusBadge value={order.payments?.[0]?.status || order.paymentSnapshot?.status || 'pending'} /></td>
                  <td><StatusBadge value={order.status} /></td>
                  <td>
                    <select className='admin-field min-w-44' value={order.status} onChange={(e) => updateStatus(order, e.target.value)}>
                      {orderStatuses.map((item) => <option key={item} value={item}>{item.replaceAll('_', ' ')}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableShell>
      )}

      {selected && (
        <section className='admin-card mt-6 p-5'>
          <div className='flex flex-col gap-3 border-b border-[#eadbd6] pb-4 lg:flex-row lg:items-center lg:justify-between'>
            <div>
              <p className='admin-eyebrow'>Order detail</p>
              <h2 className='mt-2 text-2xl font-black text-[#101828]'>{selected.orderNumber}</h2>
            </div>
            <StatusBadge value={selected.status} />
          </div>

          <div className='mt-5 grid gap-5 xl:grid-cols-[1fr_360px]'>
            <div className='grid gap-5'>
              <div className='admin-panel p-4'>
                <h3 className='text-lg font-black text-[#101828]'>Items</h3>
                <div className='mt-3 grid gap-3'>
                  {selected.items.map((item) => (
                    <div key={item.id} className='grid grid-cols-[56px_1fr_auto] items-center gap-3 rounded-lg border border-[#eadbd6] p-3'>
                      <img className='h-14 w-14 rounded-lg object-cover' src={item.image?.[0]} alt={item.name} />
                      <div>
                        <p className='font-black text-[#101828]'>{item.name}</p>
                        <p className='mt-1 text-xs font-bold text-[#667085]'>{item.sku} / {item.size || 'Any'} / Qty {item.quantity}</p>
                      </div>
                      <p className='font-black'>{money(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className='grid gap-5 lg:grid-cols-2'>
                <div className='admin-panel p-4'>
                  <h3 className='text-lg font-black text-[#101828]'>Address</h3>
                  <p className='mt-3 text-sm font-bold leading-7 text-[#667085]'>
                    {selected.address?.firstName} {selected.address?.lastName}<br />
                    {selected.address?.street}<br />
                    {selected.address?.city}, {selected.address?.state}, {selected.address?.country} {selected.address?.zipcode}<br />
                    {selected.address?.phone}
                  </p>
                </div>
                <div className='admin-panel p-4'>
                  <h3 className='text-lg font-black text-[#101828]'>Pricing</h3>
                  {selected.pricing && (
                    <div className='mt-3 grid gap-2 text-sm font-bold text-[#667085]'>
                      <p className='flex justify-between'><span>Subtotal</span><span>{money(selected.pricing.subtotal)}</span></p>
                      <p className='flex justify-between'><span>Discount</span><span>{money(selected.pricing.discount)}</span></p>
                      <p className='flex justify-between'><span>Delivery</span><span>{money(selected.pricing.deliveryFee)}</span></p>
                      <p className='flex justify-between border-t border-[#eadbd6] pt-2 text-[#101828]'><span>Total</span><span>{money(selected.pricing.total)}</span></p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <aside className='grid gap-5'>
              <div className='admin-panel p-4'>
                <h3 className='flex items-center gap-2 text-lg font-black text-[#101828]'><Truck size={18} /> Shipment</h3>
                <div className='mt-3 grid gap-3'>
                  <Field label='Carrier'><input className='admin-field' value={shipment.carrier || ''} onChange={(e) => setShipment({ ...shipment, carrier: e.target.value })} /></Field>
                  <Field label='Tracking number'><input className='admin-field' value={shipment.trackingNumber || ''} onChange={(e) => setShipment({ ...shipment, trackingNumber: e.target.value })} /></Field>
                  <Field label='Tracking URL'><input className='admin-field' value={shipment.trackingUrl || ''} onChange={(e) => setShipment({ ...shipment, trackingUrl: e.target.value })} /></Field>
                  <Field label='Shipment status'>
                    <select className='admin-field' value={shipment.status || 'pending'} onChange={(e) => setShipment({ ...shipment, status: e.target.value })}>
                      {shipmentStatuses.map((item) => <option key={item} value={item}>{item.replaceAll('_', ' ')}</option>)}
                    </select>
                  </Field>
                  <button className='admin-button' onClick={saveShipment}><Send size={16} />Save shipment</button>
                </div>
              </div>

              <div className='admin-panel p-4'>
                <h3 className='text-lg font-black text-[#101828]'>Timeline</h3>
                <div className='mt-3 grid gap-3'>
                  {selected.timeline.map((event) => (
                    <div key={event.id} className='border-l-2 border-[#b65b6b] pl-3'>
                      <p className='font-black text-[#101828]'>{event.status.replaceAll('_', ' ')}</p>
                      <p className='text-xs font-bold text-[#667085]'>{event.note || 'Status updated'} / {new Date(event.at).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </section>
      )}
    </div>
  );
};

export default Orders;
