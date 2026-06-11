import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { BadgePercent, Save, Trash2 } from 'lucide-react';
import { EmptyState, Field, LoadingState, PageHeader, StatusBadge, TableShell } from '../Components/AdminUI';
import { adminRequest, getErrorMessage, money } from '../lib/adminApi';

const blankCoupon = {
  code: '',
  type: 'fixed_amount',
  value: '',
  minOrderValue: '',
  maxDiscount: '',
  usageLimit: '',
  perUserLimit: '',
  firstOrderOnly: false,
  active: true,
  startsAt: '',
  expiresAt: '',
};

const Coupons = ({ token }) => {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(blankCoupon);
  const [loading, setLoading] = useState(true);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const data = await adminRequest(token, {
        method: 'GET',
        url: '/api/admin/coupons',
      });
      setCoupons(data.coupons);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, [token]);

  const saveCoupon = async (event) => {
    event.preventDefault();
    try {
      const data = await adminRequest(token, {
        method: 'POST',
        url: '/api/admin/coupons',
        data: form,
      });
      toast.success(data.message);
      setForm(blankCoupon);
      await fetchCoupons();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const archiveCoupon = async (coupon) => {
    try {
      const data = await adminRequest(token, {
        method: 'DELETE',
        url: `/api/admin/coupons/${coupon.id}`,
      });
      toast.success(data.message);
      await fetchCoupons();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow='Promotions'
        title='Discounts with limits, dates, and audit-ready usage.'
        copy='Create fixed, percentage, or free-shipping coupons that map to the production coupon and usage schema.'
      />

      <section className='grid gap-6 xl:grid-cols-[380px_1fr]'>
        <form onSubmit={saveCoupon} className='admin-card p-5'>
          <p className='admin-eyebrow'>Coupon builder</p>
          <h2 className='mt-3 text-2xl font-black text-[#101828]'>Create offer</h2>
          <div className='mt-5 grid gap-3'>
            <Field label='Code'><input className='admin-field uppercase' value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} required /></Field>
            <Field label='Type'>
              <select className='admin-field' value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value='fixed_amount'>Fixed amount</option>
                <option value='percentage'>Percentage</option>
                <option value='free_shipping'>Free shipping</option>
              </select>
            </Field>
            {form.type !== 'free_shipping' && (
              <Field label={form.type === 'percentage' ? 'Percent value' : 'Amount value'}>
                <input className='admin-field' type='number' value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} required />
              </Field>
            )}
            <div className='grid gap-3 sm:grid-cols-2'>
              <Field label='Min order'><input className='admin-field' type='number' value={form.minOrderValue} onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })} /></Field>
              <Field label='Max discount'><input className='admin-field' type='number' value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} /></Field>
            </div>
            <div className='grid gap-3 sm:grid-cols-2'>
              <Field label='Usage limit'><input className='admin-field' type='number' value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} /></Field>
              <Field label='Per user'><input className='admin-field' type='number' value={form.perUserLimit} onChange={(e) => setForm({ ...form, perUserLimit: e.target.value })} /></Field>
            </div>
            <div className='grid gap-3 sm:grid-cols-2'>
              <Field label='Starts'><input className='admin-field' type='date' value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} /></Field>
              <Field label='Expires'><input className='admin-field' type='date' value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} /></Field>
            </div>
            <label className='flex items-center gap-3 rounded-lg border border-[#eadbd6] bg-[#fffaf7] p-3 text-sm font-black text-[#101828]'>
              <input type='checkbox' checked={form.firstOrderOnly} onChange={(e) => setForm({ ...form, firstOrderOnly: e.target.checked })} />
              First order only
            </label>
            <button className='admin-button mt-2' type='submit'><BadgePercent size={17} />Save coupon</button>
          </div>
        </form>

        {loading ? <LoadingState /> : coupons.length === 0 ? (
          <EmptyState title='No coupons yet' copy='Create a coupon to begin tracking promotional usage.' />
        ) : (
          <TableShell>
            <table className='admin-table'>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Type</th>
                  <th>Value</th>
                  <th>Usage</th>
                  <th>Window</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((coupon) => (
                  <tr key={coupon.id}>
                    <td>{coupon.code}</td>
                    <td>{coupon.type.replaceAll('_', ' ')}</td>
                    <td>{coupon.type === 'percentage' ? `${coupon.value}%` : coupon.type === 'free_shipping' ? 'Shipping' : money(coupon.value)}</td>
                    <td>{coupon.usedCount} / {coupon.usageLimit || 'No limit'}</td>
                    <td>{coupon.startsAt ? new Date(coupon.startsAt).toLocaleDateString() : 'Now'} - {coupon.expiresAt ? new Date(coupon.expiresAt).toLocaleDateString() : 'Open'}</td>
                    <td><StatusBadge value={coupon.active ? 'active' : 'inactive'} /></td>
                    <td>
                      <div className='flex gap-2'>
                        <button className='admin-button admin-button-secondary !min-h-9 px-3' onClick={() => setForm({
                          id: coupon.id,
                          code: coupon.code,
                          type: coupon.type,
                          value: coupon.value || '',
                          minOrderValue: coupon.minOrderValue || '',
                          maxDiscount: coupon.maxDiscount || '',
                          usageLimit: coupon.usageLimit || '',
                          perUserLimit: coupon.perUserLimit || '',
                          firstOrderOnly: coupon.firstOrderOnly,
                          active: coupon.active,
                          startsAt: coupon.startsAt ? coupon.startsAt.slice(0, 10) : '',
                          expiresAt: coupon.expiresAt ? coupon.expiresAt.slice(0, 10) : '',
                        })}><Save size={15} /></button>
                        <button className='admin-button admin-button-danger !min-h-9 px-3' onClick={() => archiveCoupon(coupon)}><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableShell>
        )}
      </section>
    </div>
  );
};

export default Coupons;
