import 'dotenv/config';
import prisma from '../config/prisma.js';
import { testProducts } from '../data/testProducts.js';

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

const moneyToMinor = (value) => Math.round(Number(value || 0) * 100);

const upsertCategory = async (category, subCategory) => {
  const parent = await prisma.category.upsert({
    where: { slug: slugify(category) },
    update: {
      name: category,
      active: true,
      isDeleted: false,
      deletedAt: null,
    },
    create: {
      name: category,
      slug: slugify(category),
      active: true,
    },
  });

  return prisma.category.upsert({
    where: { slug: slugify(`${category}-${subCategory}`) },
    update: {
      name: subCategory,
      parentId: parent.id,
      active: true,
      isDeleted: false,
      deletedAt: null,
    },
    create: {
      name: subCategory,
      slug: slugify(`${category}-${subCategory}`),
      parentId: parent.id,
      active: true,
    },
  });
};

const seedProducts = async () => {
  const productTitles = testProducts.map((product) => product.name);

  await prisma.product.deleteMany({
    where: {
      title: {
        in: productTitles,
      },
    },
  });

  let seededCount = 0;

  for (const product of testProducts) {
    const category = await upsertCategory(product.category, product.subCategory);
    const slug = slugify(product.name);

    await prisma.product.create({
      data: {
        title: product.name,
        slug,
        description: product.description,
        brand: 'Vastra',
        categoryId: category.id,
        status: 'active',
        gender: product.category,
        tags: [product.subCategory],
        bestseller: product.bestseller,
        seoTitle: product.name,
        seoDescription: product.description,
        createdAt: new Date(product.date),
        mediaAssets: {
          create: product.image.map((url, index) => ({
            url,
            alt: product.name,
            type: 'image',
            sortOrder: index,
            ownerType: 'Product',
          })),
        },
        variants: {
          create: product.sizes.map((size) => ({
            sku: `${slug}-${slugify(size)}`.toUpperCase(),
            size,
            priceMinor: moneyToMinor(product.price),
            mrpMinor: moneyToMinor(product.price),
            currency: 'INR',
            status: 'active',
          })),
        },
      },
    });

    seededCount += 1;
  }

  console.log(`Seeded ${seededCount} test products.`);
  await prisma.$disconnect();
};

seedProducts().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});
