const imageBaseUrl =
  process.env.SEED_IMAGE_BASE_URL ||
  `http://localhost:${process.env.PORT || 4000}/test-images`;

const image = (...files) => files.map((file) => `${imageBaseUrl}/${file}`);

export const testProducts = [
  {
    name: "Women's Casual Cotton Blouse",
    description:
      'A polished everyday blouse with a soft handfeel, clean neckline, and easy drape for desk-to-dinner styling.',
    price: 100,
    image: image('p_img1.png'),
    category: 'Women',
    subCategory: 'Topwear',
    sizes: ['S', 'M', 'L'],
    date: 1716634345448,
    bestseller: true,
  },
  {
    name: "Men's Classic Crew Neck T-shirt",
    description:
      'A pure cotton crew neck tee with a structured fit, made for layering or wearing solo through everyday plans.',
    price: 200,
    image: image('p_img2_1.png', 'p_img2_2.png', 'p_img2_3.png', 'p_img2_4.png'),
    category: 'Men',
    subCategory: 'Topwear',
    sizes: ['M', 'L', 'XL'],
    date: 1716621345448,
    bestseller: true,
  },
  {
    name: "Girls' Playful Printed Tee",
    description:
      'A soft printed tee with an easy silhouette for school days, playtime, and weekend outings.',
    price: 220,
    image: image('p_img3.png'),
    category: 'Kids',
    subCategory: 'Topwear',
    sizes: ['S', 'L', 'XL'],
    date: 1716234545448,
    bestseller: true,
  },
  {
    name: "Men's Everyday Essentials Tee",
    description:
      'A breathable essential tee with a clean cut and comfortable finish for relaxed daily wear.',
    price: 110,
    image: image('p_img4.png'),
    category: 'Men',
    subCategory: 'Topwear',
    sizes: ['S', 'M', 'XXL'],
    date: 1716621345448,
    bestseller: true,
  },
  {
    name: "Women's Elegant Draped Top",
    description:
      'A refined draped top designed to pair easily with denim, trousers, or layered occasion looks.',
    price: 130,
    image: image('p_img5.png'),
    category: 'Women',
    subCategory: 'Topwear',
    sizes: ['M', 'L', 'XL'],
    date: 1716622345448,
    bestseller: true,
  },
  {
    name: "Kids' Everyday Cotton Tee",
    description:
      'A comfortable cotton tee made for active days, soft layering, and easy washing.',
    price: 140,
    image: image('p_img6.png'),
    category: 'Kids',
    subCategory: 'Topwear',
    sizes: ['S', 'M', 'L'],
    date: 1716623423448,
    bestseller: false,
  },
  {
    name: "Men's Tapered Flat-Front Trousers",
    description:
      'Tailored flat-front trousers with a tapered leg for sharp weekday dressing and smart casual plans.',
    price: 190,
    image: image('p_img7.png'),
    category: 'Men',
    subCategory: 'Bottomwear',
    sizes: ['S', 'L', 'XL'],
    date: 1716621542448,
    bestseller: false,
  },
  {
    name: "Men's Relaxed Cotton Tee",
    description:
      'A relaxed cotton tee with a soft finish and versatile styling for everyday rotations.',
    price: 140,
    image: image('p_img8.png'),
    category: 'Men',
    subCategory: 'Topwear',
    sizes: ['S', 'M', 'L', 'XL'],
    date: 1716622345448,
    bestseller: false,
  },
  {
    name: "Girls' Soft Jersey Top",
    description:
      'A light jersey top with a comfortable fit for school, travel, and weekend wear.',
    price: 100,
    image: image('p_img9.png'),
    category: 'Kids',
    subCategory: 'Topwear',
    sizes: ['M', 'L', 'XL'],
    date: 1716621235448,
    bestseller: false,
  },
  {
    name: "Men's Slim Everyday Trousers",
    description:
      'A neat slim trouser with easy movement and a clean front for workdays or polished weekends.',
    price: 110,
    image: image('p_img10.png'),
    category: 'Men',
    subCategory: 'Bottomwear',
    sizes: ['S', 'L', 'XL'],
    date: 1716622235448,
    bestseller: false,
  },
  {
    name: "Women's Quilted Barn Jacket",
    description:
      'A lightly quilted jacket with practical pockets and a modern fit for cooler everyday layering.',
    price: 320,
    image: image('p_img51.png'),
    category: 'Women',
    subCategory: 'Winterwear',
    sizes: ['S', 'M', 'L', 'XL'],
    date: 1716667345448,
    bestseller: true,
  },
  {
    name: "Men's Sherpa-Lined Trucker Jacket",
    description:
      'A rugged denim trucker jacket with warm sherpa lining for cold mornings and casual evenings.',
    price: 350,
    image: image('p_img52.png'),
    category: 'Men',
    subCategory: 'Winterwear',
    sizes: ['S', 'M', 'L', 'XL'],
    date: 1716668445448,
    bestseller: true,
  },
];
