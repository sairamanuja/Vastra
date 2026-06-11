import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { RotateCcw, Save } from 'lucide-react';
import { EmptyState, LoadingState, PageHeader, StatusBadge, TableShell } from '../Components/AdminUI';
import { adminRequest, getErrorMessage, money } from '../lib/adminApi';

const returnStatuses = ['requested', 'approved', 'rejected', 'picked_up', 'received', 'refunded', 'cancelled'];

const Returns = ({ token }) => {
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReturns = async () => {
    try {
      setLoading(true);
      const data = await adminRequest(token, {
        method: 'GET',
        url: '/api/admin/returns',
      });
      setReturns(data.returns);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();
  }, [token]);

  const patchReturn = (id, patch) => {
    setReturns((prev) => prev.map((item) => item.id === id ? { ...item, ...patch } : item));
  };

  const saveReturn = async (item) => {
    try {
      const data = await adminRequest(token, {
        method: 'PATCH',
        url: `/api/admin/returns/${item.id}`,
        data: {
          status: item.status,
          reason: item.reason,
          refundAmount: item.refundAmount,
          currency: item.currency || 'INR',
        },
      });
      toast.success(data.message);
      await fetchReturns();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow='Reverse logistics'
        title='Returns and refunds with traceable decisions.'
        copy='Review return requests, set operational status, and keep refund intent attached to the original order.'
      />

      {loading ? <LoadingState /> : returns.length === 0 ? (
        <EmptyState title='No returns yet' copy='Return requests will appear here when customers request help.' />
      ) : (
        <TableShell>
          <table className='admin-table'>
            <thead>
              <tr>
                <th>Request</th>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Reason</th>
                <th>Refund</th>
                <th>Status</th>
                <th>Save</th>
              </tr>
            </thead>
            <tbody>
              {returns.map((item) => (
                <tr key={item.id}>
                  <td>
                    <span className='block font-black'>{item.id.slice(0, 8)}</span>
                    <span className='text-xs font-bold text-[#667085]'>{new Date(item.requestedAt).toLocaleDateString()}</span>
                  </td>
                  <td>{item.order?.orderNumber}</td>
                  <td>{item.user?.name || item.user?.email || 'Guest'}</td>
                  <td>{item.items.length}</td>
                  <td><input className='admin-field min-w-52' value={item.reason || ''} onChange={(e) => patchReturn(item.id, { reason: e.target.value })} /></td>
                  <td><input className='admin-field w-28' type='number' value={item.refundAmount || ''} onChange={(e) => patchReturn(item.id, { refundAmount: e.target.value })} placeholder={money(0)} /></td>
                  <td>
                    <div className='grid gap-2'>
                      <StatusBadge value={item.status} />
                      <select className='admin-field min-w-36' value={item.status} onChange={(e) => patchReturn(item.id, { status: e.target.value })}>
                        {returnStatuses.map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
                      </select>
                    </div>
                  </td>
                  <td><button className='admin-button !min-h-9 px-3' onClick={() => saveReturn(item)}><Save size={15} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableShell>
      )}

      <div className='admin-panel mt-6 flex items-center gap-3 p-4 text-sm font-bold text-[#667085]'>
        <RotateCcw className='text-[#b65b6b]' />
        Refund execution should stay tied to the payment provider flow before money is moved.
      </div>
    </div>
  );
};

export default Returns;
