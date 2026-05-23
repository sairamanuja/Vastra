import prisma from '../config/prisma.js';

const getOrCreateUserCart = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error('User not found');
  }

  const existingCart = await prisma.cart.findFirst({
    where: { userId },
  });

  if (existingCart) return existingCart;

  return prisma.cart.create({
    data: { userId },
  });
};

const findVariantForSize = async (productId, size) => {
  const variant = await prisma.productVariant.findFirst({
    where: {
      productId,
      size,
      status: 'active',
      isDeleted: false,
    },
  });

  if (!variant) {
    throw new Error('Selected size is not available');
  }

  return variant;
};

const formatCartData = (items) =>
  items.reduce((cartData, item) => {
    if (!cartData[item.productId]) {
      cartData[item.productId] = {};
    }
    cartData[item.productId][item.sizeSnapshot || item.variant.size || 'Default'] =
      item.quantity;
    return cartData;
  }, {});

// add products to user cart
export const addToCart = async (req, res) => {
  try {
    const { userId, itemId, size } = req.body;
    const cart = await getOrCreateUserCart(userId);
    const variant = await findVariantForSize(itemId, size);

    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        variantId: variant.id,
        sizeSnapshot: size,
      },
    });

    if (existingItem) {
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: {
          quantity: {
            increment: 1,
          },
        },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: itemId,
          variantId: variant.id,
          skuSnapshot: variant.sku,
          sizeSnapshot: size,
          quantity: 1,
          priceMinorSnapshot: variant.priceMinor,
          currency: variant.currency,
        },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Item added to cart successfully',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// update user cart
export const updateCart = async (req, res) => {
  try {
    const { userId, itemId, size, quantity } = req.body;
    const cart = await getOrCreateUserCart(userId);
    const variant = await findVariantForSize(itemId, size);

    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        variantId: variant.id,
        sizeSnapshot: size,
      },
    });

    if (quantity <= 0) {
      if (existingItem) {
        await prisma.cartItem.delete({
          where: { id: existingItem.id },
        });
      }
    } else if (existingItem) {
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: itemId,
          variantId: variant.id,
          skuSnapshot: variant.sku,
          sizeSnapshot: size,
          quantity,
          priceMinorSnapshot: variant.priceMinor,
          currency: variant.currency,
        },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Cart updated successfully',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// get user cart data
export const getUserCart = async (req, res) => {
  try {
    const { userId } = req.body;

    const cart = await prisma.cart.findFirst({
      where: { userId },
      include: {
        items: {
          include: {
            variant: true,
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      cartData: cart ? formatCartData(cart.items) : {},
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
