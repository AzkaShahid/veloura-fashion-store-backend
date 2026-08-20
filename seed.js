import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});
const reviews = [
  {
    productId: 1,
    rating: 5,
    comment:
      "Beautiful quality and exactly as shown in the pictures.",
    verifiedPurchase: false,
  },
  {
    productId: 1,
    rating: 4,
    comment:
      "Really nice product. The quality feels premium.",
    verifiedPurchase: false,
  },
  {
    productId: 2,
    rating: 5,
    comment:
      "Absolutely love it!",
    verifiedPurchase: false,
  },
];
const products = [
  {
    id: 1,
    name: "Satin Evening Dress",
    category: "Women",
    price: 89.99,
    image: "/products/dress.png",
    description:
      "A timeless satin dress designed with an elegant silhouette for effortless evening style.",
  },
  {
    id: 2,
    name: "Classic Oversized Blazer",
    category: "Women",
    price: 119.99,
    image: "/products/blazer.jpg",
    description:
      "A refined oversized blazer that brings effortless structure to any look.",
  },
  {
    id: 3,
    name: "Minimal Leather Sneakers",
    category: "Shoes",
    price: 99.99,
    image: "/products/sneakers.jpg",
    description:
      "Clean, versatile leather sneakers designed for everyday comfort and style.",
  },
  {
    id: 4,
    name: "Structured Leather Bag",
    category: "Bags",
    price: 129.99,
    image: "/products/bag.jpg",
    description:
      "A structured leather bag with a timeless design made for everyday elegance.",
  },
];

async function main() {
  console.log("🌱 Seeding Veloura database...");

  const user = await prisma.user.upsert({
  where: {
    email: "demo@veloura.com",
  },
  update: {
    name: "Veloura Customer",
  },
  create: {
    name: "Veloura Customer",
    email: "demo@veloura.com",
    password: "temporary-password",
  },
});

  // Create categories
  const categoryNames = [...new Set(products.map((product) => product.category))];

  const categories = {};

for (const name of categoryNames) {
  const slug = name.toLowerCase();

  const category = await prisma.category.upsert({
    where: {
      slug,
    },
    update: {
      name,
    },
    create: {
      name,
      slug,
    },
  });

  categories[name] = category;
}

  // Create products
  for (const product of products) {
    await prisma.product.upsert({
      where: {
        id: product.id,
      },
      update: {
        name: product.name,
        price: product.price,
        image: product.image,
        description: product.description,
        categoryId: categories[product.category].id,
      },
      create: {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        description: product.description,
        categoryId: categories[product.category].id,
      },
    });
  }
for (const review of reviews) {
  await prisma.review.upsert({
    where: {
      productId_comment: {
        productId: review.productId,
        comment: review.comment,
      },
    },
    update: {
      rating: review.rating,
      verifiedPurchase: review.verifiedPurchase,
      userId: user.id,
    },
    create: {
      rating: review.rating,
      comment: review.comment,
      verifiedPurchase: review.verifiedPurchase,
      userId: user.id,
      productId: review.productId,
    },
  });
}
  console.log("✅ Veloura products seeded successfully!");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });