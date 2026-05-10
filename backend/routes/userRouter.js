import express from 'express';

import {
  loginUser,
  registerUser,
  adminLogin,
  googleLogin,
  adminGoogleLogin,
} from '../controllers/userController.js';

const userRouter = express.Router();

// /api/user/login
userRouter.post('/login', loginUser);

// /api/user/register
userRouter.post('/register', registerUser);

// /api/user/google
userRouter.post('/google', googleLogin);

// /api/user/admin
userRouter.post('/admin', adminLogin);

// /api/user/admin/google
userRouter.post('/admin/google', adminGoogleLogin);

export default userRouter;
