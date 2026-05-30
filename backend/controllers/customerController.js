import bcrypt from 'bcrypt';
import crypto from 'crypto';
import prisma from '../config/prisma.js';

const currency = 'INR';
const deliveryFeeMinor = 1000;

const moneyToMinor = (value) => Math.round(Number(value || 0) * 100);
const minorToMoney = (value) => Number(value || 0) / 100;

const orderNumber = () =>
  `ORD-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${crypto
    .randomBytes(4)
    .toString('hex')
    .toUpperCase()}`;

const customerProductInclude = {
  category: { include: { parent: true } },
  mediaAssets: { orderBy: { sortOrder: 'asc' } },
  variants: {
    where: { isDeleted: false, status: 'active' },
    include: {
      mediaAssets: { orderBy: { sortOrder: 'asc' } },
      inventoryStock: true,
    },
    orderBy: { createdAt: 'asc' },
  },
};

const orderInclude = {
  items: true,
  pricing: {
    include: {
      taxLines: true,
      discountLines: true,
    },
  },
  payments: true,
  shipments: true,
  returnRequests: {
    include: { items: true },
  },
  timeline: {
    orderBy: { at: 'desc' },
  },
};

const publicUser = (user) => {
  const { passwordHash, ...safeUser } = user;
  return {
    ...safeUser,
    _id: safeUser.id,
  };
};

const formatProduct = (product) => {
  const variants = product.variants || [];
  const media = product.mediaAssets || [];
  const variantMedia = variants.flatMap((variant) => variant.mediaAssets || []);
  const images = [...new Set([...media, ...variantMedia].map((asset) => asset.url))];
  const prices = variants.map((variant) => variant.priceMinor);
  const priceMinor = prices.length > 0 ? Math.min(...prices) : 0;
  const availableStock = variants.reduce(
    (total, variant) =>
      total +
      (variant.inventoryStock || []).reduce(
        (stockTotal, stock) => stockTotal + stock.available - stock.reserved,
        0
      ),
    0
  );

  return {
    id: product.id,
    _id: product.id,
    title: product.title,
    name: product.title,
    slug: product.slug,
    description: product.description,
    brand: product.brand,
    category: product.gender || product.category?.parent?.name || product.category?.name || '',
    subCategory: product.category?.name || product.tags?.[0] || '',
    tags: product.tags,
    bestseller: product.bestseller,
    image: images,
    media: media.map((asset) => ({
      id: asset.id,
      url: asset.url,
      alt: asset.alt,
    })),
    variants: variants.map((variant) => ({
      id: variant.id,
      sku: variant.sku,
      size: variant.size,
      color: variant.color,
      price: minorToMoney(variant.priceMinor),
      mrp: minorToMoney(variant.mrpMinor),
      currency: variant.currency,
      stock: (variant.inventoryStock || []).reduce(
        (total, stock) => total + stock.available - stock.reserved,
        0
      ),
    })),
    sizes: [...new Set(variants.map((variant) => variant.size).filter(Boolean))],
    price: minorToMoney(priceMinor),
    availableStock,
    date: product.createdAt.getTime(),
    createdAt: product.createdAt,
  };
};

const formatCart = (cart) => {
  const items = cart?.items || [];
  const subtotalMinor = items.reduce(
    (total, item) => total + item.priceMinorSnapshot * item.quantity,
    0
  );

  return {
    id: cart?.id || null,
    couponCode: cart?.couponCode || null,
    subtotal: minorToMoney(subtotalMinor),
    subtotalMinor,
    items: items.map((item) => ({
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      sku: item.skuSnapshot,
      title: item.product.title,
      image: item.product.mediaAssets?.[0]?.url,
      size: item.sizeSnapshot || item.variant.size,
      color: item.variant.color,
      quantity: item.quantity,
      price: minorToMoney(item.priceMinorSnapshot),
      currency: item.currency,
    })),
  };
};

const formatOrder = (order) => ({
  id: order.id,
  _id: order.id,
  orderNumber: order.orderNumber,
  status: order.status,
  orderStatus: order.status,
  address: order.shippingAddress,
  shippingAddress: order.shippingAddress,
  billingAddress: order.billingAddress,
  amount: minorToMoney(order.pricing?.totalMinor),
  pricing: order.pricing
    ? {
        subtotal: minorToMoney(order.pricing.subtotalMinor),
        discount: minorToMoney(order.pricing.discountMinor),
        couponDiscount: minorToMoney(order.pricing.couponDiscountMinor),
        deliveryFee: minorToMoney(order.pricing.deliveryFeeMinor),
        tax: minorToMoney(order.pricing.taxMinor),
        total: minorToMoney(order.pricing.totalMinor),
        currency: order.pricing.currency,
      }
    : null,
  items: (order.items || []).map((item) => ({
    id: item.id,
    productId: item.productId,
    variantId: item.variantId,
    name: item.titleSnapshot,
    image: item.imageSnapshot ? [item.imageSnapshot] : [],
    size: item.sizeSnapshot,
    color: item.colorSnapshot,
    sku: item.skuSnapshot,
    price: minorToMoney(item.priceMinor),
    quantity: item.quantity,
  })),
  payments: order.payments || [],
  shipments: order.shipments || [],
  returns: order.returnRequests || [],
  timeline: order.timeline || [],
  date: order.createdAt.getTime(),
  createdAt: order.createdAt,
});

const getOrCreateCart = async (userId) => {
  const existingCart = await prisma.cart.findFirst({
    where: { userId },
    include: {
      items: {
        include: {
          product: { include: { mediaAssets: { orderBy: { sortOrder: 'asc' } } } },
          variant: true,
        },
      },
      coupon: true,
    },
  });

  if (existingCart) return existingCart;

  return prisma.cart.create({
    data: { userId },
    include: {
      items: {
        include: {
          product: { include: { mediaAssets: { orderBy: { sortOrder: 'asc' } } } },
          variant: true,
        },
      },
      coupon: true,
    },
  });
};

const resolveCartItemVariant = async ({ productId, variantId, size }) => {
  const variant = await prisma.productVariant.findFirst({
    where: {
      ...(variantId ? { id: variantId } : { productId, size }),
      status: 'active',
      isDeleted: false,
      product: {
        isDeleted: false,
        status: 'active',
      },
    },
  });

  if (!variant) throw new Error('Selected variant is not available');
  return variant;
};

const calculateCouponDiscount = ({ coupon, subtotalMinor }) => {
  if (!coupon) return 0;
  if (coupon.minOrderValueMinor && subtotalMinor < coupon.minOrderValueMinor) return 0;
  if (coupon.type === 'free_shipping') return deliveryFeeMinor;
  if (coupon.type === 'percentage') {
    const discount = Math.floor(
      subtotalMinor * (coupon.valuePercentBps || 0) / 10000
    );
    return coupon.maxDiscountMinor
      ? Math.min(discount, coupon.maxDiscountMinor)
      : discount;
  }
  return Math.min(coupon.valueMinor || 0, subtotalMinor);
};

const validateCouponRecord = async ({ code, userId, subtotalMinor = 0 }) => {
  const coupon = await prisma.coupon.findUnique({
    where: { code: code.toUpperCase().trim() },
  });

  if (!coupon || coupon.isDeleted || !coupon.active) {
    throw new Error('Coupon is not active');
  }

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) throw new Error('Coupon is not active yet');
  if (coupon.expiresAt && coupon.expiresAt < now) throw new Error('Coupon has expired');
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    throw new Error('Coupon usage limit reached');
  }

  if (coupon.perUserLimit && userId) {
    const userUsageCount = await prisma.couponUsage.count({
      where: { couponId: coupon.id, userId },
    });
    if (userUsageCount >= coupon.perUserLimit) {
      throw new Error('Coupon usage limit reached for this account');
    }
  }

  if (coupon.firstOrderOnly && userId) {
    const previousOrders = await prisma.order.count({ where: { userId } });
    if (previousOrders > 0) throw new Error('Coupon is only for first orders');
  }

  const discountMinor = calculateCouponDiscount({ coupon, subtotalMinor });
  return { coupon, discountMinor };
};

const cartInclude = {
  items: {
    include: {
      product: { include: { mediaAssets: { orderBy: { sortOrder: 'asc' } } } },
      variant: true,
    },
  },
  coupon: true,
};

const cartPricing = async ({ cart, userId }) => {
  const subtotalMinor = cart.items.reduce(
    (total, item) => total + item.priceMinorSnapshot * item.quantity,
    0
  );
  let coupon = cart.coupon;
  let couponDiscountMinor = 0;

  if (cart.couponCode) {
    const validated = await validateCouponRecord({
      code: cart.couponCode,
      userId,
      subtotalMinor,
    });
    coupon = validated.coupon;
    couponDiscountMinor = validated.discountMinor;
  }

  const taxMinor = 0;
  const discountMinor = couponDiscountMinor;
  const totalMinor = Math.max(
    0,
    subtotalMinor + deliveryFeeMinor + taxMinor - discountMinor
  );

  return {
    subtotalMinor,
    discountMinor,
    couponDiscountMinor,
    deliveryFeeMinor,
    taxMinor,
    totalMinor,
    currency,
    coupon,
  };
};

const formatQuote = (quote) => ({
  subtotal: minorToMoney(quote.subtotalMinor),
  discount: minorToMoney(quote.discountMinor),
  couponDiscount: minorToMoney(quote.couponDiscountMinor),
  deliveryFee: minorToMoney(quote.deliveryFeeMinor),
  tax: minorToMoney(quote.taxMinor),
  total: minorToMoney(quote.totalMinor),
  currency: quote.currency,
  coupon: quote.coupon
    ? {
        id: quote.coupon.id,
        code: quote.coupon.code,
        type: quote.coupon.type,
      }
    : null,
});

const normalizeCheckoutAddress = async ({ userId, addressId, address }) => {
  if (addressId) {
    const savedAddress = await prisma.savedAddress.findFirst({
      where: { id: addressId, userId },
    });
    if (!savedAddress) throw new Error('Saved address not found');
    return {
      fullName: savedAddress.fullName,
      phone: savedAddress.phone,
      line1: savedAddress.line1,
      line2: savedAddress.line2,
      city: savedAddress.city,
      state: savedAddress.state,
      country: savedAddress.country,
      postalCode: savedAddress.postalCode,
      savedAddressId: savedAddress.id,
    };
  }

  if (!address || typeof address !== 'object') {
    throw new Error('Shipping address is required');
  }

  const required = ['fullName', 'phone', 'line1', 'city', 'state', 'country', 'postalCode'];
  const missing = required.filter((field) => !address[field]);
  if (missing.length > 0) {
    throw new Error(`Missing address fields: ${missing.join(', ')}`);
  }

  return {
    fullName: address.fullName,
    phone: address.phone,
    line1: address.line1,
    line2: address.line2 || null,
    city: address.city,
    state: address.state,
    country: address.country,
    postalCode: address.postalCode,
  };
};

export const getCustomerProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.body.userId },
      include: {
        savedAddresses: {
          orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
        },
      },
    });

    if (!user || user.isDeleted) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, user: publicUser(user) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCustomerProfile = async (req, res) => {
  try {
    const { name, phone, currentPassword, newPassword } = req.body;
    const data = {};

    if (name !== undefined) data.name = name;
    if (phone !== undefined) data.phone = phone;

    if (newPassword) {
      const user = await prisma.user.findUnique({ where: { id: req.body.userId } });
      const valid = await bcrypt.compare(currentPassword || '', user.passwordHash);
      if (!valid) {
        return res
          .status(400)
          .json({ success: false, message: 'Current password is incorrect' });
      }
      data.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    const user = await prisma.user.update({
      where: { id: req.body.userId },
      data,
    });

    res.json({ success: true, message: 'Profile updated', user: publicUser(user) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCustomerAddresses = async (req, res) => {
  try {
    const addresses = await prisma.savedAddress.findMany({
      where: { userId: req.body.userId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });

    res.json({ success: true, addresses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const upsertCustomerAddress = async (req, res) => {
  try {
    const payload = req.body;
    const required = ['fullName', 'phone', 'line1', 'city', 'state', 'country', 'postalCode'];
    const missing = required.filter((field) => !payload[field]);
    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing address fields: ${missing.join(', ')}`,
      });
    }

    if (payload.isDefault) {
      await prisma.savedAddress.updateMany({
        where: { userId: req.body.userId },
        data: { isDefault: false },
      });
    }

    const data = {
      userId: req.body.userId,
      fullName: payload.fullName,
      phone: payload.phone,
      line1: payload.line1,
      line2: payload.line2 || null,
      city: payload.city,
      state: payload.state,
      country: payload.country,
      postalCode: payload.postalCode,
      isDefault: Boolean(payload.isDefault),
    };

    if (payload.id) {
      const existingAddress = await prisma.savedAddress.findFirst({
        where: { id: payload.id, userId: req.body.userId },
      });
      if (!existingAddress) {
        return res.status(404).json({ success: false, message: 'Address not found' });
      }
    }

    const address = payload.id
      ? await prisma.savedAddress.update({
          where: { id: payload.id },
          data,
        })
      : await prisma.savedAddress.create({ data });

    res.json({ success: true, message: 'Address saved', address });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCustomerAddress = async (req, res) => {
  try {
    const existingAddress = await prisma.savedAddress.findFirst({
      where: { id: req.params.id, userId: req.body.userId },
    });
    if (!existingAddress) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    await prisma.savedAddress.delete({ where: { id: existingAddress.id } });
    res.json({ success: true, message: 'Address removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCustomerCatalog = async (req, res) => {
  try {
    const { q, category, subCategory, bestseller } = req.query;
    const products = await prisma.product.findMany({
      where: {
        isDeleted: false,
        status: 'active',
        ...(category ? { gender: category } : {}),
        ...(subCategory ? { category: { name: subCategory } } : {}),
        ...(bestseller ? { bestseller: bestseller === 'true' } : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q, mode: 'insensitive' } },
                { description: { contains: q, mode: 'insensitive' } },
                { brand: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: customerProductInclude,
      orderBy: [{ bestseller: 'desc' }, { createdAt: 'desc' }],
    });

    res.json({ success: true, products: products.map(formatProduct) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCustomerProduct = async (req, res) => {
  try {
    const product = await prisma.product.findFirst({
      where: {
        OR: [{ id: req.params.idOrSlug }, { slug: req.params.idOrSlug }],
        isDeleted: false,
        status: 'active',
      },
      include: {
        ...customerProductInclude,
        reviews: {
          where: { approved: true, isDeleted: false },
          include: { user: { select: { name: true } }, mediaAssets: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({
      success: true,
      product: {
        ...formatProduct(product),
        reviews: product.reviews,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCustomerCart = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.body.userId);
    res.json({ success: true, cart: formatCart(cart) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const addCustomerCartItem = async (req, res) => {
  try {
    const { productId, variantId, size, quantity = 1 } = req.body;
    const cart = await getOrCreateCart(req.body.userId);
    const variant = await resolveCartItemVariant({ productId, variantId, size });

    const item = await prisma.cartItem.findFirst({
      where: { cartId: cart.id, variantId: variant.id },
    });

    if (item) {
      await prisma.cartItem.update({
        where: { id: item.id },
        data: { quantity: { increment: Number(quantity) } },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: variant.productId,
          variantId: variant.id,
          skuSnapshot: variant.sku,
          sizeSnapshot: size || variant.size,
          quantity: Number(quantity),
          priceMinorSnapshot: variant.priceMinor,
          currency: variant.currency,
        },
      });
    }

    const updatedCart = await getOrCreateCart(req.body.userId);
    res.json({ success: true, message: 'Cart updated', cart: formatCart(updatedCart) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCustomerCartItem = async (req, res) => {
  try {
    const { itemId, quantity } = req.body;
    const cart = await getOrCreateCart(req.body.userId);
    const item = await prisma.cartItem.findFirst({
      where: { id: itemId, cartId: cart.id },
    });

    if (!item) return res.status(404).json({ success: false, message: 'Cart item not found' });

    if (Number(quantity) <= 0) {
      await prisma.cartItem.delete({ where: { id: item.id } });
    } else {
      await prisma.cartItem.update({
        where: { id: item.id },
        data: { quantity: Number(quantity) },
      });
    }

    const updatedCart = await getOrCreateCart(req.body.userId);
    res.json({ success: true, message: 'Cart updated', cart: formatCart(updatedCart) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const clearCustomerCart = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.body.userId);
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    res.json({ success: true, message: 'Cart cleared', cart: formatCart({ ...cart, items: [] }) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const applyCustomerCoupon = async (req, res) => {
  try {
    const { code } = req.body;
    const cart = await getOrCreateCart(req.body.userId);
    const subtotalMinor = cart.items.reduce(
      (total, item) => total + item.priceMinorSnapshot * item.quantity,
      0
    );
    const { coupon, discountMinor } = await validateCouponRecord({
      code,
      userId: req.body.userId,
      subtotalMinor,
    });

    const updatedCart = await prisma.cart.update({
      where: { id: cart.id },
      data: {
        couponId: coupon.id,
        couponCode: coupon.code,
      },
      include: {
        items: {
          include: {
            product: { include: { mediaAssets: { orderBy: { sortOrder: 'asc' } } } },
            variant: true,
          },
        },
        coupon: true,
      },
    });

    res.json({
      success: true,
      message: 'Coupon applied',
      coupon: {
        code: coupon.code,
        type: coupon.type,
        discount: minorToMoney(discountMinor),
      },
      cart: formatCart(updatedCart),
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const removeCustomerCoupon = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.body.userId);
    const updatedCart = await prisma.cart.update({
      where: { id: cart.id },
      data: { couponId: null, couponCode: null },
      include: {
        items: {
          include: {
            product: { include: { mediaAssets: { orderBy: { sortOrder: 'asc' } } } },
            variant: true,
          },
        },
        coupon: true,
      },
    });
    res.json({ success: true, message: 'Coupon removed', cart: formatCart(updatedCart) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCustomerCheckoutQuote = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.body.userId);
    const quote = await cartPricing({ cart, userId: req.body.userId });

    res.json({
      success: true,
      quote: formatQuote(quote),
      cart: formatCart(cart),
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const placeCustomerCodOrder = async (req, res) => {
  try {
    const userId = req.body.userId;
    const cart = await prisma.cart.findFirst({
      where: { userId },
      include: cartInclude,
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    const shippingAddress = await normalizeCheckoutAddress({
      userId,
      addressId: req.body.addressId,
      address: req.body.address,
    });
    const billingAddress = req.body.billingAddress || shippingAddress;
    const pricing = await cartPricing({ cart, userId });
    const idempotencyKey =
      req.headers['idempotency-key'] ||
      req.body.idempotencyKey ||
      `cod-${userId}-${cart.id}-${cart.updatedAt.getTime()}`;

    const existingOrder = await prisma.order.findUnique({
      where: { idempotencyKey },
      include: orderInclude,
    });
    if (existingOrder) {
      return res.json({
        success: true,
        message: 'Order already placed',
        order: formatOrder(existingOrder),
      });
    }

    const createdOrder = await prisma.$transaction(
      async (tx) => {
        const order = await tx.order.create({
          data: {
            orderNumber: orderNumber(),
            idempotencyKey,
            userId,
            couponId: pricing.coupon?.id || null,
            couponCodeSnapshot: pricing.coupon?.code || null,
            shippingAddress,
            billingAddress,
            paymentSnapshot: {
              method: 'cod',
              provider: 'cash_on_delivery',
              status: 'pending',
            },
            status: 'placed',
            items: {
              create: cart.items.map((item) => ({
                productId: item.productId,
                variantId: item.variantId,
                skuSnapshot: item.skuSnapshot,
                titleSnapshot: item.product.title,
                imageSnapshot: item.product.mediaAssets?.[0]?.url || null,
                sizeSnapshot: item.sizeSnapshot,
                colorSnapshot: item.variant.color,
                priceMinor: item.priceMinorSnapshot,
                currency: item.currency,
                quantity: item.quantity,
              })),
            },
            pricing: {
              create: {
                subtotalMinor: pricing.subtotalMinor,
                discountMinor: pricing.discountMinor,
                couponDiscountMinor: pricing.couponDiscountMinor,
                deliveryFeeMinor: pricing.deliveryFeeMinor,
                taxMinor: pricing.taxMinor,
                totalMinor: pricing.totalMinor,
                currency: pricing.currency,
                ...(pricing.couponDiscountMinor > 0 && pricing.coupon
                  ? {
                      discountLines: {
                        create: {
                          sourceType: 'coupon',
                          sourceId: pricing.coupon.id,
                          codeSnapshot: pricing.coupon.code,
                          amountMinor: pricing.couponDiscountMinor,
                        },
                      },
                    }
                  : {}),
              },
            },
            payments: {
              create: {
                provider: 'cash_on_delivery',
                providerPaymentId: `COD-${idempotencyKey}`,
                amountMinor: pricing.totalMinor,
                currency: pricing.currency,
                status: 'pending',
              },
            },
            timeline: {
              create: {
                status: 'placed',
                note: 'Order placed by customer',
                actorId: userId,
              },
            },
          },
        });

        if (pricing.coupon) {
          await tx.couponUsage.create({
            data: {
              couponId: pricing.coupon.id,
              orderId: order.id,
              userId,
              couponCodeSnapshot: pricing.coupon.code,
              discountMinor: pricing.couponDiscountMinor,
              currency: pricing.currency,
            },
          });
          await tx.coupon.update({
            where: { id: pricing.coupon.id },
            data: { usedCount: { increment: 1 } },
          });
        }

        await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
        await tx.cart.update({
          where: { id: cart.id },
          data: { couponId: null, couponCode: null },
        });

        return tx.order.findUnique({
          where: { id: order.id },
          include: orderInclude,
        });
      },
      { timeout: 15000 }
    );

    res.status(201).json({
      success: true,
      message: 'Order placed',
      order: formatOrder(createdOrder),
    });
  } catch (error) {
    const statusCode = error.code === 'P2002' ? 409 : 400;
    res.status(statusCode).json({ success: false, message: error.message });
  }
};

export const getCustomerWishlist = async (req, res) => {
  try {
    const wishlist = await prisma.wishlist.upsert({
      where: { userId: req.body.userId },
      update: {},
      create: { userId: req.body.userId },
      include: {
        items: {
          include: {
            product: { include: customerProductInclude },
            variant: true,
          },
          orderBy: { addedAt: 'desc' },
        },
      },
    });

    res.json({
      success: true,
      wishlist: {
        id: wishlist.id,
        items: wishlist.items.map((item) => ({
          id: item.id,
          productId: item.productId,
          variantId: item.variantId,
          addedAt: item.addedAt,
          product: formatProduct(item.product),
          variant: item.variant,
        })),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const addCustomerWishlistItem = async (req, res) => {
  try {
    const { productId, variantId } = req.body;
    const wishlist = await prisma.wishlist.upsert({
      where: { userId: req.body.userId },
      update: {},
      create: { userId: req.body.userId },
    });

    const existing = await prisma.wishlistItem.findFirst({
      where: { wishlistId: wishlist.id, productId, variantId: variantId || null },
    });

    if (!existing) {
      await prisma.wishlistItem.create({
        data: {
          wishlistId: wishlist.id,
          productId,
          variantId: variantId || null,
        },
      });
    }

    res.json({ success: true, message: 'Added to wishlist' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCustomerWishlistItem = async (req, res) => {
  try {
    const wishlist = await prisma.wishlist.findUnique({
      where: { userId: req.body.userId },
    });
    if (!wishlist) return res.json({ success: true, message: 'Removed from wishlist' });

    await prisma.wishlistItem.deleteMany({
      where: {
        wishlistId: wishlist.id,
        OR: [
          { id: req.params.itemId },
          { productId: req.params.itemId },
        ],
      },
    });

    res.json({ success: true, message: 'Removed from wishlist' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCustomerOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.body.userId },
      include: orderInclude,
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, orders: orders.map(formatOrder) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCustomerOrder = async (req, res) => {
  try {
    const order = await prisma.order.findFirst({
      where: { id: req.params.id, userId: req.body.userId },
      include: orderInclude,
    });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, order: formatOrder(order) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const cancelCustomerOrder = async (req, res) => {
  try {
    const order = await prisma.order.findFirst({
      where: { id: req.params.id, userId: req.body.userId },
    });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (['shipped', 'delivered', 'returned', 'refunded'].includes(order.status)) {
      return res.status(400).json({ success: false, message: 'Order can no longer be cancelled' });
    }

    const updatedOrder = await prisma.order.update({
      where: { id: order.id },
      data: {
        status: 'cancelled',
        timeline: {
          create: {
            status: 'cancelled',
            note: req.body.reason || 'Cancelled by customer',
            actorId: req.body.userId,
          },
        },
      },
      include: orderInclude,
    });
    res.json({ success: true, message: 'Order cancelled', order: formatOrder(updatedOrder) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createCustomerReturn = async (req, res) => {
  try {
    const order = await prisma.order.findFirst({
      where: { id: req.body.orderId, userId: req.body.userId },
      include: { items: true },
    });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (!['delivered', 'partially_returned'].includes(order.status)) {
      return res.status(400).json({ success: false, message: 'Only delivered orders can be returned' });
    }

    const requestedItems = Array.isArray(req.body.items) && req.body.items.length > 0
      ? req.body.items
      : order.items.map((item) => ({ orderItemId: item.id, quantity: item.quantity }));

    const returnItems = requestedItems.map((requested) => {
      const orderItem = order.items.find((item) => item.id === requested.orderItemId);
      if (!orderItem) throw new Error('Return item does not belong to this order');
      return {
        productId: orderItem.productId,
        variantId: orderItem.variantId,
        skuSnapshot: orderItem.skuSnapshot,
        quantity: Number(requested.quantity || 1),
        reason: requested.reason || req.body.reason || null,
      };
    });

    const returnRequest = await prisma.returnRequest.create({
      data: {
        orderId: order.id,
        userId: req.body.userId,
        reason: req.body.reason || null,
        currency,
        items: { create: returnItems },
      },
      include: { items: true },
    });

    res.status(201).json({
      success: true,
      message: 'Return request created',
      returnRequest,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createCustomerReview = async (req, res) => {
  try {
    const { productId, orderId, rating, comment } = req.body;
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: req.body.userId,
        status: { in: ['delivered', 'returned', 'partially_returned'] },
        items: { some: { productId } },
      },
    });
    if (!order) {
      return res.status(400).json({
        success: false,
        message: 'Reviews are allowed only for delivered purchased products',
      });
    }

    const review = await prisma.review.upsert({
      where: {
        userId_productId_orderId: {
          userId: req.body.userId,
          productId,
          orderId,
        },
      },
      update: {
        rating: Number(rating),
        comment: comment || null,
        approved: false,
        isDeleted: false,
        deletedAt: null,
      },
      create: {
        userId: req.body.userId,
        productId,
        orderId,
        rating: Number(rating),
        comment: comment || null,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted for moderation',
      review,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCustomerReviews = async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { userId: req.body.userId, isDeleted: false },
      include: { product: { select: { id: true, title: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
