const Title = ({ text1, text2 }) => {
  return (
    <div className='inline-flex items-center gap-3'>
      <p className='text-xl font-black text-[#101828] sm:text-2xl'>
        <span className='text-[#7f8899]'>{text1}</span>{' '}
        <span>{text2}</span>
      </p>
      <span className='h-[2px] w-10 rounded-full bg-gradient-to-r from-[#b65b6b] to-[#707762]' />
    </div>
  );
};

export default Title;
