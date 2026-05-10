import express from 'express';
import {
  archiveAdminProduct,
  createAdminRefund,
  createAdminReturn,
  createAdminProduct,
  deleteAdminCoupon,
  deleteAdminVariant,
  getAdminCoupons,
  getAdminInventory,
  getAdminLocations,
  getAdminOrder,
  getAdminOrders,
  getAdminProduct,
  getAdminProducts,
  getAdminReturns,
  getAdminReviews,
  getAdminShippingMethods,
  getDashboard,
  updateAdminOrderStatus,
  updateAdminProduct,
  updateAdminReturn,
  updateAdminReview,
  upsertAdminCoupon,
  upsertAdminInventory,
  upsertAdminLocation,
  upsertAdminShipment,
  upsertAdminShippingMethod,
  upsertAdminVariant,
} from '../controllers/adminController.js';
import adminAuth from '../middlewares/adminAuth.js';
import upload from '../middlewares/multer.js';

const adminRouter = express.Router();

adminRouter.use(adminAuth);

adminRouter.get('/dashboard', getDashboard);

adminRouter.get('/products', getAdminProducts);
adminRouter.post('/products', upload.array('images', 8), createAdminProduct);
adminRouter.get('/products/:id', getAdminProduct);
adminRouter.patch('/products/:id', updateAdminProduct);
adminRouter.delete('/products/:id', archiveAdminProduct);
adminRouter.post('/products/:id/variants', upsertAdminVariant);
adminRouter.delete('/variants/:variantId', deleteAdminVariant);

adminRouter.get('/orders', getAdminOrders);
adminRouter.get('/orders/:id', getAdminOrder);
adminRouter.patch('/orders/:id/status', updateAdminOrderStatus);
adminRouter.post('/orders/:id/shipments', upsertAdminShipment);
adminRouter.get('/shipping-methods', getAdminShippingMethods);
adminRouter.post('/shipping-methods', upsertAdminShippingMethod);

adminRouter.get('/inventory', getAdminInventory);
adminRouter.post('/inventory', upsertAdminInventory);
adminRouter.get('/locations', getAdminLocations);
adminRouter.post('/locations', upsertAdminLocation);

adminRouter.get('/coupons', getAdminCoupons);
adminRouter.post('/coupons', upsertAdminCoupon);
adminRouter.delete('/coupons/:id', deleteAdminCoupon);

adminRouter.get('/returns', getAdminReturns);
adminRouter.post('/returns', createAdminReturn);
adminRouter.patch('/returns/:id', updateAdminReturn);
adminRouter.post('/refunds', createAdminRefund);

adminRouter.get('/reviews', getAdminReviews);
adminRouter.patch('/reviews/:id', updateAdminReview);

export default adminRouter;
