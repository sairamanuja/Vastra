import { useState } from 'react';
import { assets } from '../assets/assets';
import axios from 'axios';
import { backendUrl } from '../App';
import { toast } from 'react-toastify';
import { ImagePlus, PackagePlus, Sparkles } from 'lucide-react';

const Add = ({ token }) => {
  const [image1, setImage1] = useState(false);
  const [image2, setImage2] = useState(false);
  const [image3, setImage3] = useState(false);
  const [image4, setImage4] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Men');
  const [subCategory, setSubCategory] = useState('Topwear');
  const [price, setPrice] = useState('');
  const [sizes, setSizes] = useState([]);
  const [bestSeller, setBestSeller] = useState(false);

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();

      formData.append('name', name);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('subCategory', subCategory);
      formData.append('price', price);
      formData.append('sizes', JSON.stringify(sizes));
      formData.append('bestseller', bestSeller ? 'true' : 'false');

      image1 && formData.append('image1', image1);
      image2 && formData.append('image2', image2);
      image3 && formData.append('image3', image3);
      image4 && formData.append('image4', image4);

      const response = await axios.post(
        backendUrl + '/api/product/add',
        formData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (response.data.success) {
        toast.success(response.data.message);
        setName('');
        setDescription('');
        setPrice('');
        setSizes([]);
        setImage1(false);
        setImage2(false);
        setImage3(false);
        setImage4(false);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.response.data.message);
    }
  };

  return (
    <form onSubmit={onSubmitHandler} className='mx-auto max-w-5xl'>
      <div className='admin-card mb-6 p-6'>
        <p className='admin-chip w-fit'><PackagePlus size={14} /> Product publishing</p>
        <h1 className='mt-4 text-3xl font-black text-[#101828]'>Add a new style</h1>
        <p className='mt-2 max-w-2xl text-sm font-semibold leading-7 text-[#667085]'>
          Create a polished product listing with images, category, pricing, sizes,
          and merchandising flags.
        </p>
      </div>

      <div className='grid gap-6 lg:grid-cols-[0.95fr_1.05fr]'>
      <section className='admin-card p-5'>
        <p className='mb-4 flex items-center gap-2 text-sm font-black text-[#101828]'>
          <ImagePlus size={18} />
          Upload Images
        </p>

        <div className='grid grid-cols-2 gap-3'>
          <label htmlFor='image1'>
            <img
              className='aspect-square w-full cursor-pointer rounded-lg border border-dashed border-[#b8c4d6] object-cover p-2'
              src={!image1 ? assets.upload_area : URL.createObjectURL(image1)}
              alt='Upload product image 1'
            />
            <input
              onChange={(e) => {
                setImage1(e.target.files[0]);
              }}
              type='file'
              id='image1'
              hidden
            />
          </label>
          <label htmlFor='image2'>
            <img
              className='aspect-square w-full cursor-pointer rounded-lg border border-dashed border-[#b8c4d6] object-cover p-2'
              src={!image2 ? assets.upload_area : URL.createObjectURL(image2)}
              alt='Upload product image 2'
            />
            <input
              onChange={(e) => {
                setImage2(e.target.files[0]);
              }}
              type='file'
              id='image2'
              hidden
            />
          </label>
          <label htmlFor='image3'>
            <img
              className='aspect-square w-full cursor-pointer rounded-lg border border-dashed border-[#b8c4d6] object-cover p-2'
              src={!image3 ? assets.upload_area : URL.createObjectURL(image3)}
              alt='Upload product image 3'
            />
            <input
              onChange={(e) => {
                setImage3(e.target.files[0]);
              }}
              type='file'
              id='image3'
              hidden
            />
          </label>
          <label htmlFor='image4'>
            <img
              className='aspect-square w-full cursor-pointer rounded-lg border border-dashed border-[#b8c4d6] object-cover p-2'
              src={!image4 ? assets.upload_area : URL.createObjectURL(image4)}
              alt='Upload product image 4'
            />
            <input
              onChange={(e) => {
                setImage4(e.target.files[0]);
              }}
              type='file'
              id='image4'
              hidden
            />
          </label>
        </div>
      </section>

      <section className='admin-card flex flex-col gap-4 p-5'>
      <div>
        <p className='mb-2 text-sm font-black text-[#101828]'>Product Name</p>
        <input
          onChange={(e) => setName(e.target.value)}
          value={name}
          className='admin-field'
          type='text'
          placeholder='Type here'
          required
        />
      </div>

      {/* Product Description */}
      <div>
        <p className='mb-2 text-sm font-black text-[#101828]'>Product Description</p>
        <textarea
          onChange={(e) => setDescription(e.target.value)}
          value={description}
          className='admin-field min-h-28 resize-none'
          type='text'
          placeholder='Write content here'
          required
        />
      </div>

      {/* Product category */}
      <div className='grid gap-3 sm:grid-cols-3'>
        <div>
          <p className='mb-2 text-sm font-black text-[#101828]'>Product Category</p>
          <select
            onChange={(e) => setCategory(e.target.value)}
            className='admin-field'
            name='category'
            id='category'
          >
            <option value='Men'>Men</option>
            <option value='Women'>Women</option>
            <option value='Kids'>Kids</option>
          </select>
        </div>

        {/* Product Sub category */}
        <div>
          <p className='mb-2 text-sm font-black text-[#101828]'>Product Sub category</p>
          <select
            onChange={(e) => setSubCategory(e.target.value)}
            className='admin-field'
            name='category'
            id='category'
          >
            <option value='Topwear'>Topwear</option>
            <option value='Bottomwear'>Bottomwear</option>
            <option value='Winterwear'>Winterwear</option>
          </select>
        </div>

        {/* product price */}
        <div>
          <p className='mb-2 text-sm font-black text-[#101828]'>Product Price</p>
          <input
            onChange={(e) => setPrice(e.target.value)}
            value={price}
            className='admin-field'
            type='number'
            placeholder='2500'
            required
          />
        </div>
      </div>

      <div>
        <p className='mb-2 text-sm font-black text-[#101828]'>Product Sizes</p>
        <div className='flex flex-wrap gap-3'>
          <div
            onClick={() =>
              setSizes((prev) =>
                prev.includes('S')
                  ? prev.filter((size) => size !== 'S')
                  : [...prev, 'S']
              )
            }
          >
            <p
              className={`${
                sizes.includes('S') ? 'bg-[#101828] text-white' : 'bg-[#eef3ff] text-[#667085]'
              } rounded-md px-4 py-2 cursor-pointer font-black`}
            >
              S
            </p>
          </div>

          <div
            onClick={() =>
              setSizes((prev) =>
                prev.includes('M')
                  ? prev.filter((size) => size !== 'M')
                  : [...prev, 'M']
              )
            }
          >
            <p
              className={`${
                sizes.includes('M') ? 'bg-[#101828] text-white' : 'bg-[#eef3ff] text-[#667085]'
              } rounded-md px-4 py-2 cursor-pointer font-black`}
            >
              M
            </p>
          </div>

          <div
            onClick={() =>
              setSizes((prev) =>
                prev.includes('L')
                  ? prev.filter((size) => size !== 'L')
                  : [...prev, 'L']
              )
            }
          >
            <p
              className={`${
                sizes.includes('L') ? 'bg-[#101828] text-white' : 'bg-[#eef3ff] text-[#667085]'
              } rounded-md px-4 py-2 cursor-pointer font-black`}
            >
              L
            </p>
          </div>

          <div
            onClick={() =>
              setSizes((prev) =>
                prev.includes('XL')
                  ? prev.filter((size) => size !== 'XL')
                  : [...prev, 'XL']
              )
            }
          >
            <p
              className={`${
                sizes.includes('XL') ? 'bg-[#101828] text-white' : 'bg-[#eef3ff] text-[#667085]'
              } rounded-md px-4 py-2 cursor-pointer font-black`}
            >
              XL
            </p>
          </div>

          <div
            onClick={() =>
              setSizes((prev) =>
                prev.includes('XXL')
                  ? prev.filter((size) => size !== 'XXL')
                  : [...prev, 'XXL']
              )
            }
          >
            <p
              className={`${
                sizes.includes('XXL') ? 'bg-[#101828] text-white' : 'bg-[#eef3ff] text-[#667085]'
              } rounded-md px-4 py-2 cursor-pointer font-black`}
            >
              XXL
            </p>
          </div>
        </div>
      </div>

      <div className='flex items-center gap-3 rounded-lg border border-[#d9e2ef] bg-[#f6f8fb] p-4'>
        <input
          onChange={() => setBestSeller((prev) => !prev)}
          checked={bestSeller}
          className='h-4 w-4 cursor-pointer accent-[#2457ff]'
          type='checkbox'
          name=''
          id='bestseller'
        />
        <label htmlFor='bestseller' className='flex cursor-pointer items-center gap-2 text-sm font-black text-[#101828]'>
          <Sparkles size={16} className='text-[#2457ff]' />
          Add to Bestseller
        </label>
      </div>

      <button
        type='submit'
        className='admin-button w-full'
      >
        <PackagePlus size={18} />
        Add Product
      </button>
      </section>
      </div>
    </form>
  );
};

export default Add;
