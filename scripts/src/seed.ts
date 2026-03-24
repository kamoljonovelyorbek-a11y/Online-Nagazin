import { db, usersTable, categoriesTable, productsTable } from "@workspace/db";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");

  const existingAdmin = await db.select().from(usersTable).where(eq(usersTable.phone, "+998901234567")).limit(1);
  if (existingAdmin.length === 0) {
    const passwordHash = await bcrypt.hash("admin123", 10);
    await db.insert(usersTable).values({
      name: "Admin",
      phone: "+998901234567",
      passwordHash,
      role: "admin",
    });
    console.log("Admin created: phone=+998901234567, password=admin123");
  }

  const existingCategories = await db.select().from(categoriesTable).limit(1);
  if (existingCategories.length === 0) {
    const cats = await db.insert(categoriesTable).values([
      { nameUz: "Telefonlar", nameRu: "Телефоны", nameEn: "Phones", slug: "phones", icon: "Smartphone" },
      { nameUz: "Noutbuklar", nameRu: "Ноутбуки", nameEn: "Laptops", slug: "laptops", icon: "Laptop" },
      { nameUz: "Televizorlar", nameRu: "Телевизоры", nameEn: "TVs", slug: "tvs", icon: "Tv" },
      { nameUz: "Maishiy texnika", nameRu: "Бытовая техника", nameEn: "Home Appliances", slug: "appliances", icon: "Refrigerator" },
      { nameUz: "Planshetlar", nameRu: "Планшеты", nameEn: "Tablets", slug: "tablets", icon: "Tablet" },
    ]).returning();
    console.log("Categories created:", cats.length);

    const phonesCat = cats.find(c => c.slug === "phones")!;
    const laptopsCat = cats.find(c => c.slug === "laptops")!;
    const tvsCat = cats.find(c => c.slug === "tvs")!;
    const appliancesCat = cats.find(c => c.slug === "appliances")!;
    const tabletsCat = cats.find(c => c.slug === "tablets")!;

    await db.insert(productsTable).values([
      {
        nameUz: "Samsung Galaxy S24 Ultra",
        nameRu: "Samsung Galaxy S24 Ultra",
        nameEn: "Samsung Galaxy S24 Ultra",
        descriptionUz: "Eng yangi Samsung Galaxy S24 Ultra - 200MP kamera, S Pen, 5G. Titanium korpus, AI imkoniyatlari.",
        descriptionRu: "Новейший Samsung Galaxy S24 Ultra - камера 200МП, S Pen, 5G. Титановый корпус, возможности AI.",
        descriptionEn: "Latest Samsung Galaxy S24 Ultra - 200MP camera, S Pen, 5G. Titanium body, AI capabilities.",
        price: "18500000",
        installmentAvailable: true,
        installmentMonths: 12,
        installmentRate: "20",
        images: JSON.stringify([
          "https://picsum.photos/seed/samsung1/600/400",
          "https://picsum.photos/seed/samsung2/600/400",
          "https://picsum.photos/seed/samsung3/600/400",
        ]),
        categoryId: phonesCat.id,
        inStock: true,
        featured: true,
      },
      {
        nameUz: "iPhone 15 Pro Max",
        nameRu: "iPhone 15 Pro Max",
        nameEn: "iPhone 15 Pro Max",
        descriptionUz: "Apple iPhone 15 Pro Max - Titanium dizayn, 48MP kamera tizimi, A17 Pro chip, USB-C.",
        descriptionRu: "Apple iPhone 15 Pro Max - Титановый дизайн, система камер 48МП, чип A17 Pro, USB-C.",
        descriptionEn: "Apple iPhone 15 Pro Max - Titanium design, 48MP camera system, A17 Pro chip, USB-C.",
        price: "22000000",
        installmentAvailable: true,
        installmentMonths: 12,
        installmentRate: "20",
        images: JSON.stringify([
          "https://picsum.photos/seed/iphone1/600/400",
          "https://picsum.photos/seed/iphone2/600/400",
        ]),
        categoryId: phonesCat.id,
        inStock: true,
        featured: true,
      },
      {
        nameUz: "Xiaomi Redmi Note 13 Pro",
        nameRu: "Xiaomi Redmi Note 13 Pro",
        nameEn: "Xiaomi Redmi Note 13 Pro",
        descriptionUz: "200MP kamera, 5100mAh batareya, 67W tez zaryadlash. 6.67 dyuymli AMOLED displey.",
        descriptionRu: "Камера 200МП, аккумулятор 5100мАч, быстрая зарядка 67Вт. AMOLED дисплей 6.67 дюйма.",
        descriptionEn: "200MP camera, 5100mAh battery, 67W fast charging. 6.67-inch AMOLED display.",
        price: "5900000",
        installmentAvailable: true,
        installmentMonths: 6,
        installmentRate: "20",
        images: JSON.stringify([
          "https://picsum.photos/seed/xiaomi1/600/400",
          "https://picsum.photos/seed/xiaomi2/600/400",
        ]),
        categoryId: phonesCat.id,
        inStock: true,
        featured: false,
      },
      {
        nameUz: "MacBook Pro M3",
        nameRu: "MacBook Pro M3",
        nameEn: "MacBook Pro M3",
        descriptionUz: "Apple M3 chip bilan MacBook Pro - 16GB RAM, 512GB SSD, Liquid Retina XDR displey.",
        descriptionRu: "MacBook Pro с чипом Apple M3 - 16ГБ RAM, 512ГБ SSD, дисплей Liquid Retina XDR.",
        descriptionEn: "MacBook Pro with Apple M3 chip - 16GB RAM, 512GB SSD, Liquid Retina XDR display.",
        price: "35000000",
        installmentAvailable: true,
        installmentMonths: 12,
        installmentRate: "20",
        images: JSON.stringify([
          "https://picsum.photos/seed/macbook1/600/400",
          "https://picsum.photos/seed/macbook2/600/400",
        ]),
        categoryId: laptopsCat.id,
        inStock: true,
        featured: true,
      },
      {
        nameUz: "Dell XPS 15",
        nameRu: "Dell XPS 15",
        nameEn: "Dell XPS 15",
        descriptionUz: "Intel Core i7-13700H, 16GB RAM, 512GB NVMe SSD, RTX 4060, 15.6\" OLED displey.",
        descriptionRu: "Intel Core i7-13700H, 16ГБ RAM, 512ГБ NVMe SSD, RTX 4060, дисплей OLED 15.6\".",
        descriptionEn: "Intel Core i7-13700H, 16GB RAM, 512GB NVMe SSD, RTX 4060, 15.6\" OLED display.",
        price: "28000000",
        installmentAvailable: true,
        installmentMonths: 12,
        installmentRate: "20",
        images: JSON.stringify([
          "https://picsum.photos/seed/dell1/600/400",
          "https://picsum.photos/seed/dell2/600/400",
        ]),
        categoryId: laptopsCat.id,
        inStock: true,
        featured: false,
      },
      {
        nameUz: "Samsung Neo QLED 65\" 4K",
        nameRu: "Samsung Neo QLED 65\" 4K",
        nameEn: "Samsung Neo QLED 65\" 4K",
        descriptionUz: "65 dyuymli Neo QLED 4K Smart TV - 120Hz, HDR10+, Quantum Processor 4K, Game Mode.",
        descriptionRu: "Neo QLED 4K Smart TV 65\" - 120Гц, HDR10+, Quantum Processor 4K, Game Mode.",
        descriptionEn: "65\" Neo QLED 4K Smart TV - 120Hz, HDR10+, Quantum Processor 4K, Game Mode.",
        price: "24000000",
        installmentAvailable: true,
        installmentMonths: 12,
        installmentRate: "20",
        images: JSON.stringify([
          "https://picsum.photos/seed/samsung-tv1/600/400",
          "https://picsum.photos/seed/samsung-tv2/600/400",
        ]),
        categoryId: tvsCat.id,
        inStock: true,
        featured: true,
      },
      {
        nameUz: "Samsung Side-by-Side Muzlatgich",
        nameRu: "Samsung Side-by-Side Холодильник",
        nameEn: "Samsung Side-by-Side Refrigerator",
        descriptionUz: "636L Side-by-Side muzlatgich - No Frost, Wi-Fi nazorat, energiya tejovchi A++ sinf.",
        descriptionRu: "Холодильник Side-by-Side 636л - No Frost, управление Wi-Fi, энергосберегающий класс A++.",
        descriptionEn: "636L Side-by-Side refrigerator - No Frost, Wi-Fi control, energy-saving A++ class.",
        price: "15000000",
        installmentAvailable: true,
        installmentMonths: 12,
        installmentRate: "20",
        images: JSON.stringify([
          "https://picsum.photos/seed/fridge1/600/400",
          "https://picsum.photos/seed/fridge2/600/400",
        ]),
        categoryId: appliancesCat.id,
        inStock: true,
        featured: false,
      },
      {
        nameUz: "iPad Pro 12.9\" M2",
        nameRu: "iPad Pro 12.9\" M2",
        nameEn: "iPad Pro 12.9\" M2",
        descriptionUz: "Apple iPad Pro 12.9\" M2 chip - Liquid Retina XDR displey, Wi-Fi 6E, 256GB.",
        descriptionRu: "Apple iPad Pro 12.9\" чип M2 - дисплей Liquid Retina XDR, Wi-Fi 6E, 256ГБ.",
        descriptionEn: "Apple iPad Pro 12.9\" M2 chip - Liquid Retina XDR display, Wi-Fi 6E, 256GB.",
        price: "16500000",
        installmentAvailable: true,
        installmentMonths: 12,
        installmentRate: "20",
        images: JSON.stringify([
          "https://picsum.photos/seed/ipad1/600/400",
          "https://picsum.photos/seed/ipad2/600/400",
        ]),
        categoryId: tabletsCat.id,
        inStock: true,
        featured: true,
      },
    ]);
    console.log("Sample products created");
  }

  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
