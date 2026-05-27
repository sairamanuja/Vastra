import { useContext, useEffect, useState } from 'react';
import { Home, MapPin, Trash2 } from 'lucide-react';
import { ShopContext } from '../Context/ShopContext';
import {
  CustomerHeader,
  CustomerHubNav,
  CustomerPanel,
  PanelTitle,
} from '../Components/CustomerPage';

const emptyAddress = {
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  country: '',
  postalCode: '',
  isDefault: true,
};

const Addresses = () => {
  const {
    token,
    navigate,
    addresses,
    getCustomerAddresses,
    saveCustomerAddress,
    deleteCustomerAddress,
  } = useContext(ShopContext);
  const [addressForm, setAddressForm] = useState(emptyAddress);
  const [savingAddress, setSavingAddress] = useState(false);

  useEffect(() => {
    if (!token) navigate('/login');
  }, [token]);

  useEffect(() => {
    if (token) getCustomerAddresses();
  }, [token]);

  const updateAddressForm = (field, value) => {
    setAddressForm((form) => ({ ...form, [field]: value }));
  };

  const onAddressSubmit = async (event) => {
    event.preventDefault();
    setSavingAddress(true);
    try {
      await saveCustomerAddress(addressForm);
      setAddressForm(emptyAddress);
    } finally {
      setSavingAddress(false);
    }
  };

  return (
    <div className='pt-10'>
      <CustomerHeader
        eyebrow='Delivery'
        title='Saved addresses'
        description='Create and manage reusable delivery addresses for faster checkout.'
        meta={`${addresses.length} saved`}
      />
      <CustomerHubNav />

      <div className='grid gap-6 xl:grid-cols-[0.95fr_1.05fr]'>
        <CustomerPanel>
          <PanelTitle
            icon={MapPin}
            tint='green'
            title='Add address'
            subtitle='Saved addresses are linked to your account, while orders keep their own delivery snapshot.'
          />
          <form onSubmit={onAddressSubmit} className='mt-6 grid gap-3 sm:grid-cols-2'>
            <input className='field' placeholder='Full name' value={addressForm.fullName} onChange={(event) => updateAddressForm('fullName', event.target.value)} required />
            <input className='field' placeholder='Phone' value={addressForm.phone} onChange={(event) => updateAddressForm('phone', event.target.value)} required />
            <input className='field sm:col-span-2' placeholder='Address line 1' value={addressForm.line1} onChange={(event) => updateAddressForm('line1', event.target.value)} required />
            <input className='field sm:col-span-2' placeholder='Address line 2' value={addressForm.line2} onChange={(event) => updateAddressForm('line2', event.target.value)} />
            <input className='field' placeholder='City' value={addressForm.city} onChange={(event) => updateAddressForm('city', event.target.value)} required />
            <input className='field' placeholder='State' value={addressForm.state} onChange={(event) => updateAddressForm('state', event.target.value)} required />
            <input className='field' placeholder='Country' value={addressForm.country} onChange={(event) => updateAddressForm('country', event.target.value)} required />
            <input className='field' placeholder='Postal code' value={addressForm.postalCode} onChange={(event) => updateAddressForm('postalCode', event.target.value)} required />
            <button className='button-primary w-fit px-6 sm:col-span-2' disabled={savingAddress}>
              <Home size={17} />
              {savingAddress ? 'Saving' : 'Save address'}
            </button>
          </form>
        </CustomerPanel>

        <CustomerPanel>
          <PanelTitle
            icon={Home}
            title='Address book'
            subtitle='Use any saved address during checkout.'
          />
          <div className='mt-6 grid gap-3'>
            {addresses.length === 0 ? (
              <div className='rounded-lg border border-dashed border-[#b8c4d6] p-8 text-center text-sm font-semibold text-[#667085]'>
                No saved addresses yet.
              </div>
            ) : (
              addresses.map((address) => (
                <div
                  key={address.id}
                  className='flex flex-col justify-between gap-4 rounded-lg border border-[#eadbd6] bg-[#fffaf7] p-4 sm:flex-row sm:items-center'
                >
                  <div className='min-w-0'>
                    <p className='font-black text-[#101828]'>{address.fullName}</p>
                    <p className='mt-1 text-sm font-semibold leading-6 text-[#667085]'>
                      {address.line1}
                      {address.line2 ? `, ${address.line2}` : ''}, {address.city}, {address.state}, {address.country} {address.postalCode}
                    </p>
                    <p className='mt-1 text-sm font-semibold text-[#667085]'>{address.phone}</p>
                  </div>
                  <button
                    onClick={() => deleteCustomerAddress(address.id)}
                    className='icon-button shrink-0 text-[#e5484d]'
                    type='button'
                    aria-label='Remove address'
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))
            )}
          </div>
        </CustomerPanel>
      </div>
    </div>
  );
};

export default Addresses;
