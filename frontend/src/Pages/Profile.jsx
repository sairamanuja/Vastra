import { useContext, useEffect, useState } from 'react';
import { Save, UserRound } from 'lucide-react';
import { ShopContext } from '../Context/ShopContext';
import {
  CustomerHeader,
  CustomerHubNav,
  CustomerPanel,
  PanelTitle,
} from '../Components/CustomerPage';

const Profile = () => {
  const { token, navigate, customer, updateCustomerProfile } = useContext(ShopContext);
  const [profileForm, setProfileForm] = useState({ name: '', phone: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (!token) navigate('/login');
  }, [token]);

  useEffect(() => {
    setProfileForm({
      name: customer?.name || '',
      phone: customer?.phone || '',
    });
  }, [customer]);

  const onProfileSubmit = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    try {
      await updateCustomerProfile(profileForm);
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className='pt-10'>
      <CustomerHeader
        eyebrow='Profile'
        title='Profile details'
        description='Keep your name and phone number ready for faster checkout and account support.'
        meta={customer?.email || 'Signed in'}
      />
      <CustomerHubNav />

      <CustomerPanel className='max-w-3xl'>
        <PanelTitle
          icon={UserRound}
          title='Personal information'
          subtitle='These details are used across checkout and order support.'
        />
        <form onSubmit={onProfileSubmit} className='mt-6 grid gap-4 sm:grid-cols-2'>
          <input
            className='field'
            value={profileForm.name}
            onChange={(event) => setProfileForm((form) => ({ ...form, name: event.target.value }))}
            placeholder='Full name'
            required
          />
          <input
            className='field'
            value={profileForm.phone}
            onChange={(event) => setProfileForm((form) => ({ ...form, phone: event.target.value }))}
            placeholder='Phone number'
          />
          <button className='button-primary w-fit px-6 sm:col-span-2' disabled={savingProfile}>
            <Save size={17} />
            {savingProfile ? 'Saving' : 'Save profile'}
          </button>
        </form>
      </CustomerPanel>
    </div>
  );
};

export default Profile;
