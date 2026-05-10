import express from 'express';
import {
  getAllOrders,
  getUserOrders,
  placeOrderCOD,
  placeOrderRazorpay,
  updateOrderStatus,
  verifyRazorpayPayment,
} from '../controllers/orderController.js';

import adminAuth from '../middlewares/adminAuth.js';
import { userAuth } from '../middlewares/userAuth.js';

const orderRouter = express.Router();

// Admin features
orderRouter.use('/list', adminAuth, getAllOrders);
orderRouter.use('/status', adminAuth, updateOrderStatus);

// Place order / Payment features
orderRouter.use('/place', userAuth, placeOrderCOD);
orderRouter.use('/razorpay', userAuth, placeOrderRazorpay);

// User features
orderRouter.use('/userorders', userAuth, getUserOrders);

// verify payment
orderRouter.use('/verifyRazorpay', userAuth, verifyRazorpayPayment);

export default orderRouter;
