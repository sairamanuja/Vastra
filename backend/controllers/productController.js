import prisma from '../config/prisma.js';
import { uploadMediaFiles } from '../utils/mediaStorage.js';

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

const unique = (values) => [...new Set(values.filter(Boolean))];

const moneyToMinor = (value) => Math.round(Number(value) * 100);

export const formatProduct = (product) => {
  const variants = product.variants || [];
  const media = product.mediaAssets || [];
  const variantMedia = variants.flatMap((variant) => variant.mediaAssets || []);
  const images = unique([...media, ...variantMedia].map((asset) => asset.url));
  const activeVariants = variants.filter(
    (variant) => variant.status === 'active' && !variant.isDeleted
  );
  const displayVariants = activeVariants.length > 0 ? activeVariants : variants;
  const prices = displayVariants.map((variant) => variant.priceMinor);
  const priceMinor = prices.length > 0 ? Math.min(...prices) : 0;

  return {
    ...product,
    _id: product.id,
    name: product.title,
    price: priceMinor / 100,
    image: images,
    category: product.gender || product.category?.parent?.name || product.category?.name || '',
    subCategory: product.category?.name || product.tags?.[0] || '',
    sizes: unique(displayVariants.map((variant) => variant.size)),
    date: product.createdAt ? product.createdAt.getTime() : Date.now(),
    bestseller: product.bestseller,
  };
};

const productInclude = {
  category: {
    include: {
      parent: true,
    },
  },
  mediaAssets: {
    orderBy: {
      sortOrder: 'asc',
    },
  },
  variants: {
    include: {
      mediaAssets: {
        orderBy: {
          sortOrder: 'asc',
        },
      },
    },
    orderBy: {
      createdAt: 'asc',
    },
  },
};

const upsertCategory = async (category, subCategory) => {
  if (!subCategory) return null;

  const parent = category
    ? await prisma.category.upsert({
        where: { slug: slugify(category) },
        update: { name: category, active: true, isDeleted: false },
        create: {
          name: category,
          slug: slugify(category),
          active: true,
        },
      })
    : null;

  return prisma.category.upsert({
    where: { slug: slugify(`${category || 'catalog'}-${subCategory}`) },
    update: {
      name: subCategory,
      parentId: parent?.id,
      active: true,
      isDeleted: false,
    },
    create: {
      name: subCategory,
      slug: slugify(`${category || 'catalog'}-${subCategory}`),
      parentId: parent?.id,
      active: true,
    },
  });
};

export const addProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      subCategory,
      sizes,
      bestseller,
    } = req.body;

    // Check if images are availabe in req.files then it`ll store image in image variable
    const image1 = req.files.image1 && req.files.image1[0];
    const image2 = req.files.image2 && req.files.image2[0];
    const image3 = req.files.image3 && req.files.image3[0];
    const image4 = req.files.image4 && req.files.image4[0];

    // Filter out undefined images
    const images = [image1, image2, image3, image4].filter(
      (image) => image !== undefined
    );

    // Check if images are not available then it`ll throw an error
    if (images.length === 0) {
      throw new Error('Please upload at least one image');
    }

    const uploadedMedia = await uploadMediaFiles(images);
    const imageUrl = uploadedMedia.map((asset) => asset.url);

    const parsedSizes = JSON.parse(sizes);
    const categoryRecord = await upsertCategory(category, subCategory);
    const productSlug = `${slugify(name)}-${Date.now()}`;

    const product = await prisma.product.create({
      data: {
        title: name,
        slug: productSlug,
        description,
        brand: 'Vastra',
        categoryId: categoryRecord?.id,
        status: 'active',
        gender: category,
        tags: [subCategory].filter(Boolean),
        bestseller: bestseller === 'true' ? true : false,
        seoTitle: name,
        seoDescription: description,
        mediaAssets: {
          create: imageUrl.map((url, index) => ({
            url,
            alt: name,
            type: 'image',
            sortOrder: index,
            ownerType: 'Product',
          })),
        },
        variants: {
          create: parsedSizes.map((size) => ({
            sku: `${productSlug}-${slugify(size)}`.toUpperCase(),
            size,
            priceMinor: moneyToMinor(price),
            mrpMinor: moneyToMinor(price),
            currency: 'INR',
            status: 'active',
          })),
        },
      },
      include: productInclude,
    });

    res.status(201).json({
      success: true,
      message: 'Product added successfully',
      product: formatProduct(product),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getListProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: {
        isDeleted: false,
      },
      include: productInclude,
      orderBy: {
        createdAt: 'desc',
      },
    });
    res.status(200).json({
      success: true,
      products: products.map(formatProduct),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const removeProduct = async (req, res) => {
  try {
    const id = req.body.id;
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    await prisma.product.update({
      where: { id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
        status: 'archived',
      },
    });

    res.status(200).json({
      success: true,
      message: 'Product removed successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getSingleProduct = async (req, res) => {
  try {
    const { productId } = req.body;
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: productInclude,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      product: formatProduct(product),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
