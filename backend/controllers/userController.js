import prisma from '../config/prisma.js';
import validator from 'validator';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { verifyFirebaseIdToken } from '../config/firebaseAdmin.js';

const createToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET);
};

const createAdminToken = () => {
  return jwt.sign(process.env.ADMIN_EMAIL + process.env.ADMIN_PASSWORD, process.env.JWT_SECRET);
};

const formatUser = ({ passwordHash, id, ...user }) => ({
  ...user,
  id,
  _id: id,
});

// Route for user login
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    // Check if the user exists
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: 'User does not exist' });
    }

    // Check if the password is correct
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      return res
        .status(400)
        .json({ success: false, message: 'Invalid email or password' });
    }

    let token = createToken(user.id);

    res.status(200).json({
      success: true,
      message: 'User signed in successfully',
      data: {
        token,
        user: formatUser(user),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Route for user registration/sign-up
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Check if the user already exists
    const normalizedEmail = email.toLowerCase().trim();

    const userExists = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (userExists) {
      return res
        .status(400)
        .json({ success: false, message: 'User already exists' });
    }

    // validating email format & strong password
    if (!validator.isEmail(normalizedEmail)) {
      return res
        .status(400)
        .json({ success: false, message: 'Please enter a valid email' });
    }

    if (!name || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your full name',
      });
    }

    if (phone && !validator.isMobilePhone(String(phone), 'any')) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid phone number',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password should be at least 6 characters',
      });
    }

    // Hashing the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const savedUser = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        phone: phone ? String(phone).trim() : null,
        passwordHash: hashedPassword,
      },
    });

    let token = createToken(savedUser.id);

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        user: formatUser(savedUser),
        token,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Route for Google sign in via Firebase
export const googleLogin = async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({
        success: false,
        message: 'Google sign-in token is required',
      });
    }

    const decodedToken = await verifyFirebaseIdToken(idToken);
    const normalizedEmail = decodedToken.email?.toLowerCase().trim();

    if (!normalizedEmail || !validator.isEmail(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Google account does not include a valid email',
      });
    }

    const displayName =
      decodedToken.name ||
      decodedToken.email?.split('@')?.[0] ||
      'Vastra Customer';

    const passwordHash = await bcrypt.hash(
      `firebase:${decodedToken.uid}:${crypto.randomUUID()}`,
      10
    );

    const user = await prisma.user.upsert({
      where: { email: normalizedEmail },
      update: {
        name: displayName,
        phone: decodedToken.phone_number || undefined,
        emailVerified: Boolean(decodedToken.email_verified),
      },
      create: {
        name: displayName,
        email: normalizedEmail,
        phone: decodedToken.phone_number || null,
        passwordHash,
        emailVerified: Boolean(decodedToken.email_verified),
      },
    });

    const token = createToken(user.id);

    res.status(200).json({
      success: true,
      message: 'Signed in with Google',
      data: {
        token,
        user: formatUser(user),
      },
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};

// Route for admin login
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    //
    if (
      email === process.env.ADMIN_EMAIL &&
      password === process.env.ADMIN_PASSWORD
    ) {
      let token = createAdminToken();
      return res.status(200).json({
        success: true,
        message: 'Admin signed in successfully',
        data: {
          token,
        },
      });
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid email or password',
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Route for admin Google sign in via Firebase
export const adminGoogleLogin = async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({
        success: false,
        message: 'Google sign-in token is required',
      });
    }

    const decodedToken = await verifyFirebaseIdToken(idToken);
    const normalizedEmail = decodedToken.email?.toLowerCase().trim();

    if (!normalizedEmail || !validator.isEmail(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Google account does not include a valid email',
      });
    }

    const token = createAdminToken();

    res.status(200).json({
      success: true,
      message: 'Admin signed in with Google',
      data: {
        token,
      },
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};
