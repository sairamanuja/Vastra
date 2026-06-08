import prisma from '../config/prisma.js';
import { uploadMediaFiles } from '../utils/mediaStorage.js';

const currency = 'INR';

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

const moneyToMinor = (value) => Math.round(Number(value || 0) * 100);
const minorToMoney = (value) => Number(value || 0) / 100;

const parseJson = (value, fallback) => {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const toDate = (value) => (value ? new Date(value) : null);

const productInclude = {
  category: {
    include: { parent: true },
  },
  mediaAssets: {
    orderBy: { sortOrder: 'asc' },
  },
  variants: {
    include: {
      mediaAssets: { orderBy: { sortOrder: 'asc' } },
      inventoryStock: {
        include: { location: true },
      },
    },
    orderBy: { createdAt: 'asc' },
  },
};

const formatVariant = (variant) => ({
  id: variant.id,
  sku: variant.sku,
  size: variant.size,
  color: variant.color,
  price: minorToMoney(variant.priceMinor),
  mrp: minorToMoney(variant.mrpMinor),
  currency: variant.currency,
  barcode: variant.barcode,
  status: variant.status,
  isDeleted: variant.isDeleted,
  stock: (variant.inventoryStock || []).reduce(
    (total, stock) => total + stock.available,
    0
  ),
  reserved: (variant.inventoryStock || []).reduce(
    (total, stock) => total + stock.reserved,
    0
  ),
});

const formatProduct = (product) => {
  const variants = (product.variants || []).filter(
    (variant) => !variant.isDeleted
  );
  const prices = variants
    .filter((variant) => !variant.isDeleted)
    .map((variant) => variant.priceMinor);
  const priceRange =
    prices.length > 0
      ? {
          min: minorToMoney(Math.min(...prices)),
          max: minorToMoney(Math.max(...prices)),
        }
      : { min: 0, max: 0 };

  return {
    id: product.id,
    _id: product.id,
    title: product.title,
    name: product.title,
    slug: product.slug,
    description: product.description,
    brand: product.brand,
    status: product.status,
    gender: product.gender,
    categoryId: product.categoryId,
    category: product.category?.parent?.name || product.gender || product.category?.name || '',
    subCategory: product.category?.name || '',
    tags: product.tags,
    bestseller: product.bestseller,
    seoTitle: product.seoTitle,
    seoDescription: product.seoDescription,
    isDeleted: product.isDeleted,
    media: (product.mediaAssets || []).map((asset) => ({
      id: asset.id,
      url: asset.url,
      alt: asset.alt,
      sortOrder: asset.sortOrder,
    })),
    image: (product.mediaAssets || []).map((asset) => asset.url),
    variants: variants.map(formatVariant),
    sizes: [...new Set(variants.map((variant) => variant.size).filter(Boolean))],
    price: priceRange.min,
    priceRange,
    variantsCount: variants.length,
    stock: variants.reduce(
      (total, variant) =>
        total +
        (variant.inventoryStock || []).reduce(
          (stockTotal, stock) => stockTotal + stock.available,
          0
        ),
      0
    ),
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
    date: product.createdAt.getTime(),
  };
};

const orderInclude = {
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
    },
  },
  items: true,
  pricing: {
    include: {
      taxLines: true,
      discountLines: true,
    },
  },
  payments: {
    include: {
      refunds: true,
    },
  },
  shipments: {
    include: {
      shippingMethod: true,
    },
  },
  returnRequests: {
    include: {
      items: true,
    },
  },
  timeline: {
    orderBy: { at: 'desc' },
  },
};

const formatOrder = (order) => ({
  id: order.id,
  _id: order.id,
  orderNumber: order.orderNumber,
  customer: order.user || null,
  userId: order.userId,
  status: order.status,
  orderStatus: order.status,
  shippingAddress: order.shippingAddress,
  address: order.shippingAddress,
  billingAddress: order.billingAddress,
  couponCode: order.couponCodeSnapshot,
  paymentSnapshot: order.paymentSnapshot,
  pricing: order.pricing
    ? {
        ...order.pricing,
        subtotal: minorToMoney(order.pricing.subtotalMinor),
        discount: minorToMoney(order.pricing.discountMinor),
        couponDiscount: minorToMoney(order.pricing.couponDiscountMinor),
        deliveryFee: minorToMoney(order.pricing.deliveryFeeMinor),
        tax: minorToMoney(order.pricing.taxMinor),
        total: minorToMoney(order.pricing.totalMinor),
      }
    : null,
  amount: minorToMoney(order.pricing?.totalMinor),
  items: (order.items || []).map((item) => ({
    id: item.id,
    productId: item.productId,
    variantId: item.variantId,
    sku: item.skuSnapshot,
    name: item.titleSnapshot,
    image: item.imageSnapshot ? [item.imageSnapshot] : [],
    size: item.sizeSnapshot,
    color: item.colorSnapshot,
    price: minorToMoney(item.priceMinor),
    quantity: item.quantity,
  })),
  payments: (order.payments || []).map((payment) => ({
    ...payment,
    amount: minorToMoney(payment.amountMinor),
    refundedAmount: minorToMoney(payment.refundedAmountMinor),
  })),
  shipments: order.shipments || [],
  returnRequests: order.returnRequests || [],
  timeline: order.timeline || [],
  createdAt: order.createdAt,
  updatedAt: order.updatedAt,
  date: order.createdAt.getTime(),
});

const upsertCategory = async (category, subCategory) => {
  if (!category && !subCategory) return null;
  const parentName = category || 'Catalog';
  const childName = subCategory || category;

  const parent = await prisma.category.upsert({
    where: { slug: slugify(parentName) },
    update: {
      name: parentName,
      active: true,
      isDeleted: false,
      deletedAt: null,
    },
    create: {
      name: parentName,
      slug: slugify(parentName),
      active: true,
    },
  });

  return prisma.category.upsert({
    where: { slug: slugify(`${parentName}-${childName}`) },
    update: {
      name: childName,
      parentId: parent.id,
      active: true,
      isDeleted: false,
      deletedAt: null,
    },
    create: {
      name: childName,
      slug: slugify(`${parentName}-${childName}`),
      parentId: parent.id,
      active: true,
    },
  });
};

const ensureLocation = async () =>
  prisma.inventoryLocation.upsert({
    where: { id: 'default-warehouse' },
    update: { active: true },
    create: {
      id: 'default-warehouse',
      name: 'Primary warehouse',
      type: 'warehouse',
      active: true,
    },
  });

const formatShippingMethod = (method) => ({
  ...method,
  baseFee: minorToMoney(method.baseFeeMinor),
});

const formatReturnRequest = (request) => ({
  ...request,
  refundAmount: minorToMoney(request.refundAmountMinor),
});

const formatRefund = (refund) => ({
  ...refund,
  amount: minorToMoney(refund.amountMinor),
});

export const getDashboard = async (req, res) => {
  try {
    const [
      productsCount,
      activeProductsCount,
      ordersCount,
      pendingOrdersCount,
      customersCount,
      lowStockCount,
      recentOrders,
      topProducts,
      revenue,
    ] = await Promise.all([
      prisma.product.count({ where: { isDeleted: false } }),
      prisma.product.count({ where: { isDeleted: false, status: 'active' } }),
      prisma.order.count(),
      prisma.order.count({
        where: {
          status: {
            in: ['placed', 'payment_pending', 'paid', 'confirmed', 'packed'],
          },
        },
      }),
      prisma.user.count({ where: { isDeleted: false } }),
      prisma.inventoryStock.count({
        where: {
          available: { lte: 5 },
        },
      }),
      prisma.order.findMany({
        take: 6,
        include: orderInclude,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.findMany({
        take: 5,
        where: { isDeleted: false },
        include: productInclude,
        orderBy: [{ bestseller: 'desc' }, { updatedAt: 'desc' }],
      }),
      prisma.pricing.aggregate({
        _sum: { totalMinor: true },
      }),
    ]);

    res.json({
      success: true,
      dashboard: {
        metrics: {
          products: productsCount,
          activeProducts: activeProductsCount,
          orders: ordersCount,
          pendingOrders: pendingOrdersCount,
          customers: customersCount,
          lowStock: lowStockCount,
          revenue: minorToMoney(revenue._sum.totalMinor),
        },
        recentOrders: recentOrders.map(formatOrder),
        topProducts: topProducts.map(formatProduct),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdminProducts = async (req, res) => {
  try {
    const { q, status, category, bestseller } = req.query;
    const visibilityFilter =
      status === 'archived'
        ? {
            OR: [
              { status: 'archived' },
              { isDeleted: true },
            ],
          }
        : {
            isDeleted: false,
            ...(status ? { status } : {}),
          };

    const products = await prisma.product.findMany({
      where: {
        AND: [
          visibilityFilter,
          ...(q
            ? [
                {
                  OR: [
                    { title: { contains: q, mode: 'insensitive' } },
                    { brand: { contains: q, mode: 'insensitive' } },
                    { slug: { contains: q, mode: 'insensitive' } },
                  ],
                },
              ]
            : []),
        ],
        ...(category ? { gender: category } : {}),
        ...(bestseller ? { bestseller: bestseller === 'true' } : {}),
      },
      include: productInclude,
      orderBy: { updatedAt: 'desc' },
    });

    res.json({ success: true, products: products.map(formatProduct) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdminProduct = async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: productInclude,
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, product: formatProduct(product) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createAdminProduct = async (req, res) => {
  try {
    const payload = parseJson(req.body.product, req.body);
    const uploadedMedia = await uploadMediaFiles(req.files || []);
    const imageUrls = parseJson(payload.imageUrls, []);
    const media = [
      ...uploadedMedia,
      ...imageUrls.map((url, index) => ({
        url,
        sortOrder: uploadedMedia.length + index,
      })),
    ];
    const variants = parseJson(payload.variants, []);
    const sizes = parseJson(payload.sizes, []);
    const fallbackVariants = sizes.map((size) => ({
      size,
      price: payload.price,
      mrp: payload.mrp || payload.price,
      currency,
      status: 'active',
    }));
    const normalizedVariants = variants.length > 0 ? variants : fallbackVariants;

    if (!payload.title && !payload.name) {
      return res
        .status(400)
        .json({ success: false, message: 'Product title is required' });
    }
    if (media.length === 0) throw new Error('Please add at least one product image');
    if (normalizedVariants.length === 0) throw new Error('Please add at least one variant');

    const title = payload.title || payload.name;
    const category = await upsertCategory(payload.category, payload.subCategory);
    const productSlug = `${slugify(title)}-${Date.now()}`;

    const product = await prisma.product.create({
      data: {
        title,
        slug: productSlug,
        description: payload.description || '',
        brand: payload.brand || 'Vastra',
        categoryId: category?.id,
        status: payload.status || 'active',
        gender: payload.category || payload.gender,
        tags: parseJson(payload.tags, [payload.subCategory].filter(Boolean)),
        bestseller: Boolean(payload.bestseller === true || payload.bestseller === 'true'),
        seoTitle: payload.seoTitle || title,
        seoDescription: payload.seoDescription || payload.description || '',
        mediaAssets: {
          create: media.map((asset, index) => ({
            url: asset.url,
            publicId: asset.publicId,
            alt: title,
            width: asset.width,
            height: asset.height,
            type: 'image',
            sortOrder: asset.sortOrder ?? index,
            ownerType: 'Product',
          })),
        },
        variants: {
          create: normalizedVariants.map((variant, index) => ({
            sku:
              variant.sku ||
              `${productSlug}-${slugify(variant.size || variant.color || `variant-${index + 1}`)}`.toUpperCase(),
            size: variant.size || null,
            color: variant.color || null,
            priceMinor: moneyToMinor(variant.price ?? payload.price),
            mrpMinor: moneyToMinor(variant.mrp ?? variant.price ?? payload.price),
            currency: variant.currency || currency,
            barcode: variant.barcode || null,
            status: variant.status || 'active',
          })),
        },
      },
      include: productInclude,
    });

    res.status(201).json({
      success: true,
      message: 'Product created',
      product: formatProduct(product),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAdminProduct = async (req, res) => {
  try {
    const payload = req.body;
    const isRestoring = payload.status && payload.status !== 'archived';
    const isArchiving = payload.status === 'archived';
    const category =
      payload.category || payload.subCategory
        ? await upsertCategory(payload.category, payload.subCategory)
        : null;

    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: {
        ...(payload.title ? { title: payload.title } : {}),
        ...(payload.description !== undefined ? { description: payload.description } : {}),
        ...(payload.brand !== undefined ? { brand: payload.brand } : {}),
        ...(category ? { categoryId: category.id } : {}),
        ...(payload.status ? { status: payload.status } : {}),
        ...(isRestoring ? { isDeleted: false, deletedAt: null } : {}),
        ...(isArchiving ? { isDeleted: true, deletedAt: new Date() } : {}),
        ...(payload.category !== undefined ? { gender: payload.category } : {}),
        ...(payload.tags ? { tags: payload.tags } : {}),
        ...(payload.bestseller !== undefined ? { bestseller: Boolean(payload.bestseller) } : {}),
        ...(payload.seoTitle !== undefined ? { seoTitle: payload.seoTitle } : {}),
        ...(payload.seoDescription !== undefined ? { seoDescription: payload.seoDescription } : {}),
      },
      include: productInclude,
    });

    res.json({
      success: true,
      message: 'Product updated',
      product: formatProduct(product),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const archiveAdminProduct = async (req, res) => {
  try {
    await prisma.product.update({
      where: { id: req.params.id },
      data: {
        status: 'archived',
        isDeleted: true,
        deletedAt: new Date(),
      },
    });
    res.json({ success: true, message: 'Product archived' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const upsertAdminVariant = async (req, res) => {
  try {
    const { id } = req.params;
    const payload = req.body;
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) throw new Error('Product not found');

    const variant = payload.id
      ? await prisma.productVariant.update({
          where: { id: payload.id },
          data: {
            sku: payload.sku,
            size: payload.size || null,
            color: payload.color || null,
            priceMinor: moneyToMinor(payload.price),
            mrpMinor: moneyToMinor(payload.mrp ?? payload.price),
            currency: payload.currency || currency,
            barcode: payload.barcode || null,
            status: payload.status || 'active',
            isDeleted: false,
            deletedAt: null,
          },
        })
      : await prisma.productVariant.create({
          data: {
            productId: id,
            sku:
              payload.sku ||
              `${product.slug}-${slugify(payload.size || payload.color || Date.now().toString())}`.toUpperCase(),
            size: payload.size || null,
            color: payload.color || null,
            priceMinor: moneyToMinor(payload.price),
            mrpMinor: moneyToMinor(payload.mrp ?? payload.price),
            currency: payload.currency || currency,
            barcode: payload.barcode || null,
            status: payload.status || 'active',
          },
        });

    res.json({ success: true, message: 'Variant saved', variant: formatVariant({ ...variant, inventoryStock: [] }) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteAdminVariant = async (req, res) => {
  try {
    await prisma.productVariant.update({
      where: { id: req.params.variantId },
      data: { isDeleted: true, deletedAt: new Date(), status: 'inactive' },
    });
    res.json({ success: true, message: 'Variant archived' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdminOrders = async (req, res) => {
  try {
    const { status, q } = req.query;
    const orders = await prisma.order.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(q
          ? {
              OR: [
                { orderNumber: { contains: q, mode: 'insensitive' } },
                { user: { email: { contains: q, mode: 'insensitive' } } },
                { user: { name: { contains: q, mode: 'insensitive' } } },
              ],
            }
          : {}),
      },
      include: orderInclude,
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, orders: orders.map(formatOrder) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdminOrder = async (req, res) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: orderInclude,
    });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, order: formatOrder(order) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAdminOrderStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: {
        status,
        timeline: {
          create: {
            status,
            note: note || `Admin changed status to ${status}`,
          },
        },
      },
      include: orderInclude,
    });
    res.json({ success: true, message: 'Order updated', order: formatOrder(order) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdminShippingMethods = async (req, res) => {
  try {
    const methods = await prisma.shippingMethod.findMany({
      orderBy: [{ active: 'desc' }, { name: 'asc' }],
    });

    res.json({
      success: true,
      shippingMethods: methods.map(formatShippingMethod),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const upsertAdminShippingMethod = async (req, res) => {
  try {
    const payload = req.body;
    if (!payload.name || !payload.serviceLevel) {
      return res.status(400).json({
        success: false,
        message: 'Shipping method name and service level are required',
      });
    }

    const data = {
      name: payload.name,
      carrier: payload.carrier || null,
      serviceLevel: payload.serviceLevel,
      baseFeeMinor: moneyToMinor(payload.baseFee),
      currency: payload.currency || currency,
      minDays: payload.minDays ? Number(payload.minDays) : null,
      maxDays: payload.maxDays ? Number(payload.maxDays) : null,
      active: payload.active !== false,
    };

    const method = payload.id
      ? await prisma.shippingMethod.update({
          where: { id: payload.id },
          data,
        })
      : await prisma.shippingMethod.create({ data });

    res.json({
      success: true,
      message: 'Shipping method saved',
      shippingMethod: formatShippingMethod(method),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const upsertAdminShipment = async (req, res) => {
  try {
    const { id } = req.params;
    const payload = req.body;
    const shipmentStatus = payload.status || 'pending';
    const shipmentData = {
      shippingMethodId: payload.shippingMethodId || null,
      carrier: payload.carrier || null,
      trackingNumber: payload.trackingNumber || null,
      trackingUrl: payload.trackingUrl || null,
      status: shipmentStatus,
      shippedAt:
        toDate(payload.shippedAt) ||
        (['shipped', 'in_transit', 'delivered'].includes(shipmentStatus)
          ? new Date()
          : null),
      deliveredAt:
        toDate(payload.deliveredAt) ||
        (shipmentStatus === 'delivered' ? new Date() : null),
    };

    const shipment = await prisma.$transaction(async (tx) => {
      const savedShipment = payload.id
        ? await tx.shipment.update({
            where: { id: payload.id },
            data: shipmentData,
          })
        : await tx.shipment.create({
            data: {
              orderId: id,
              ...shipmentData,
            },
          });

      const nextOrderStatus =
        shipmentStatus === 'delivered'
          ? 'delivered'
          : ['shipped', 'in_transit'].includes(shipmentStatus)
            ? 'shipped'
            : shipmentStatus === 'packed'
              ? 'packed'
              : null;

      if (nextOrderStatus) {
        await tx.order.update({
          where: { id },
          data: {
            status: nextOrderStatus,
            timeline: {
              create: {
                status: nextOrderStatus,
                note: `Shipment marked ${shipmentStatus}`,
              },
            },
          },
        });
      }

      return savedShipment;
    });
    res.json({ success: true, message: 'Shipment saved', shipment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdminLocations = async (req, res) => {
  try {
    await ensureLocation();
    const locations = await prisma.inventoryLocation.findMany({
      orderBy: [{ active: 'desc' }, { name: 'asc' }],
    });

    res.json({ success: true, locations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const upsertAdminLocation = async (req, res) => {
  try {
    const payload = req.body;
    if (!payload.name) {
      return res
        .status(400)
        .json({ success: false, message: 'Location name is required' });
    }

    const data = {
      name: payload.name,
      type: payload.type || 'warehouse',
      address: payload.address || null,
      active: payload.active !== false,
    };

    const location = payload.id
      ? await prisma.inventoryLocation.update({
          where: { id: payload.id },
          data,
        })
      : await prisma.inventoryLocation.create({ data });

    res.json({ success: true, message: 'Location saved', location });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdminInventory = async (req, res) => {
  try {
    await ensureLocation();
    const stocks = await prisma.inventoryStock.findMany({
      include: {
        location: true,
        variant: {
          include: {
            product: {
              include: {
                mediaAssets: {
                  orderBy: { sortOrder: 'asc' },
                },
              },
            },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
    const variantsWithoutStock = await prisma.productVariant.findMany({
      where: {
        isDeleted: false,
        product: {
          isDeleted: false,
        },
        inventoryStock: { none: {} },
      },
      include: {
        product: {
          include: {
            mediaAssets: {
              orderBy: { sortOrder: 'asc' },
            },
          },
        },
      },
      take: 50,
    });

    res.json({
      success: true,
      inventory: [
        ...stocks.map((stock) => ({
          id: stock.id,
          variantId: stock.variantId,
          locationId: stock.locationId,
          location: stock.location,
          productTitle: stock.variant.product.title,
          image: stock.variant.product.mediaAssets?.[0]?.url,
          sku: stock.variant.sku,
          size: stock.variant.size,
          color: stock.variant.color,
          available: stock.available,
          reserved: stock.reserved,
          damaged: stock.damaged,
          safetyStock: stock.safetyStock,
          updatedAt: stock.updatedAt,
        })),
        ...variantsWithoutStock.map((variant) => ({
          id: null,
          variantId: variant.id,
          locationId: 'default-warehouse',
          location: { id: 'default-warehouse', name: 'Primary warehouse' },
          productTitle: variant.product.title,
          image: variant.product.mediaAssets?.[0]?.url,
          sku: variant.sku,
          size: variant.size,
          color: variant.color,
          available: 0,
          reserved: 0,
          damaged: 0,
          safetyStock: 0,
          updatedAt: variant.updatedAt,
        })),
      ],
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const upsertAdminInventory = async (req, res) => {
  try {
    const location = await ensureLocation();
    const payload = req.body;
    const stock = await prisma.inventoryStock.upsert({
      where: {
        variantId_locationId: {
          variantId: payload.variantId,
          locationId: payload.locationId || location.id,
        },
      },
      update: {
        available: Number(payload.available || 0),
        reserved: Number(payload.reserved || 0),
        damaged: Number(payload.damaged || 0),
        safetyStock: Number(payload.safetyStock || 0),
      },
      create: {
        variantId: payload.variantId,
        locationId: payload.locationId || location.id,
        available: Number(payload.available || 0),
        reserved: Number(payload.reserved || 0),
        damaged: Number(payload.damaged || 0),
        safetyStock: Number(payload.safetyStock || 0),
      },
    });
    res.json({ success: true, message: 'Inventory saved', stock });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdminCoupons = async (req, res) => {
  try {
    const coupons = await prisma.coupon.findMany({
      where: { isDeleted: false },
      include: { usages: true },
      orderBy: { code: 'asc' },
    });
    res.json({
      success: true,
      coupons: coupons.map((coupon) => ({
        ...coupon,
        value: coupon.type === 'percentage' ? coupon.valuePercentBps / 100 : minorToMoney(coupon.valueMinor),
        minOrderValue: minorToMoney(coupon.minOrderValueMinor),
        maxDiscount: minorToMoney(coupon.maxDiscountMinor),
        usageCount: coupon.usages.length,
      })),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const upsertAdminCoupon = async (req, res) => {
  try {
    const payload = req.body;
    if (!payload.code) {
      return res
        .status(400)
        .json({ success: false, message: 'Coupon code is required' });
    }
    const code = payload.code.toUpperCase().trim();
    const data = {
      code,
      type: payload.type || 'fixed_amount',
      valueMinor:
        payload.type === 'percentage' || payload.type === 'free_shipping'
          ? null
          : moneyToMinor(payload.value),
      valuePercentBps:
        payload.type === 'percentage'
          ? Math.round(Number(payload.value || 0) * 100)
          : null,
      minOrderValueMinor: payload.minOrderValue ? moneyToMinor(payload.minOrderValue) : null,
      maxDiscountMinor: payload.maxDiscount ? moneyToMinor(payload.maxDiscount) : null,
      usageLimit: payload.usageLimit ? Number(payload.usageLimit) : null,
      perUserLimit: payload.perUserLimit ? Number(payload.perUserLimit) : null,
      firstOrderOnly: Boolean(payload.firstOrderOnly),
      allowedCategoryIds: payload.allowedCategoryIds || [],
      allowedProductIds: payload.allowedProductIds || [],
      excludedProductIds: payload.excludedProductIds || [],
      startsAt: toDate(payload.startsAt),
      expiresAt: toDate(payload.expiresAt),
      active: payload.active !== false,
      isDeleted: false,
      deletedAt: null,
    };
    const coupon = payload.id
      ? await prisma.coupon.update({ where: { id: payload.id }, data })
      : await prisma.coupon.create({ data });
    res.json({ success: true, message: 'Coupon saved', coupon });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteAdminCoupon = async (req, res) => {
  try {
    await prisma.coupon.update({
      where: { id: req.params.id },
      data: { isDeleted: true, active: false, deletedAt: new Date() },
    });
    res.json({ success: true, message: 'Coupon archived' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdminReturns = async (req, res) => {
  try {
    const returns = await prisma.returnRequest.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        order: { select: { id: true, orderNumber: true, status: true } },
        items: true,
      },
      orderBy: { requestedAt: 'desc' },
    });
    res.json({
      success: true,
      returns: returns.map(formatReturnRequest),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createAdminReturn = async (req, res) => {
  try {
    const payload = req.body;
    if (!payload.orderId) {
      return res
        .status(400)
        .json({ success: false, message: 'Order id is required' });
    }

    const order = await prisma.order.findUnique({
      where: { id: payload.orderId },
      include: { items: true },
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const requestedItems =
      Array.isArray(payload.items) && payload.items.length > 0
        ? payload.items
        : order.items.map((item) => ({
            orderItemId: item.id,
            quantity: item.quantity,
            reason: payload.reason,
          }));

    const items = requestedItems.map((requested) => {
      const orderItem =
        order.items.find((item) => item.id === requested.orderItemId) ||
        order.items.find((item) => item.variantId === requested.variantId);

      if (!orderItem) {
        throw new Error('Return item does not belong to this order');
      }

      return {
        productId: orderItem.productId,
        variantId: orderItem.variantId,
        skuSnapshot: orderItem.skuSnapshot,
        quantity: Number(requested.quantity || 1),
        reason: requested.reason || payload.reason || null,
      };
    });

    const returnRequest = await prisma.returnRequest.create({
      data: {
        orderId: order.id,
        userId: order.userId,
        status: payload.status || 'requested',
        reason: payload.reason || null,
        refundAmountMinor:
          payload.refundAmount !== undefined
            ? moneyToMinor(payload.refundAmount)
            : null,
        currency: payload.currency || currency,
        items: {
          create: items,
        },
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        order: { select: { id: true, orderNumber: true, status: true } },
        items: true,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Return request created',
      returnRequest: formatReturnRequest(returnRequest),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAdminReturn = async (req, res) => {
  try {
    const payload = req.body;
    const request = await prisma.returnRequest.update({
      where: { id: req.params.id },
      data: {
        status: payload.status,
        reason: payload.reason,
        refundAmountMinor:
          payload.refundAmount !== undefined
            ? moneyToMinor(payload.refundAmount)
            : undefined,
        currency: payload.currency || currency,
        resolvedAt: ['refunded', 'rejected', 'cancelled'].includes(payload.status)
          ? new Date()
          : null,
      },
    });
    res.json({ success: true, message: 'Return updated', returnRequest: request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createAdminRefund = async (req, res) => {
  try {
    const payload = req.body;
    if (!payload.paymentId && !payload.orderId) {
      return res.status(400).json({
        success: false,
        message: 'Payment id or order id is required',
      });
    }

    const payment = await prisma.payment.findFirst({
      where: {
        ...(payload.paymentId ? { id: payload.paymentId } : {}),
        ...(payload.orderId ? { orderId: payload.orderId } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    const amountMinor = moneyToMinor(payload.amount);
    if (amountMinor <= 0) {
      return res
        .status(400)
        .json({ success: false, message: 'Refund amount must be greater than zero' });
    }

    const refund = await prisma.$transaction(async (tx) => {
      const createdRefund = await tx.refund.create({
        data: {
          paymentId: payment.id,
          orderId: payment.orderId,
          amountMinor,
          currency: payload.currency || payment.currency || currency,
          reason: payload.reason || null,
          status: payload.status || 'requested',
          providerRefundId: payload.providerRefundId || null,
        },
      });

      const refundedAmountMinor = payment.refundedAmountMinor + amountMinor;
      const nextPaymentStatus =
        refundedAmountMinor >= payment.amountMinor
          ? 'refunded'
          : 'partially_refunded';
      const nextOrderStatus =
        nextPaymentStatus === 'refunded' ? 'refunded' : 'partially_refunded';

      await tx.payment.update({
        where: { id: payment.id },
        data: {
          refundedAmountMinor,
          status: nextPaymentStatus,
        },
      });

      await tx.order.update({
        where: { id: payment.orderId },
        data: {
          status: nextOrderStatus,
          timeline: {
            create: {
              status: nextOrderStatus,
              note: `Refund ${payload.status || 'requested'} for ${minorToMoney(amountMinor)} ${payload.currency || payment.currency || currency}`,
            },
          },
        },
      });

      return createdRefund;
    });

    res.status(201).json({
      success: true,
      message: 'Refund recorded',
      refund: formatRefund(refund),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdminReviews = async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { isDeleted: false },
      include: {
        user: { select: { id: true, name: true, email: true } },
        product: { select: { id: true, title: true } },
        mediaAssets: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAdminReview = async (req, res) => {
  try {
    const payload = req.body;
    const review = await prisma.review.update({
      where: { id: req.params.id },
      data: {
        ...(payload.approved !== undefined ? { approved: Boolean(payload.approved) } : {}),
        ...(payload.isDeleted
          ? { isDeleted: true, deletedAt: new Date() }
          : {}),
      },
    });
    res.json({ success: true, message: 'Review updated', review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
