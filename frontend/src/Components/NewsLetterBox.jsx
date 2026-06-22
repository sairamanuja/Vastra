const NewsLetterBox = () => {
  const onSubmitHandler = (e) => {
    e.preventDefault();
    alert('Subscribed successfully!');
  };

  return (
    <section className='mx-auto mb-20 mt-10 max-w-5xl overflow-hidden rounded-lg border border-[#eadbd6] bg-[#fffaf7] text-center shadow-[0_24px_70px_rgba(16,24,40,0.08)]'>
      <div className='mx-auto max-w-3xl px-6 py-10 sm:px-10 sm:py-12'>
      <p className='eyebrow justify-center'>Private list</p>
      <h2 className='mt-3 text-3xl font-black text-[#101828] sm:text-4xl'>
        Get early access to the next drop.
      </h2>
      <p className='mx-auto mt-3 max-w-xl text-sm leading-7 text-[#667085] sm:text-base'>
        Be first in line for new arrivals, seasonal edits, and limited offers.
      </p>

      <form
        onSubmit={onSubmitHandler}
        className='mx-auto mt-6 flex w-full max-w-xl flex-col gap-3 rounded-lg border border-[#eadbd6] bg-white p-2 shadow-[0_14px_40px_rgba(16,24,40,0.06)] sm:flex-row'
      >
        <input
          type='email'
          placeholder='Enter your email'
          className='field border-none bg-transparent shadow-none focus:shadow-none'
          required
        />
        <button
          type='submit'
          className='button-primary px-6'
        >
          Subscribe
        </button>
      </form>
      </div>
    </section>
  );
};

export default NewsLetterBox;
