import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { Save, Search } from 'lucide-react';
import { EmptyState, LoadingState, PageHeader, StatusBadge, TableShell } from '../Components/AdminUI';
import { adminRequest, getErrorMessage } from '../lib/adminApi';

const Inventory = ({ token }) => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const data = await adminRequest(token, {
        method: 'GET',
        url: '/api/admin/inventory',
      });
      setRows(data.inventory);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [token]);

  const filteredRows = useMemo(() => {
    const needle = query.toLowerCase();
    return rows.filter((row) =>
      [row.productTitle, row.sku, row.size, row.color, row.location?.name]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(needle))
    );
  }, [rows, query]);

  const updateRow = (variantId, patch) => {
    setRows((prev) =>
      prev.map((row) => (row.variantId === variantId ? { ...row, ...patch } : row))
    );
  };

  const saveRow = async (row) => {
    try {
      const data = await adminRequest(token, {
        method: 'POST',
        url: '/api/admin/inventory',
        data: {
          variantId: row.variantId,
          locationId: row.locationId,
          available: row.available,
          reserved: row.reserved,
          damaged: row.damaged,
          safetyStock: row.safetyStock,
        },
      });
      toast.success(data.message);
      await fetchInventory();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow='Inventory control'
        title='Keep stock honest before checkout promises it.'
        copy='Update available, reserved, damaged, and safety stock per variant and warehouse location.'
      />

      <div className='admin-panel mb-6 flex min-h-11 items-center gap-3 p-3'>
        <Search size={17} className='text-[#b65b6b]' />
        <input
          className='w-full border-none bg-transparent font-bold outline-none'
          placeholder='Search by product, SKU, size, color, or location'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {loading ? <LoadingState /> : filteredRows.length === 0 ? (
        <EmptyState title='No inventory rows' copy='Variants will appear here after products are created.' />
      ) : (
        <TableShell>
          <table className='admin-table'>
            <thead>
              <tr>
                <th>Variant</th>
                <th>Location</th>
                <th>Available</th>
                <th>Reserved</th>
                <th>Damaged</th>
                <th>Safety</th>
                <th>Status</th>
                <th>Save</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row) => {
                const low = Number(row.available) <= Number(row.safetyStock || 0);
                return (
                  <tr key={`${row.variantId}-${row.locationId}`}>
                    <td>
                      <div className='grid grid-cols-[52px_1fr] items-center gap-3'>
                        <img className='h-14 w-14 rounded-lg object-cover' src={row.image} alt={row.productTitle} />
                        <div>
                          <p className='font-black'>{row.productTitle}</p>
                          <p className='text-xs font-bold text-[#667085]'>{row.sku} / {row.size || 'Any'} / {row.color || 'No color'}</p>
                        </div>
                      </div>
                    </td>
                    <td>{row.location?.name || 'Primary warehouse'}</td>
                    {['available', 'reserved', 'damaged', 'safetyStock'].map((field) => (
                      <td key={field}>
                        <input
                          className='admin-field w-24'
                          type='number'
                          value={row[field]}
                          onChange={(e) => updateRow(row.variantId, { [field]: e.target.value })}
                        />
                      </td>
                    ))}
                    <td><StatusBadge value={low ? 'low stock' : 'healthy'} /></td>
                    <td>
                      <button className='admin-button !min-h-9 px-3' onClick={() => saveRow(row)}>
                        <Save size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableShell>
      )}
    </div>
  );
};

export default Inventory;
