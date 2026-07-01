const BrandLogo = ({ showSubline = false, inverse = false }) => {
  return (
    <span className='inline-flex items-center gap-3'>
      <span
        className='relative inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#101828] shadow-[0_12px_30px_rgba(16,24,40,0.18)]'
        aria-hidden='true'
      >
        <svg viewBox='0 0 48 48' className='h-[78%] w-[78%]'>
          <path
            d='M12 13.5L22.7 35L36 13.5'
            fill='none'
            stroke='white'
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth='5.5'
          />
          <path
            d='M29.2 34.6L39 17'
            fill='none'
            stroke='#d98b98'
            strokeLinecap='round'
            strokeWidth='3.2'
          />
          <circle cx='35.5' cy='35.5' r='3.4' fill='#d98b98' />
        </svg>
      </span>
      <span className='leading-none'>
        <span className={`block text-2xl font-black tracking-normal ${inverse ? 'text-white' : 'text-[#101828]'}`}>
          Vastra<span className='text-[#d98b98]'>.</span>
        </span>
        {showSubline && (
          <span className={`mt-1 block text-[10px] font-black uppercase tracking-normal ${inverse ? 'text-white/60' : 'text-[#667085]'}`}>
            Retail operations
          </span>
        )}
      </span>
    </span>
  );
};

export default BrandLogo;
