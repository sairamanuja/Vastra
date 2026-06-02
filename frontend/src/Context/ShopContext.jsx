import { createContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { products as sampleProducts } from '../assets/assets';

export const ShopContext = createContext();

const toCartMap = (items = []) => {
  const nextCart = {};

  items.forEach((item) => {
    const productId = item.productId || item._id || item.id;
    const size = item.size || item.sizeSnapshot || 'Default';
    if (!productId) return;
    if (!nextCart[productId]) nextCart[productId] = {};
    nextCart[productId][size] = item.quantity;
  });

  return nextCart;
};

const normalizeProducts = (products = []) =>
  products.map((product) => ({
    ...product,
    _id: product._id || product.id,
    name: product.name || product.title,
    image: product.image?.length ? product.image : product.media?.map((asset) => asset.url) || [],
    sizes: product.sizes?.length
      ? product.sizes
      : [...new Set((product.variants || []).map((variant) => variant.size).filter(Boolean))],
    price: Number(product.price || 0),
  }));

const ShopContextProvider = ({ children }) => {
  const currency = '₹';
  const delivery_fee = 10;
  const configuredBackendUrl = import.meta.env.VITE_BACKEND_URL?.replace(/\/+$/, '');
  const backendUrl =
    configuredBackendUrl || (import.meta.env.DEV ? 'http://localhost:4000' : '');

  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [cartItems, setCartItems] = useState({});
  const [cartLines, setCartLines] = useState([]);
  const [checkoutQuote, setCheckoutQuote] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [token, setToken] = useState('');
  const [customer, setCustomer] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [customerLoading, setCustomerLoading] = useState(false);
  const navigate = useNavigate();

  const headers = (authToken = token) => ({ headers: { token: authToken } });

  const localCartEntries = () =>
    Object.entries(cartItems).flatMap(([productId, sizes]) =>
      Object.entries(sizes)
        .filter(([, quantity]) => Number(quantity) > 0)
        .map(([size, quantity]) => ({ productId, size, quantity: Number(quantity) }))
    );

  const syncLocalCartToCustomer = async (authToken = token) => {
    const entries = localCartEntries();
    if (entries.length === 0) return;

    await Promise.all(
      entries.map((entry) =>
        axios.post(
          `${backendUrl}/api/customer/cart/items`,
          entry,
          headers(authToken)
        )
      )
    );
  };

  const hydrateCart = async (authToken = token) => {
    if (!authToken) return;

    const response = await axios.get(`${backendUrl}/api/customer/cart`, headers(authToken));
    if (response.data.success) {
      const items = response.data.cart.items || [];
      setCartLines(items);
      setCartItems(toCartMap(items));
    }
  };

  const fetchCheckoutQuote = async (authToken = token) => {
    if (!authToken) {
      setCheckoutQuote(null);
      return null;
    }

    const response = await axios.get(`${backendUrl}/api/customer/checkout/quote`, headers(authToken));
    if (response.data.success) {
      setCheckoutQuote(response.data.quote);
      return response.data.quote;
    }
    return null;
  };

  const getCustomerProfile = async (authToken = token) => {
    if (!authToken) return null;

    const response = await axios.get(`${backendUrl}/api/customer/me`, headers(authToken));
    if (response.data.success) {
      setCustomer(response.data.user);
      setAddresses(response.data.user.savedAddresses || []);
      return response.data.user;
    }
    return null;
  };

  const getCustomerAddresses = async (authToken = token) => {
    if (!authToken) return [];

    const response = await axios.get(`${backendUrl}/api/customer/addresses`, headers(authToken));
    if (response.data.success) {
      setAddresses(response.data.addresses || []);
      return response.data.addresses || [];
    }
    return [];
  };

  const saveCustomerAddress = async (address) => {
    const method = address.id ? 'patch' : 'post';
    const url = address.id
      ? `${backendUrl}/api/customer/addresses/${address.id}`
      : `${backendUrl}/api/customer/addresses`;
    const response = await axios[method](url, address, headers());
    if (response.data.success) {
      await getCustomerAddresses();
      toast.success('Address saved.');
      return response.data.address;
    }
    throw new Error(response.data.message || 'Unable to save address');
  };

  const deleteCustomerAddress = async (id) => {
    const response = await axios.delete(`${backendUrl}/api/customer/addresses/${id}`, headers());
    if (response.data.success) {
      await getCustomerAddresses();
      toast.success('Address removed.');
    }
  };

  const getCustomerWishlist = async (authToken = token) => {
    if (!authToken) return [];

    const response = await axios.get(`${backendUrl}/api/customer/wishlist`, headers(authToken));
    if (response.data.success) {
      const items = response.data.wishlist.items || [];
      setWishlist(items);
      return items;
    }
    return [];
  };

  const addToWishlist = async (productId, variantId = null) => {
    if (!token) {
      toast.info('Sign in to save pieces to your wishlist.');
      navigate('/login');
      return;
    }

    const response = await axios.post(
      `${backendUrl}/api/customer/wishlist`,
      { productId, variantId },
      headers()
    );
    if (response.data.success) {
      await getCustomerWishlist();
      toast.success('Saved to wishlist.');
    }
  };

  const removeFromWishlist = async (itemId) => {
    const response = await axios.delete(`${backendUrl}/api/customer/wishlist/${itemId}`, headers());
    if (response.data.success) {
      await getCustomerWishlist();
      toast.success('Removed from wishlist.');
    }
  };

  const fetchCustomerOrders = async (authToken = token) => {
    if (!authToken) {
      setOrders([]);
      return [];
    }

    const response = await axios.get(`${backendUrl}/api/customer/orders`, headers(authToken));
    if (response.data.success) {
      setOrders(response.data.orders || []);
      return response.data.orders || [];
    }
    return [];
  };

  const refreshCustomerData = async (authToken = token) => {
    if (!authToken) return;

    setCustomerLoading(true);
    try {
      await syncLocalCartToCustomer(authToken).catch(() => null);
      await Promise.all([
        hydrateCart(authToken),
        fetchCheckoutQuote(authToken).catch(() => null),
        getCustomerProfile(authToken).catch(() => null),
        getCustomerWishlist(authToken).catch(() => null),
        fetchCustomerOrders(authToken).catch(() => []),
      ]);
    } finally {
      setCustomerLoading(false);
    }
  };

  const addToCart = async (itemId, size) => {
    if (!size) {
      toast.error('Please select a size');
      return;
    }

    if (!token) {
      const cartData = structuredClone(cartItems);
      cartData[itemId] = cartData[itemId] || {};
      cartData[itemId][size] = (cartData[itemId][size] || 0) + 1;
      setCartItems(cartData);
      toast.success('Added to bag. Sign in before checkout.');
      return;
    }

    try {
      const response = await axios.post(
        `${backendUrl}/api/customer/cart/items`,
        { productId: itemId, size, quantity: 1 },
        headers()
      );

      if (response.data.success) {
        const items = response.data.cart.items || [];
        setCartLines(items);
        setCartItems(toCartMap(items));
        await fetchCheckoutQuote();
        toast.success('Added to bag.');
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || 'Unable to add to bag.');
    }
  };

  const getCartCount = () => {
    let totalCount = 0;
    for (const item in cartItems) {
      const productExists = products.find((product) => product._id === item);
      if (productExists) {
        for (const size in cartItems[item]) {
          if (cartItems[item][size] > 0) totalCount += cartItems[item][size];
        }
      }
    }
    return totalCount;
  };

  const updateQuantity = async (itemId, size, quantity) => {
    const nextQuantity = Number(quantity);
    const cartData = structuredClone(cartItems);
    cartData[itemId] = cartData[itemId] || {};

    if (nextQuantity <= 0) {
      delete cartData[itemId][size];
      if (Object.keys(cartData[itemId]).length === 0) delete cartData[itemId];
    } else {
      cartData[itemId][size] = nextQuantity;
    }
    setCartItems(cartData);

    if (!token) return;

    try {
      const line = cartLines.find((item) => item.productId === itemId && item.size === size);
      if (!line && nextQuantity > 0) {
        await axios.post(
          `${backendUrl}/api/customer/cart/items`,
          { productId: itemId, size, quantity: nextQuantity },
          headers()
        );
      } else if (line) {
        await axios.patch(
          `${backendUrl}/api/customer/cart/items`,
          { itemId: line.id, quantity: nextQuantity },
          headers()
        );
      }
      await hydrateCart();
      await fetchCheckoutQuote();
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || 'Unable to update bag.');
      await hydrateCart().catch(() => null);
    }
  };

  const clearCart = async () => {
    setCartItems({});
    setCartLines([]);
    setCheckoutQuote(null);
    if (token) await axios.delete(`${backendUrl}/api/customer/cart`, headers());
  };

  const applyCoupon = async (code) => {
    if (!token) {
      toast.info('Sign in to apply coupons.');
      navigate('/login');
      return;
    }

    const response = await axios.post(`${backendUrl}/api/customer/cart/coupon`, { code }, headers());
    if (response.data.success) {
      const items = response.data.cart.items || [];
      setCartLines(items);
      setCartItems(toCartMap(items));
      await fetchCheckoutQuote();
      toast.success('Coupon applied.');
    }
  };

  const removeCoupon = async () => {
    if (!token) return;
    const response = await axios.delete(`${backendUrl}/api/customer/cart/coupon`, headers());
    if (response.data.success) {
      const items = response.data.cart.items || [];
      setCartLines(items);
      setCartItems(toCartMap(items));
      await fetchCheckoutQuote();
    }
  };

  const getCartAmount = () => {
    if (checkoutQuote?.subtotal !== undefined) return checkoutQuote.subtotal;

    let totalAmount = 0;
    for (const item in cartItems) {
      const productInfo = products.find((product) => product._id === item);
      if (productInfo) {
        for (const size in cartItems[item]) {
          if (cartItems[item][size] > 0) {
            totalAmount += productInfo.price * cartItems[item][size];
          }
        }
      }
    }
    return totalAmount;
  };

  const getProductsData = async () => {
    try {
      const response = await axios.get(`${backendUrl}/api/customer/catalog`);
      if (response.data.success) {
        setProducts(
          response.data.products.length > 0
            ? normalizeProducts(response.data.products)
            : normalizeProducts(sampleProducts)
        );
      } else {
        setProducts(normalizeProducts(sampleProducts));
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      setProducts(normalizeProducts(sampleProducts));
      toast.info('Using sample catalog data while the API is unavailable.');
    }
  };

  const updateCustomerProfile = async (payload) => {
    const response = await axios.patch(`${backendUrl}/api/customer/me`, payload, headers());
    if (response.data.success) {
      setCustomer(response.data.user);
      toast.success('Profile updated.');
    }
  };

  const placeCodOrder = async ({ addressId, address }) => {
    const response = await axios.post(
      `${backendUrl}/api/customer/checkout/cod`,
      { addressId, address },
      {
        ...headers(),
        headers: {
          token,
          'idempotency-key': `web-${Date.now()}`,
        },
      }
    );

    if (response.data.success) {
      setCartItems({});
      setCartLines([]);
      setCheckoutQuote(null);
      await fetchCustomerOrders();
      return response.data.order;
    }
    throw new Error(response.data.message || 'Unable to place order');
  };

  useEffect(() => {
    getProductsData();
  }, []);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    if (!token && savedToken) setToken(savedToken);
    if (token) refreshCustomerData(token);
  }, [token]);

  const value = {
    products,
    currency,
    delivery_fee,
    search,
    setSearch,
    showSearch,
    setShowSearch,
    cartItems,
    setCartItems,
    cartLines,
    checkoutQuote,
    addToCart,
    clearCart,
    getCartCount,
    updateQuantity,
    getCartAmount,
    applyCoupon,
    removeCoupon,
    orders,
    fetchCustomerOrders,
    navigate,
    backendUrl,
    token,
    setToken,
    customer,
    customerLoading,
    addresses,
    getCustomerAddresses,
    saveCustomerAddress,
    deleteCustomerAddress,
    updateCustomerProfile,
    wishlist,
    getCustomerWishlist,
    addToWishlist,
    removeFromWishlist,
    placeCodOrder,
    fetchCheckoutQuote,
    refreshCustomerData,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
};

export default ShopContextProvider;
