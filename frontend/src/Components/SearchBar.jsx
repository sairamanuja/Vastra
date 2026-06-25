import { useContext, useEffect, useRef, useState } from 'react';
import { ShopContext } from '../Context/ShopContext';
import { useLocation } from 'react-router-dom';
import { Search, X } from 'lucide-react';

const SearchBar = () => {
  // Extract context values related to search and visibility from ShopContext
  const { search, setSearch, showSearch, setShowSearch } =
    useContext(ShopContext);

  // Local state to control visibility and animation of the search bar
  const [visible, setVisible] = useState(showSearch);
  const [animate, setAnimate] = useState('');
  const inputRef = useRef(null);

  // Get current URL path
  const location = useLocation();

  // Effect to update the search bar visibility and animation based on URL path and showSearch

  useEffect(() => {
    if (location.pathname.includes('collection')) {
      // Show the search bar and apply the scale-up animation if it includes 'collection' page

      setVisible(true);
      setAnimate('animate-scale-up-center');
      if (showSearch) {
        window.setTimeout(() => inputRef.current?.focus(), 80);
      }
    } else {
      // Hide the search bar if doesn`t includes 'collection' page
      setVisible(false);
    }
  }, [location, showSearch]); // Update visibility when location and showSearch change

  const handleClose = () => {
    setAnimate('animate-scale-down-center');
    setTimeout(() => setShowSearch(false), 400); // Hide the search bar after a delay to match the duration of the scale-down animation
  };

  // Conditionally render the search bar based on visibility and showSearch state
  return visible && showSearch ? (
    <div className={`sticky top-[73px] z-30 border-b border-[#d9e2ef] bg-white/88 px-4 text-center backdrop-blur-xl ${animate} `}>
      <div className='my-5 inline-flex w-full max-w-xl items-center justify-center rounded-lg border border-[#d9e2ef] bg-white px-4 py-3 shadow-sm'>
        <Search size={18} className='mr-3 text-[#667085]' />
        <input
          ref={inputRef}
          type='text'
          placeholder='Search collection...'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className='flex-1 bg-inherit text-sm font-semibold outline-none'
        ></input>
        <button onClick={handleClose} aria-label='Close search'>
          <X size={18} className='text-[#667085]' />
        </button>
      </div>
    </div>
  ) : null; // Render nothing if visible or showSearch is false
};

export default SearchBar;
