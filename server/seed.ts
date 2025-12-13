import { db } from "./db";
import { users, services, availability } from "@shared/schema";
import bcrypt from "bcrypt";

async function seed() {
  console.log("Seeding database...");

  const passwordHash = await bcrypt.hash("demo123", 10);

  const [user] = await db.insert(users).values({
    username: "johndoe",
    email: "john@example.com",
    password: passwordHash,
    displayName: "John Doe",
    bio: "With over 10 years of experience in the startup ecosystem, I've helped 50+ companies raise over $100M in funding. My approach is data-driven, practical, and tailored to your specific market conditions. Previously, I was a VP of Operations at TechGiant and a Senior Analyst at FinanceCorp.",
    headline: "Expert Business Strategy for Growing Startups",
    subheadline: "I help founders navigate the complex world of scaling operations and securing funding. Let's build your roadmap to success.",
    skills: ["Strategic Planning", "Financial Analysis", "Market Research", "Fundraising", "Operations"],
    themeColor: "blue",
    socialLinks: { linkedin: "https://linkedin.com", twitter: "https://twitter.com" }
  }).returning();

  console.log("Created user:", user.username);

  await db.insert(services).values([
    {
      userId: user.id,
      name: "Discovery Call",
      description: "Free 15-minute consultation to discuss your needs",
      duration: 15,
      price: 0,
      isActive: true
    },
    {
      userId: user.id,
      name: "Strategy Consultation",
      description: "In-depth 60-minute strategy session with recording and notes",
      duration: 60,
      price: 15000,
      isActive: true
    },
    {
      userId: user.id,
      name: "Initial Assessment",
      description: "30-minute assessment of your current situation",
      duration: 30,
      price: 7500,
      isActive: true
    }
  ]);

  console.log("Created services");

  await db.insert(availability).values([
    { userId: user.id, dayOfWeek: 1, startTime: "09:00", endTime: "17:00", isEnabled: true },
    { userId: user.id, dayOfWeek: 2, startTime: "09:00", endTime: "17:00", isEnabled: true },
    { userId: user.id, dayOfWeek: 3, startTime: "09:00", endTime: "17:00", isEnabled: true },
    { userId: user.id, dayOfWeek: 4, startTime: "09:00", endTime: "17:00", isEnabled: true },
    { userId: user.id, dayOfWeek: 5, startTime: "09:00", endTime: "17:00", isEnabled: true }
  ]);

  console.log("Created availability");
  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Error seeding:", error);
  process.exit(1);
});
