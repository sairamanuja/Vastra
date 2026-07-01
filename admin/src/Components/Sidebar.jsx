import { NavLink } from 'react-router-dom';
import { createElement } from 'react';
import {
  BadgePercent,
  Boxes,
  ClipboardCheck,
  LayoutDashboard,
  PackageSearch,
  RotateCcw,
  ShoppingBag,
  Star,
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/catalog', label: 'Catalog', icon: PackageSearch },
  { to: '/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/inventory', label: 'Inventory', icon: Boxes },
  { to: '/coupons', label: 'Coupons', icon: BadgePercent },
  { to: '/returns', label: 'Returns', icon: RotateCcw },
  { to: '/reviews', label: 'Reviews', icon: Star },
];

const Sidebar = () => {
  return (
    <aside className='hidden min-h-[calc(100vh-73px)] w-72 border-r border-[#eadbd6] bg-white/72 p-4 backdrop-blur-xl md:block'>
      <div className='mb-5 rounded-lg bg-[#101828] p-4 text-white'>
        <p className='flex items-center gap-2 text-sm font-black'>
          <ClipboardCheck size={17} />
          Vastra HQ
        </p>
        <p className='mt-2 text-xs font-semibold leading-5 text-white/60'>
          Catalog, fulfilment, inventory, and customer operations.
        </p>
      </div>
      <nav className='flex flex-col gap-2 text-sm font-black'>
        {navItems.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className='flex items-center gap-3 rounded-lg border border-[#eadbd6] px-3 py-3 text-[#667085] transition hover:bg-white hover:text-[#101828]'
          >
            {createElement(icon, { size: 18 })}
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
