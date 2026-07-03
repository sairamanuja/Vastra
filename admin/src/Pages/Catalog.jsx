import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { Archive, Check, ImagePlus, PackagePlus, Plus, Save, Search, Trash2 } from 'lucide-react';
import {
  EmptyState,
  Field,
  LoadingState,
  PageHeader,
  StatusBadge,
  TableShell,
} from '../Components/AdminUI';
import { adminRequest, getErrorMessage, money } from '../lib/adminApi';

const blankProduct = {
  title: '',
  description: '',
  brand: 'Vastra',
  category: 'Men',
  subCategory: 'Topwear',
  status: 'active',
  bestseller: false,
  seoTitle: '',
  seoDescription: '',
  tags: 'Topwear',
  price: '',
  mrp: '',
};

const blankVariant = {
  size: 'M',
  color: '',
  sku: '',
  barcode: '',
  price: '',
  mrp: '',
  currency: 'INR',
  status: 'active',
};

const Catalog = ({ token }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [form, setForm] = useState(blankProduct);
  const [files, setFiles] = useState([]);
  const [variants, setVariants] = useState([{ ...blankVariant }]);
  const [selected, setSelected] = useState(null);
  const [variantDraft, setVariantDraft] = useState(blankVariant);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (query) params.set('q', query);
      if (status) params.set('status', status);
      const data = await adminRequest(token, {
        method: 'GET',
        url: `/api/admin/products?${params.toString()}`,
      });
      setProducts(data.products);
      if (selected) {
        const updated = data.products.find((product) => product.id === selected.id);
        setSelected(updated || null);
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [token]);

  const productStats = useMemo(() => {
    return {
      active: products.filter((product) => product.status === 'active').length,
      draft: products.filter((product) => product.status === 'draft').length,
      variants: products.reduce((total, product) => total + product.variantsCount, 0),
    };
  }, [products]);

  const submitProduct = async (event) => {
    event.preventDefault();
    if (files.length === 0) {
      toast.error('Add at least one product image');
      return;
    }
    if (variants.length === 0 || variants.some((variant) => !variant.price)) {
      toast.error('Add at least one priced variant');
      return;
    }

    try {
      const body = new FormData();
      body.append(
        'product',
        JSON.stringify({
          ...form,
          tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
          variants: variants.map((variant) => ({
            ...variant,
            price: variant.price || form.price,
            mrp: variant.mrp || form.mrp || variant.price || form.price,
          })),
        })
      );
      files.forEach((file) => body.append('images', file));
      const data = await adminRequest(token, {
        method: 'POST',
        url: '/api/admin/products',
        data: body,
      });
      toast.success(data.message);
      setForm(blankProduct);
      setFiles([]);
      setVariants([{ ...blankVariant }]);
      await fetchProducts();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const updateProduct = async () => {
    if (!selected) return;
    try {
      const data = await adminRequest(token, {
        method: 'PATCH',
        url: `/api/admin/products/${selected.id}`,
        data: {
          title: selected.title,
          description: selected.description,
          brand: selected.brand,
          category: selected.category,
          subCategory: selected.subCategory,
          status: selected.status,
          bestseller: selected.bestseller,
          seoTitle: selected.seoTitle,
          seoDescription: selected.seoDescription,
          tags: selected.tags,
        },
      });
      toast.success(data.message);
      await fetchProducts();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const saveVariant = async () => {
    if (!selected) return;
    try {
      const data = await adminRequest(token, {
        method: 'POST',
        url: `/api/admin/products/${selected.id}/variants`,
        data: variantDraft,
      });
      toast.success(data.message);
      setVariantDraft(blankVariant);
      await fetchProducts();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const archiveProduct = async (product) => {
    try {
      const data = await adminRequest(token, {
        method: 'DELETE',
        url: `/api/admin/products/${product.id}`,
      });
      toast.success(data.message);
      if (selected?.id === product.id) setSelected(null);
      await fetchProducts();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const archiveVariant = async (variantId) => {
    try {
      const data = await adminRequest(token, {
        method: 'DELETE',
        url: `/api/admin/variants/${variantId}`,
      });
      toast.success(data.message);
      await fetchProducts();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow='Catalog command'
        title='Build products as sellable systems, not flat cards.'
        copy='Create media-rich products, manage merchandising status, and tune every variant/SKU from one workspace.'
      />

      <section className='mb-6 grid gap-3 sm:grid-cols-3'>
        {[
          ['Active products', productStats.active],
          ['Drafts', productStats.draft],
          ['Variants', productStats.variants],
        ].map(([label, value]) => (
          <div key={label} className='admin-panel p-4'>
            <p className='text-xs font-black uppercase text-[#667085]'>{label}</p>
            <p className='mt-2 text-3xl font-black text-[#101828]'>{value}</p>
          </div>
        ))}
      </section>

      <section className='grid gap-6 xl:grid-cols-[420px_1fr]'>
        <form onSubmit={submitProduct} className='admin-card p-5'>
          <p className='admin-eyebrow'>New product</p>
          <h2 className='mt-3 text-2xl font-black text-[#101828]'>Publish a style</h2>
          <div className='mt-5 grid gap-4'>
            <Field label='Title'>
              <input className='admin-field' value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </Field>
            <Field label='Description'>
              <textarea className='admin-field min-h-28 resize-none' value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
            </Field>
            <div className='grid gap-3 sm:grid-cols-2'>
              <Field label='Category'>
                <select className='admin-field' value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option>Men</option>
                  <option>Women</option>
                  <option>Kids</option>
                </select>
              </Field>
              <Field label='Sub category'>
                <select className='admin-field' value={form.subCategory} onChange={(e) => setForm({ ...form, subCategory: e.target.value, tags: e.target.value })}>
                  <option>Topwear</option>
                  <option>Bottomwear</option>
                  <option>Winterwear</option>
                </select>
              </Field>
            </div>
            <div className='grid gap-3 sm:grid-cols-2'>
              <Field label='Brand'>
                <input className='admin-field' value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
              </Field>
              <Field label='Status'>
                <select className='admin-field' value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value='active'>Active</option>
                  <option value='draft'>Draft</option>
                  <option value='archived'>Archived</option>
                </select>
              </Field>
            </div>
            <Field label='Images'>
              <label className='flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#d9c4bf] bg-[#fffaf7] p-4 text-center text-sm font-black text-[#667085]'>
                <ImagePlus className='mb-2 text-[#b65b6b]' />
                {files.length > 0 ? `${files.length} image selected` : 'Upload product images'}
                <input type='file' multiple accept='image/*' className='hidden' onChange={(e) => setFiles(Array.from(e.target.files || []))} />
              </label>
            </Field>
            <label className='flex items-center gap-3 rounded-lg border border-[#eadbd6] bg-[#fffaf7] p-3 text-sm font-black text-[#101828]'>
              <input type='checkbox' checked={form.bestseller} onChange={(e) => setForm({ ...form, bestseller: e.target.checked })} />
              Mark as bestseller
            </label>
          </div>

          <div className='mt-5 border-t border-[#eadbd6] pt-5'>
            <p className='text-sm font-black text-[#101828]'>Variants</p>
            <div className='mt-3 grid gap-3'>
              {variants.map((variant, index) => (
                <div key={index} className='grid gap-2 rounded-lg border border-[#eadbd6] p-3 sm:grid-cols-3'>
                  <input className='admin-field' placeholder='Size' value={variant.size} onChange={(e) => setVariants((prev) => prev.map((item, i) => i === index ? { ...item, size: e.target.value } : item))} />
                  <input className='admin-field' placeholder='Color' value={variant.color} onChange={(e) => setVariants((prev) => prev.map((item, i) => i === index ? { ...item, color: e.target.value } : item))} />
                  <input className='admin-field' placeholder='Price' type='number' value={variant.price} onChange={(e) => setVariants((prev) => prev.map((item, i) => i === index ? { ...item, price: e.target.value } : item))} />
                </div>
              ))}
            </div>
            <button type='button' className='admin-button admin-button-secondary mt-3 w-full' onClick={() => setVariants((prev) => [...prev, { ...blankVariant }])}>
              <Plus size={16} />
              Add variant
            </button>
          </div>
          <button className='admin-button mt-5 w-full' type='submit'>
            <PackagePlus size={18} />
            Create product
          </button>
        </form>

        <div className='grid gap-6'>
          <div className='admin-panel flex flex-col gap-3 p-3 lg:flex-row'>
            <div className='flex min-h-11 flex-1 items-center gap-3 rounded-lg border border-[#eadbd6] bg-white px-3'>
              <Search size={17} className='text-[#b65b6b]' />
              <input className='w-full border-none bg-transparent font-bold outline-none' placeholder='Search products, brand, slug' value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <select className='admin-field lg:w-44' value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value=''>All status</option>
              <option value='active'>Active</option>
              <option value='draft'>Draft</option>
              <option value='archived'>Archived</option>
            </select>
            <button className='admin-button' onClick={fetchProducts}>Apply</button>
          </div>

          {loading ? <LoadingState /> : products.length === 0 ? (
            <EmptyState title='No products found' copy='Create a product or adjust your filters.' />
          ) : (
            <TableShell>
              <table className='admin-table'>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Variants</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <button className='grid grid-cols-[52px_1fr] items-center gap-3 text-left' onClick={() => {
                          setSelected(product);
                          setVariantDraft({
                            ...blankVariant,
                            price: product.priceRange.min,
                            mrp: product.priceRange.max,
                          });
                        }}>
                          <img className='h-14 w-14 rounded-lg object-cover' src={product.image?.[0]} alt={product.title} />
                          <span>
                            <span className='block font-black'>{product.title}</span>
                            <span className='text-xs font-bold text-[#667085]'>{product.brand}</span>
                          </span>
                        </button>
                      </td>
                      <td>{product.category} / {product.subCategory}</td>
                      <td>{money(product.priceRange.min)}{product.priceRange.max !== product.priceRange.min ? ` - ${money(product.priceRange.max)}` : ''}</td>
                      <td>{product.variantsCount}</td>
                      <td><StatusBadge value={product.status} /></td>
                      <td>
                        <button className='admin-button admin-button-danger !min-h-9 px-3' onClick={() => archiveProduct(product)}>
                          <Archive size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableShell>
          )}
        </div>
      </section>

      {selected && (
        <section className='admin-card mt-6 p-5'>
          <div className='flex flex-col gap-3 border-b border-[#eadbd6] pb-4 lg:flex-row lg:items-center lg:justify-between'>
            <div>
              <p className='admin-eyebrow'>Product detail</p>
              <h2 className='mt-2 text-2xl font-black text-[#101828]'>{selected.title}</h2>
            </div>
            <button className='admin-button' onClick={updateProduct}>
              <Save size={17} />
              Save product
            </button>
          </div>
          <div className='mt-5 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]'>
            <div className='grid gap-3'>
              <Field label='Title'><input className='admin-field' value={selected.title} onChange={(e) => setSelected({ ...selected, title: e.target.value })} /></Field>
              <Field label='Description'><textarea className='admin-field min-h-28 resize-none' value={selected.description} onChange={(e) => setSelected({ ...selected, description: e.target.value })} /></Field>
              <div className='grid gap-3 sm:grid-cols-2'>
                <Field label='Status'>
                  <select className='admin-field' value={selected.status} onChange={(e) => setSelected({ ...selected, status: e.target.value })}>
                    <option value='active'>Active</option>
                    <option value='draft'>Draft</option>
                    <option value='archived'>Archived</option>
                  </select>
                </Field>
                <Field label='SEO title'><input className='admin-field' value={selected.seoTitle || ''} onChange={(e) => setSelected({ ...selected, seoTitle: e.target.value })} /></Field>
              </div>
              <Field label='SEO description'><textarea className='admin-field min-h-24 resize-none' value={selected.seoDescription || ''} onChange={(e) => setSelected({ ...selected, seoDescription: e.target.value })} /></Field>
              <label className='flex items-center gap-3 rounded-lg border border-[#eadbd6] bg-[#fffaf7] p-3 text-sm font-black text-[#101828]'>
                <input type='checkbox' checked={selected.bestseller} onChange={(e) => setSelected({ ...selected, bestseller: e.target.checked })} />
                Bestseller merchandising flag
              </label>
            </div>
            <div>
              <h3 className='text-lg font-black text-[#101828]'>Variants and SKUs</h3>
              <div className='mt-3 grid gap-2'>
                {selected.variants.map((variant) => (
                  <div key={variant.id} className='grid gap-3 rounded-lg border border-[#eadbd6] p-3 lg:grid-cols-[1fr_auto] lg:items-center'>
                    <div>
                      <p className='font-black text-[#101828]'>{variant.sku}</p>
                      <p className='mt-1 text-xs font-bold text-[#667085]'>Size {variant.size || 'Any'} / {variant.color || 'No color'} / {money(variant.price)} / Stock {variant.stock}</p>
                    </div>
                    <button className='admin-button admin-button-danger !min-h-9 px-3' onClick={() => archiveVariant(variant.id)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
              <div className='mt-4 rounded-lg border border-[#eadbd6] bg-[#fffaf7] p-3'>
                <p className='mb-3 text-sm font-black text-[#101828]'>Add / update variant</p>
                <div className='grid gap-2 sm:grid-cols-3'>
                  <input className='admin-field' placeholder='SKU optional' value={variantDraft.sku} onChange={(e) => setVariantDraft({ ...variantDraft, sku: e.target.value })} />
                  <input className='admin-field' placeholder='Size' value={variantDraft.size} onChange={(e) => setVariantDraft({ ...variantDraft, size: e.target.value })} />
                  <input className='admin-field' placeholder='Color' value={variantDraft.color} onChange={(e) => setVariantDraft({ ...variantDraft, color: e.target.value })} />
                  <input className='admin-field' placeholder='Price' type='number' value={variantDraft.price} onChange={(e) => setVariantDraft({ ...variantDraft, price: e.target.value })} />
                  <input className='admin-field' placeholder='MRP' type='number' value={variantDraft.mrp} onChange={(e) => setVariantDraft({ ...variantDraft, mrp: e.target.value })} />
                  <select className='admin-field' value={variantDraft.status} onChange={(e) => setVariantDraft({ ...variantDraft, status: e.target.value })}>
                    <option value='active'>Active</option>
                    <option value='inactive'>Inactive</option>
                    <option value='discontinued'>Discontinued</option>
                  </select>
                </div>
                <button className='admin-button mt-3' onClick={saveVariant}>
                  <Check size={16} />
                  Save variant
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Catalog;
