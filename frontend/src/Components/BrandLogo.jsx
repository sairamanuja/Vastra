const sizeMap = {
  sm: {
    mark: 'h-9 w-9',
    name: 'text-2xl',
    sub: 'text-[9px]',
  },
  md: {
    mark: 'h-10 w-10',
    name: 'text-3xl',
    sub: 'text-[10px]',
  },
};

const BrandLogo = ({ size = 'md', showSubline = false, className = '' }) => {
  const config = sizeMap[size] || sizeMap.md;

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <span
        className={`${config.mark} relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md bg-[#101828] shadow-[0_12px_30px_rgba(16,24,40,0.18)]`}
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
        <span className={`${config.name} block font-black tracking-normal text-[#101828]`}>
          Vastra<span className='text-[#d98b98]'>.</span>
        </span>
        {showSubline && (
          <span className={`${config.sub} mt-1 block font-black uppercase tracking-normal text-[#667085]`}>
            Premium fashion studio
          </span>
        )}
      </span>
    </span>
  );
};

export default BrandLogo;

