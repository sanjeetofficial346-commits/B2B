import { connectDB } from "@/lib/db";
import { Creator } from "@/models/Creator";
import { StandoutReel } from "@/models/StandoutReel";

async function seed() {
  await connectDB();
  console.log("Connected to MongoDB");

  await Creator.deleteMany({});
  await StandoutReel.deleteMany({});
  console.log("Cleared existing data");

  const creators = [
    {
      name: "Priya Sharma",
      instagramHandle: "@priya.reels.bbsr",
      niche: ["Cafe", "Food", "Lifestyle"],
      payoutRatePaise: 350000,
      isActive: true,
    },
    {
      name: "Rohan Das",
      instagramHandle: "@rohan.creates",
      niche: ["Boutique", "Fashion", "Lifestyle"],
      payoutRatePaise: 400000,
      isActive: true,
    },
    {
      name: "Anita Patnaik",
      instagramHandle: "@anita.eats",
      niche: ["Cafe", "Food", "Street Food"],
      payoutRatePaise: 300000,
      isActive: true,
    },
    {
      name: "Suresh Mohanty",
      instagramHandle: "@suresh.style",
      niche: ["Boutique", "Ethnic Wear", "Accessories"],
      payoutRatePaise: 450000,
      isActive: true,
    },
  ];

  const createdCreators = await Creator.insertMany(creators);
  console.log(`Seeded ${createdCreators.length} creators`);

  const reels = [
    {
      title: "Café Mocha Bhubaneswar Launch Reel",
      instagramEmbedUrl: "https://www.instagram.com/reel/ABC123/embed",
      category: "Cafe",
      featuredPeriod: "Week 4, June 2026",
      displayOrder: 1,
    },
    {
      title: "Chic Boutique Summer Collection",
      instagramEmbedUrl: "https://www.instagram.com/reel/DEF456/embed",
      category: "Boutique",
      featuredPeriod: "Week 4, June 2026",
      displayOrder: 2,
    },
    {
      title: "Street Food Delights at Bapuji Nagar",
      instagramEmbedUrl: "https://www.instagram.com/reel/GHI789/embed",
      category: "Cafe",
      featuredPeriod: "Week 3, June 2026",
      displayOrder: 3,
    },
    {
      title: "Handloom Heritage - Sambalpuri Showcase",
      instagramEmbedUrl: "https://www.instagram.com/reel/JKL012/embed",
      category: "Boutique",
      featuredPeriod: "Week 3, June 2026",
      displayOrder: 4,
    },
  ];

  const createdReels = await StandoutReel.insertMany(reels);
  console.log(`Seeded ${createdReels.length} standout reels`);

  console.log("Seeding completed successfully!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
