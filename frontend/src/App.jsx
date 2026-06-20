import { Route, Routes } from 'react-router-dom';
import './App.css';
import Home from './Pages/Home';
import Collection from './Pages/Collection';
import About from './Pages/About';
import Contact from './Pages/Contact';
import Product from './Pages/Product';
import Cart from './Pages/Cart';
import Login from './Pages/Login';
import PlaceOrder from './Pages/PlaceOrder';
import Orders from './Pages/Orders';
import Account from './Pages/Account';
import Profile from './Pages/Profile';
import Addresses from './Pages/Addresses';
import Wishlist from './Pages/Wishlist';
import Navbar from './Components/Navbar';
import Footer from './Components/Footer';
import SearchBar from './Components/SearchBar';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Verify from './Pages/Verify';

function App() {
  return (
    <div className='min-h-screen overflow-x-hidden'>
      <ToastContainer
        position='top-right'
        toastClassName='!rounded-lg !shadow-xl'
        progressClassName='!bg-[#b65b6b]'
      />
      <Navbar />
      <SearchBar />
      <main className='premium-shell px-4 sm:px-6 lg:px-10'>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/collection' element={<Collection />} />
          <Route path='/about' element={<About />} />
          <Route path='/contact' element={<Contact />} />
          <Route path='/product/:productId' element={<Product />} />
          <Route path='/cart' element={<Cart />} />
          <Route path='/login' element={<Login />} />
          <Route path='/place-order' element={<PlaceOrder />} />
          <Route path='/orders' element={<Orders />} />
          <Route path='/account' element={<Account />} />
          <Route path='/profile' element={<Profile />} />
          <Route path='/addresses' element={<Addresses />} />
          <Route path='/wishlist' element={<Wishlist />} />
          <Route path='/verify' element={<Verify />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
