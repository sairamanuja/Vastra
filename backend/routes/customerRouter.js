import express from 'express';
import {
  addCustomerCartItem,
  addCustomerWishlistItem,
  applyCustomerCoupon,
  cancelCustomerOrder,
  clearCustomerCart,
  createCustomerReturn,
  createCustomerReview,
  deleteCustomerAddress,
  deleteCustomerWishlistItem,
  getCustomerCheckoutQuote,
  getCustomerAddresses,
  getCustomerCart,
  getCustomerCatalog,
  getCustomerOrder,
  getCustomerOrders,
  getCustomerProduct,
  getCustomerProfile,
  getCustomerReviews,
  getCustomerWishlist,
  placeCustomerCodOrder,
  removeCustomerCoupon,
  updateCustomerCartItem,
  updateCustomerProfile,
  upsertCustomerAddress,
} from '../controllers/customerController.js';
import { userAuth } from '../middlewares/userAuth.js';

const customerRouter = express.Router();

customerRouter.get('/catalog', getCustomerCatalog);
customerRouter.get('/catalog/:idOrSlug', getCustomerProduct);

customerRouter.use(userAuth);

customerRouter.get('/me', getCustomerProfile);
customerRouter.patch('/me', updateCustomerProfile);

customerRouter.get('/addresses', getCustomerAddresses);
customerRouter.post('/addresses', upsertCustomerAddress);
customerRouter.patch('/addresses/:id', upsertCustomerAddress);
customerRouter.delete('/addresses/:id', deleteCustomerAddress);

customerRouter.get('/cart', getCustomerCart);
customerRouter.post('/cart/items', addCustomerCartItem);
customerRouter.patch('/cart/items', updateCustomerCartItem);
customerRouter.delete('/cart', clearCustomerCart);
customerRouter.post('/cart/coupon', applyCustomerCoupon);
customerRouter.delete('/cart/coupon', removeCustomerCoupon);

customerRouter.get('/checkout/quote', getCustomerCheckoutQuote);
customerRouter.post('/checkout/cod', placeCustomerCodOrder);

customerRouter.get('/wishlist', getCustomerWishlist);
customerRouter.post('/wishlist', addCustomerWishlistItem);
customerRouter.delete('/wishlist/:itemId', deleteCustomerWishlistItem);

customerRouter.get('/orders', getCustomerOrders);
customerRouter.get('/orders/:id', getCustomerOrder);
customerRouter.post('/orders/:id/cancel', cancelCustomerOrder);

customerRouter.post('/returns', createCustomerReturn);

customerRouter.get('/reviews', getCustomerReviews);
customerRouter.post('/reviews', createCustomerReview);

export default customerRouter;
