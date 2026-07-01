import { Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import Navbar from './Components/Navbar';
import Sidebar from './Components/Sidebar';
import Catalog from './Pages/Catalog';
import Coupons from './Pages/Coupons';
import Dashboard from './Pages/Dashboard';
import Inventory from './Pages/Inventory';
import Orders from './Pages/Orders';
import Returns from './Pages/Returns';
import Reviews from './Pages/Reviews';
import { useEffect, useState } from 'react';
import Login from './Components/Login';
import { ToastContainer } from 'react-toastify';

const configuredBackendUrl = import.meta.env.VITE_BACKEND_URL?.replace(/\/+$/, '');

// Production requests stay on the CloudFront origin, which proxies /api to the ALB.
// This avoids HTTPS pages making mixed-content requests to the HTTP-only ALB.
export const backendUrl =
  configuredBackendUrl || (import.meta.env.DEV ? 'http://localhost:4000' : '');
export const currency = '₹';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }, [token]);

  return (
    <div className='min-h-screen'>
      <ToastContainer toastClassName='!rounded-lg !shadow-xl' />
      {token === '' ? (
        <Login setToken={setToken} />
      ) : (
        <>
          <Navbar setToken={setToken} />
          <div className='flex w-full'>
            <Sidebar />
            <main className='min-h-[calc(100vh-73px)] flex-1 px-4 py-6 text-base text-[#667085] sm:px-6 lg:px-8'>
              <Routes>
                <Route path='/' element={<Navigate to='/dashboard' replace />} />
                <Route path='/dashboard' element={<Dashboard token={token} />} />
                <Route path='/catalog' element={<Catalog token={token} />} />
                <Route path='/orders' element={<Orders token={token} />} />
                <Route path='/inventory' element={<Inventory token={token} />} />
                <Route path='/coupons' element={<Coupons token={token} />} />
                <Route path='/returns' element={<Returns token={token} />} />
                <Route path='/reviews' element={<Reviews token={token} />} />
                <Route path='*' element={<Navigate to='/dashboard' replace />} />
              </Routes>
            </main>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
