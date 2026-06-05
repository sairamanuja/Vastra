import crypto from 'crypto';
import Razorpay from 'razorpay';
import prisma from '../config/prisma.js';

const currencyCode = 'INR';
const deliveryCharges = 10;
const deliveryChargesMinor = deliveryCharges * 100;

const moneyToMinor = (value) => Math.round(Number(value || 0) * 100);
const minorToMoney = (value) => Number(value || 0) / 100;

const getRazorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay credentials are not configured');
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

const isValidRazorpaySignature = ({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) => {
  if (!process.env.RAZORPAY_KEY_SECRET) return false;

  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  const received = Buffer.from(String(razorpaySignature || ''), 'hex');
  const expected = Buffer.from(expectedSignature, 'hex');

  return received.length === expected.length && crypto.timingSafeEqual(received, expected);
};

const orderInclude = {
  items: true,
  pricing: true,
  payments: true,
};

const statusDisplay = {
  draft: 'Order Placed',
  placed: 'Order Placed',
  payment_pending: 'Order Placed',
  paid: 'Order Placed',
  confirmed: 'Order Placed',
  packed: 'Packing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
  partially_returned: 'Partially Returned',
  refunded: 'Refunded',
  partially_refunded: 'Partially Refunded',
};

const statusValue = {
  'Order Placed': 'placed',
  Packing: 'packed',
  Shipped: 'shipped',
  'Out for Delivery': 'shipped',
  Delivered: 'delivered',
  Cancelled: 'cancelled',
  Returned: 'returned',
};

const createOrderNumber = () =>
  `FY${Date.now().toString(36).toUpperCase()}${crypto
    .randomBytes(3)
    .toString('hex')
    .toUpperCase()}`;

const createIdempotencyKey = (req, provider) =>
  req.headers['idempotency-key'] ||
  req.headers['x-idempotency-key'] ||
  `${provider}:${req.body.userId}:${crypto.randomUUID()}`;

const formatOrderItem = (item) => ({
  _id: item.productId,
  id: item.productId,
  productId: item.productId,
  variantId: item.variantId,
  sku: item.skuSnapshot,
  name: item.titleSnapshot,
  image: item.imageSnapshot ? [item.imageSnapshot] : [],
  size: item.sizeSnapshot,
  color: item.colorSnapshot,
  price: minorToMoney(item.priceMinor),
  quantity: item.quantity,
});

const formatOrder = (order) => {
  const primaryPayment = order.payments?.[0];
  const paymentSnapshot = order.paymentSnapshot || {};
  const paymentStatus = primaryPayment?.status || paymentSnapshot.status;
  const pricing = order.pricing || {};

  return {
    ...order,
    _id: order.id,
    items: (order.items || []).map(formatOrderItem),
    amount: minorToMoney(pricing.totalMinor),
    address: order.shippingAddress,
    paymentMethod:
      paymentSnapshot.provider || primaryPayment?.provider || 'COD',
    payment: ['paid', 'refunded', 'partially_refunded'].includes(paymentStatus),
    date: order.createdAt.getTime(),
    orderStatus: statusDisplay[order.status] || 'Order Placed',
  };
};

const clearUserCart = async (tx, userId) => {
  const carts = await tx.cart.findMany({
    where: { userId },
    select: { id: true },
  });

  if (carts.length === 0) return;

  await tx.cartItem.deleteMany({
    where: {
      cartId: {
        in: carts.map((cart) => cart.id),
      },
    },
  });
};

const resolveOrderItems = async (tx, items) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('No order items provided');
  }

  const orderItems = [];

  for (const item of items) {
    const productId = item.productId || item._id || item.id;
    const size = item.size || item.sizeSnapshot;

    if (!productId) {
      throw new Error('Order item is missing product id');
    }

    const product = await tx.product.findFirst({
      where: {
        id: productId,
        isDeleted: false,
        status: 'active',
      },
      include: {
        mediaAssets: {
          orderBy: { sortOrder: 'asc' },
        },
        variants: {
          where: {
            isDeleted: false,
            status: 'active',
            ...(size ? { size } : {}),
          },
          include: {
            mediaAssets: {
              orderBy: { sortOrder: 'asc' },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!product || product.variants.length === 0) {
      throw new Error(`${item.name || 'Selected product'} is not available`);
    }

    const variant = product.variants[0];
    const image =
      item.image?.[0] ||
      variant.mediaAssets?.[0]?.url ||
      product.mediaAssets?.[0]?.url ||
      null;

    orderItems.push({
      productId: product.id,
      variantId: variant.id,
      skuSnapshot: variant.sku,
      titleSnapshot: item.name || product.title,
      imageSnapshot: image,
      sizeSnapshot: size || variant.size,
      colorSnapshot: item.color || variant.color,
      // The catalog is the authority for payment amounts. Never trust a client price.
      priceMinor: variant.priceMinor,
      currency: variant.currency || currencyCode,
      quantity: Number(item.quantity || 1),
    });
  }

  return orderItems;
};

const createOrder = async ({
  req,
  provider,
  status,
  userId,
  items,
  address,
}) => {
  const idempotencyKey = createIdempotencyKey(req, provider);

  const existingOrder = await prisma.order.findUnique({
    where: { idempotencyKey },
    include: orderInclude,
  });

  if (existingOrder) return existingOrder;

  return prisma.$transaction(
    async (tx) => {
      const orderItems = await resolveOrderItems(tx, items);
      const subtotalMinor = orderItems.reduce(
        (total, item) => total + item.priceMinor * item.quantity,
        0
      );
      const totalMinor = subtotalMinor + deliveryChargesMinor;
      const deliveryFeeMinor = deliveryChargesMinor;

      return tx.order.create({
        data: {
          orderNumber: createOrderNumber(),
          idempotencyKey,
          userId,
          shippingAddress: address,
          billingAddress: address,
          status,
          paymentSnapshot: {
            provider,
            status: 'pending',
            currency: currencyCode,
            amountMinor: totalMinor,
          },
          pricing: {
            create: {
              subtotalMinor,
              deliveryFeeMinor,
              totalMinor,
              currency: currencyCode,
            },
          },
          items: {
            create: orderItems,
          },
          timeline: {
            create: {
              status,
              note: `${provider} order created`,
              actorId: userId,
            },
          },
        },
        include: orderInclude,
      });
    },
    { timeout: 15000 }
  );
};

export const placeOrderCOD = async (req, res) => {
  try {
    const { userId, items, amount, address } = req.body;

    await prisma.$transaction(
      async (tx) => {
        const orderItems = await resolveOrderItems(tx, items);
        const subtotalMinor = orderItems.reduce(
          (total, item) => total + item.priceMinor * item.quantity,
          0
        );
        const requestedTotalMinor = moneyToMinor(amount);
        const totalMinor =
          requestedTotalMinor > 0
            ? requestedTotalMinor
            : subtotalMinor + deliveryChargesMinor;
        const deliveryFeeMinor = Math.max(totalMinor - subtotalMinor, 0);
        const idempotencyKey = createIdempotencyKey(req, 'COD');

        const existingOrder = await tx.order.findUnique({
          where: { idempotencyKey },
        });

        if (existingOrder) {
          await clearUserCart(tx, userId);
          return existingOrder;
        }

        const order = await tx.order.create({
          data: {
            orderNumber: createOrderNumber(),
            idempotencyKey,
            userId,
            shippingAddress: address,
            billingAddress: address,
            status: 'placed',
            paymentSnapshot: {
              provider: 'COD',
              status: 'pending',
              currency: currencyCode,
              amountMinor: totalMinor,
            },
            pricing: {
              create: {
                subtotalMinor,
                deliveryFeeMinor,
                totalMinor,
                currency: currencyCode,
              },
            },
            items: {
              create: orderItems,
            },
            payments: {
              create: {
                provider: 'COD',
                providerPaymentId: `COD-${createOrderNumber()}`,
                amountMinor: totalMinor,
                currency: currencyCode,
                status: 'pending',
              },
            },
            timeline: {
              create: {
                status: 'placed',
                note: 'COD order placed',
                actorId: userId,
              },
            },
          },
        });

        await clearUserCart(tx, userId);
        return order;
      },
      { timeout: 15000 }
    );

    res.status(200).json({
      success: true,
      message: 'Order placed successfully',
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const placeOrderRazorpay = async (req, res) => {
  try {
    const { userId, items, address } = req.body;

    const newOrder = await createOrder({
      req,
      provider: 'Razorpay',
      status: 'payment_pending',
      userId,
      items,
      address,
    });

    const razorpayOrder = await getRazorpay().orders.create({
      amount: newOrder.pricing.totalMinor,
      currency: currencyCode,
      receipt: newOrder.orderNumber,
      notes: {
        appOrderId: newOrder.id,
        orderNumber: newOrder.orderNumber,
        userId,
      },
    });

    await prisma.payment.upsert({
      where: { providerPaymentId: razorpayOrder.id },
      update: {
        amountMinor: newOrder.pricing.totalMinor,
        currency: currencyCode,
        status: 'pending',
        rawWebhookEvent: razorpayOrder,
      },
      create: {
        orderId: newOrder.id,
        provider: 'Razorpay',
        providerPaymentId: razorpayOrder.id,
        amountMinor: newOrder.pricing.totalMinor,
        currency: currencyCode,
        status: 'pending',
        rawWebhookEvent: razorpayOrder,
      },
    });

    await prisma.order.update({
      where: { id: newOrder.id },
      data: {
        paymentSnapshot: {
          provider: 'Razorpay',
          status: 'pending',
          providerOrderId: razorpayOrder.id,
          currency: currencyCode,
          amountMinor: newOrder.pricing.totalMinor,
        },
      },
    });

    res.status(200).json({
      success: true,
      key: process.env.RAZORPAY_KEY_ID,
      orderId: newOrder.id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      name: 'Vastra',
      description: `Order ${newOrder.orderNumber}`,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const verifyRazorpayPayment = async (req, res) => {
  const {
    orderId,
    razorpay_order_id: razorpayOrderId,
    razorpay_payment_id: razorpayPaymentId,
    razorpay_signature: razorpaySignature,
    userId,
  } = req.body;

  try {
    if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: 'Razorpay payment verification data is missing',
      });
    }

    const pendingPayment = await prisma.payment.findFirst({
      where: {
        orderId,
        provider: 'Razorpay',
        status: 'pending',
      },
    });

    const providerOrderId = pendingPayment?.rawWebhookEvent?.id;
    if (!pendingPayment || providerOrderId !== razorpayOrderId) {
      return res.status(400).json({
        success: false,
        message: 'Payment does not match this order',
      });
    }

    const signatureValid = isValidRazorpaySignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    if (!signatureValid) {
      await prisma.payment.updateMany({
        where: {
          orderId,
          provider: 'Razorpay',
        },
        data: {
          status: 'failed',
          rawWebhookEvent: {
            razorpayOrderId,
            razorpayPaymentId,
            razorpaySignature,
            verification: 'signature_failed',
          },
        },
      });

      return res.status(400).json({
        success: false,
        message: 'Payment verification failed',
      });
    }

    await prisma.$transaction(
      async (tx) => {
        const order = await tx.order.findFirst({
          where: { id: orderId, userId },
          include: { pricing: true },
        });

        if (!order) {
          throw new Error('Order not found');
        }

        await tx.order.update({
          where: { id: orderId },
          data: {
            status: 'paid',
            paymentSnapshot: {
              provider: 'Razorpay',
              status: 'paid',
              providerOrderId: razorpayOrderId,
              providerPaymentId: razorpayPaymentId,
              currency: currencyCode,
              amountMinor: order.pricing?.totalMinor,
            },
            timeline: {
              create: {
                status: 'paid',
                note: 'Razorpay payment confirmed',
                actorId: userId,
              },
            },
          },
        });

        await tx.payment.update({
          where: { id: pendingPayment.id },
          data: {
            providerPaymentId: razorpayPaymentId,
            status: 'paid',
            rawWebhookEvent: {
              razorpayOrderId,
              razorpayPaymentId,
              razorpaySignature,
              verification: 'signature_verified',
            },
          },
        });

        await clearUserCart(tx, userId);
      },
      { timeout: 15000 }
    );

    res.status(200).json({
      success: true,
      message: 'Payment successful',
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: orderInclude,
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.status(200).json({
      success: true,
      orders: orders.map(formatOrder),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getUserOrders = async (req, res) => {
  try {
    const { userId } = req.body;

    const orders = await prisma.order.findMany({
      where: { userId },
      include: orderInclude,
      orderBy: {
        createdAt: 'desc',
      },
    });
    res.status(200).json({
      success: true,
      orders: orders.map(formatOrder),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId, orderStatus } = req.body;
    const status = statusValue[orderStatus] || 'placed';

    await prisma.order.update({
      where: { id: orderId },
      data: {
        status,
        timeline: {
          create: {
            status,
            note: `Admin changed status to ${orderStatus}`,
          },
        },
      },
    });
    res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
