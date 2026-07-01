import { LogOut, Search } from 'lucide-react';
import BrandLogo from './BrandLogo';

const Navbar = ({ setToken }) => {
  return (
    <header className='sticky top-0 z-30 border-b border-[#eadbd6] bg-white/88 backdrop-blur-xl'>
      <div className='flex items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8'>
        <div className='flex items-center gap-3'>
          <BrandLogo showSubline />
        </div>

        <div className='hidden min-h-11 w-full max-w-md items-center gap-3 rounded-lg border border-[#eadbd6] bg-[#fffaf7] px-4 text-sm font-semibold text-[#667085] lg:flex'>
          <Search size={17} />
          Search lives inside each workspace
        </div>

        <button
          onClick={() => setToken('')}
          className='admin-button admin-button-secondary !min-h-10 px-4 text-xs sm:text-sm'
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </header>
  );
};

export default Navbar;
