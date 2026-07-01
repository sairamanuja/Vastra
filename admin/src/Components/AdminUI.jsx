import { LoaderCircle } from 'lucide-react';

export const PageHeader = ({ eyebrow, title, copy, action }) => (
  <section className='mb-6 flex flex-col gap-4 border-b border-[#eadbd6] pb-6 lg:flex-row lg:items-end lg:justify-between'>
    <div>
      {eyebrow && <p className='admin-eyebrow'>{eyebrow}</p>}
      <h1 className='mt-2 max-w-3xl text-3xl font-black leading-tight text-[#101828] sm:text-4xl'>
        {title}
      </h1>
      {copy && (
        <p className='mt-3 max-w-2xl text-sm font-semibold leading-7 text-[#667085]'>
          {copy}
        </p>
      )}
    </div>
    {action}
  </section>
);

export const StatCard = ({ icon: Icon, label, value, tone = 'dark', meta }) => (
  <div className={`admin-stat admin-stat-${tone}`}>
    <span className='admin-stat-icon'>{Icon && <Icon size={20} />}</span>
    <p className='mt-5 text-sm font-black text-current/70'>{label}</p>
    <p className='mt-2 text-3xl font-black'>{value}</p>
    {meta && <p className='mt-2 text-xs font-bold text-current/55'>{meta}</p>}
  </div>
);

export const StatusBadge = ({ value }) => {
  const normalized = String(value || 'unknown').toLowerCase();
  const tone = normalized.includes('paid') || normalized.includes('active') || normalized.includes('delivered') || normalized.includes('approved')
    ? 'green'
    : normalized.includes('pending') || normalized.includes('draft') || normalized.includes('placed') || normalized.includes('requested')
      ? 'blue'
      : normalized.includes('cancel') || normalized.includes('failed') || normalized.includes('archived') || normalized.includes('reject')
        ? 'red'
        : 'neutral';

  return <span className={`status-badge status-${tone}`}>{String(value || 'unknown').replaceAll('_', ' ')}</span>;
};

export const EmptyState = ({ title, copy }) => (
  <div className='admin-empty'>
    <p className='text-lg font-black text-[#101828]'>{title}</p>
    <p className='mt-2 text-sm font-semibold text-[#667085]'>{copy}</p>
  </div>
);

export const LoadingState = ({ label = 'Loading admin data' }) => (
  <div className='admin-empty'>
    <LoaderCircle className='mx-auto animate-spin text-[#b65b6b]' />
    <p className='mt-3 text-sm font-black text-[#101828]'>{label}</p>
  </div>
);

export const TableShell = ({ children }) => (
  <div className='overflow-hidden rounded-lg border border-[#eadbd6] bg-white shadow-[0_22px_60px_rgba(16,24,40,0.06)]'>
    <div className='overflow-x-auto'>{children}</div>
  </div>
);

export const Field = ({ label, children }) => (
  <label className='block'>
    <span className='mb-2 block text-xs font-black uppercase text-[#667085]'>{label}</span>
    {children}
  </label>
);
