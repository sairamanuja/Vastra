import { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../Context/ShopContext';
import Title from '../Components/Title';
import ProductItem from '../Components/ProductItem';
import { Filter, SlidersHorizontal, X } from 'lucide-react';

const Collection = () => {
  const { products, search, showSearch } = useContext(ShopContext);
  const [showFilter, setShowFilter] = useState(false);
  const [filterProducts, setFilterProducts] = useState([]);
  const [category, setCategory] = useState([]);
  const [subCategory, setSubCategory] = useState([]);
  const [sortType, setSortType] = useState('relevant');

  const toggleCategory = (e) => {
    const value = e.target.value;

    category.includes(value)
      ? setCategory((prev) => prev.filter((item) => item !== value))
      : setCategory((prev) => [...prev, value]);
  };

  const toggleSubCategory = (e) => {
    const value = e.target.value;

    subCategory.includes(value)
      ? setSubCategory((prev) => prev.filter((item) => item !== value))
      : setSubCategory((prev) => [...prev, value]);
  };

  const applyFilter = () => {
    if (!products || products.length === 0) {
      setFilterProducts([]);
      return;
    }

    let productsCopy = products.slice();
    const normalizedQuery = search.toLowerCase().trim();

    if (showSearch && normalizedQuery) {
      productsCopy = productsCopy.filter((item) => {
        const searchableText = [
          item.name,
          item.category,
          item.subCategory,
          item.brand,
          item.slug,
          ...(item.tags || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return searchableText.includes(normalizedQuery);
      });
    }

    if (category.length > 0) {
      productsCopy = productsCopy.filter((item) =>
        category.includes(item.category)
      );
    }
    if (subCategory.length > 0) {
      productsCopy = productsCopy.filter((item) =>
        subCategory.includes(item.subCategory)
      );
    }

    setFilterProducts(productsCopy);
  };

  const sortProducts = () => {
    if (filterProducts.length === 0) return;

    const filteredProdCopy = [...filterProducts];

    switch (sortType) {
      case 'low-high':
        setFilterProducts(filteredProdCopy.sort((a, b) => a.price - b.price));
        break;
      case 'high-low':
        setFilterProducts(filteredProdCopy.sort((a, b) => b.price - a.price));
        break;

      default:
        applyFilter();
        break;
    }
  };

  useEffect(() => {
    applyFilter();
  }, [category, subCategory, search, showSearch, products]);

  useEffect(() => {
    sortProducts();
  }, [sortType]);

  return (
    <div className='pt-10'>
      <div className='mb-8 rounded-lg border border-[#d9e2ef] bg-white p-6 shadow-xl'>
        <p className='eyebrow'>Curated aisles</p>
        <div className='mt-3 flex flex-col justify-between gap-4 md:flex-row md:items-end'>
          <div>
            <Title text1={'ALL'} text2={'COLLECTIONS'} />
            <p className='mt-3 max-w-2xl text-sm leading-7 text-[#667085]'>
              Browse curated essentials with fast filters, confident sorting,
              and product cards made for quick visual scanning.
            </p>
          </div>
          <p className='chip w-fit'>
            <SlidersHorizontal size={15} />
            {filterProducts.length} products
          </p>
        </div>
      </div>

    <div className='flex flex-col gap-6 lg:flex-row'>
      <aside className='min-w-64 lg:sticky lg:top-28 lg:h-fit'>
        <p
          onClick={() => {
            setShowFilter(!showFilter);
          }}
          className='mb-3 flex cursor-pointer items-center justify-between rounded-lg border border-[#d9e2ef] bg-white px-4 py-3 text-sm font-black text-[#101828] shadow-sm'
        >
          <span className='flex items-center gap-2'><Filter size={18} /> Filters</span>
          <X size={17} className={`lg:hidden ${showFilter ? '' : 'rotate-45'}`} />
        </p>

        <div className={`space-y-5 rounded-lg border border-[#d9e2ef] bg-white p-5 shadow-sm ${
            showFilter ? '' : 'hidden'
          } 
            lg:block`}
        >
        <div>
          <p className='mb-3 text-xs font-black uppercase text-[#101828]'>Categories</p>

          <div className='flex flex-col gap-2 text-sm font-semibold text-[#667085]'>
            <label className='flex gap-3 rounded-md px-2 py-2 hover:bg-[#f6f8fb]'>
              <input
                type='checkbox'
                className='w-4 accent-[#2457ff]'
                value={'Men'}
                onChange={toggleCategory}
              />
              Men
            </label>
            <label className='flex gap-3 rounded-md px-2 py-2 hover:bg-[#f6f8fb]'>
              <input
                type='checkbox'
                className='w-4 accent-[#2457ff]'
                value={'Women'}
                onChange={toggleCategory}
              />
              Women
            </label>
            <label className='flex gap-3 rounded-md px-2 py-2 hover:bg-[#f6f8fb]'>
              <input
                type='checkbox'
                className='w-4 accent-[#2457ff]'
                value={'Kids'}
                onChange={toggleCategory}
              />
              Kids
            </label>
          </div>
        </div>

        <div>
          <p className='mb-3 text-xs font-black uppercase text-[#101828]'>Types</p>

          <div className='flex flex-col gap-2 text-sm font-semibold text-[#667085]'>
            <label className='flex gap-3 rounded-md px-2 py-2 hover:bg-[#f6f8fb]'>
              <input
                type='checkbox'
                className='w-4 accent-[#13a38b]'
                value={'Topwear'}
                onChange={toggleSubCategory}
              />
              Topwear
            </label>
            <label className='flex gap-3 rounded-md px-2 py-2 hover:bg-[#f6f8fb]'>
              <input
                type='checkbox'
                className='w-4 accent-[#13a38b]'
                value={'Bottomwear'}
                onChange={toggleSubCategory}
              />
              Bottomwear
            </label>
            <label className='flex gap-3 rounded-md px-2 py-2 hover:bg-[#f6f8fb]'>
              <input
                type='checkbox'
                className='w-4 accent-[#13a38b]'
                value={'Winterwear'}
                onChange={toggleSubCategory}
              />
              Winterwear
            </label>
          </div>
        </div>
        </div>
      </aside>

      <div className='flex-1'>
        <div className='mb-5 flex justify-end'>
          <select
            onChange={(e) => {
              setSortType(e.target.value);
            }}
            value={sortType}
            className='select-field max-w-64 text-sm font-bold'
          >
            <option value='relevant'>Sort by: Relevant</option>
            <option value='low-high'>Sort by: Low to High</option>
            <option value='high-low'>Sort by: High to Low</option>
          </select>
        </div>

        {filterProducts.length === 0 ? (
          <div className='rounded-lg border border-dashed border-[#b8c4d6] bg-white p-10 text-center'>
            <p className='text-lg font-black text-[#101828]'>No products found</p>
            <p className='mt-2 text-sm text-[#667085]'>Try removing a filter or changing your search.</p>
          </div>
        ) : (
        <div className='grid grid-cols-2 gap-4 gap-y-6 lg:grid-cols-3 xl:grid-cols-4'>
          {filterProducts.map((product) => (
            <ProductItem
              key={product._id}
              id={product._id}
              image={product.image}
              name={product.name}
              price={product.price}
            />
          ))}
        </div>
        )}
      </div>
    </div>
    </div>
  );
};

export default Collection;
