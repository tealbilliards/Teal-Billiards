import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, ProductCategory, PoolTableStatus } from "@prisma/client";
import bcrypt from "bcrypt";

const adapter = new PrismaPg(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // ─── Admin User ───────────────────────────────────────────────────────────
  const hashedPassword = await bcrypt.hash("admin123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@tealbilliards.com" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@tealbilliards.com",
      password: hashedPassword,
    },
  });

  console.log(`Created admin: ${admin.email}`);

  // ─── Pool Tables ──────────────────────────────────────────────────────────
  const tableData = Array.from({ length: 13 }, (_, i) => ({
    number: i + 1,
    name: `Table ${i + 1}`,
    status: PoolTableStatus.AVAILABLE,
    hourlyRate: 10000,
  }));

  for (const table of tableData) {
    await prisma.poolTable.upsert({
      where: { number: table.number },
      update: { hourlyRate: 10000 },
      create: table,
    });
  }

  console.log("Created 13 pool tables.");

  // ─── Products ─────────────────────────────────────────────────────────────
  const products = [
    { name: "Table Time",    category: ProductCategory.TABLE_TIME, price: 10000 },
    { name: "Water",         category: ProductCategory.DRINKS,     price: 500   },
    { name: "Soda",          category: ProductCategory.DRINKS,     price: 750   },
    { name: "Coffee",        category: ProductCategory.DRINKS,     price: 1000  },
    { name: "Juice",         category: ProductCategory.DRINKS,     price: 1000  },
    { name: "Energy Drink",  category: ProductCategory.DRINKS,     price: 1500  },
    { name: "Chips",         category: ProductCategory.SNACKS,     price: 500   },
    { name: "Candy",         category: ProductCategory.SNACKS,     price: 250   },
    { name: "Sandwich",      category: ProductCategory.SNACKS,     price: 2500  },
    { name: "Nuts",          category: ProductCategory.SNACKS,     price: 750   },
    { name: "Chocolate",     category: ProductCategory.SNACKS,     price: 1000  },
    { name: "Other Item",    category: ProductCategory.OTHER,      price: 0     },
  ];

  for (const product of products) {
    const existing = await prisma.product.findFirst({ where: { name: product.name } });
    if (!existing) {
      await prisma.product.create({
        data: {
          name: product.name,
          category: product.category,
          price: product.price,
          isActive: true,
        },
      });
    }
  }

  console.log("Created sample products.");
  console.log("Seeding complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
