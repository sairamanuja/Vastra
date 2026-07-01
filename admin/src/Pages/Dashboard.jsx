import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  Boxes,
  CircleDollarSign,
  PackageCheck,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { EmptyState, LoadingState, PageHeader, StatCard, StatusBadge, TableShell } from '../Components/AdminUI';
import { adminRequest, getErrorMessage, money } from '../lib/adminApi';

const Dashboard = ({ token }) => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const data = await adminRequest(token, {
        method: 'GET',
        url: '/api/admin/dashboard',
      });
      setDashboard(data.dashboard);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [token]);

  if (loading) return <LoadingState label='Loading retail cockpit' />;
  if (!dashboard) {
    return <EmptyState title='Dashboard unavailable' copy='The admin metrics endpoint did not return data.' />;
  }

  const metrics = dashboard.metrics;

  return (
    <div>
      <PageHeader
        eyebrow='Retail cockpit'
        title='Run the store from one considered surface.'
        copy='Track revenue, catalogue health, order movement, and stock attention points without leaving the console.'
      />

      <section className='grid gap-4 sm:grid-cols-2 xl:grid-cols-5'>
        <StatCard icon={CircleDollarSign} label='Revenue' value={money(metrics.revenue)} tone='dark' />
        <StatCard icon={ShoppingBag} label='Orders' value={metrics.orders} tone='rose' meta={`${metrics.pendingOrders} pending`} />
        <StatCard icon={PackageCheck} label='Active products' value={metrics.activeProducts} tone='blue' meta={`${metrics.products} total`} />
        <StatCard icon={Boxes} label='Low stock rows' value={metrics.lowStock} tone='green' />
        <StatCard icon={Users} label='Customers' value={metrics.customers} tone='rose' />
      </section>

      <section className='mt-8 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]'>
        <div>
          <div className='mb-3 flex items-center justify-between'>
            <h2 className='text-xl font-black text-[#101828]'>Recent orders</h2>
          </div>
          {dashboard.recentOrders.length === 0 ? (
            <EmptyState title='No orders yet' copy='Orders will appear here as customers check out.' />
          ) : (
            <TableShell>
              <table className='admin-table'>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboard.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>{order.orderNumber}</td>
                      <td>{order.customer?.name || order.customer?.email || 'Guest'}</td>
                      <td>{money(order.amount)}</td>
                      <td><StatusBadge value={order.status} /></td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableShell>
          )}
        </div>

        <div>
          <div className='mb-3 flex items-center justify-between'>
            <h2 className='text-xl font-black text-[#101828]'>Merchandising watch</h2>
          </div>
          <div className='grid gap-3'>
            {dashboard.topProducts.map((product) => (
              <div key={product.id} className='admin-panel grid grid-cols-[64px_1fr_auto] items-center gap-4 p-3'>
                <img className='h-16 w-16 rounded-lg object-cover' src={product.image?.[0]} alt={product.title} />
                <div>
                  <p className='font-black text-[#101828]'>{product.title}</p>
                  <p className='mt-1 text-xs font-bold text-[#667085]'>{product.category} / {product.subCategory}</p>
                </div>
                <StatusBadge value={product.bestseller ? 'bestseller' : product.status} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
