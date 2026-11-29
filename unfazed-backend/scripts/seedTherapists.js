
import mongoose from "mongoose";
import dotenv from "dotenv";
import Therapist from "../src/models/Therapist.js";

dotenv.config();

const therapistUpdates = [
  {
    email: "aanya.demo@example.com",
    name: "Aanya Sharma",
    slug: "aanya-sharma",
    bio: "Aanya's profile focuses on providing a supportive, respectful environment where individuals can explore anxiety, understand stress triggers, and develop healthy coping strategies.",
    qualification: "Professional qualification and certification details to be verified.",
    practiceName: "Unfazed",
  },
  {
    email: "meera.demo@example.com",
    name: "Meera Krishnan",
    slug: "meera-krishnan",
    bio: "Meera's profile focuses on emotional well-being, healthy communication, relationship challenges, and building positive everyday habits.",
    qualification: "Professional qualification and certification details to be verified.",
    practiceName: "Unfazed",
  },
  {
    email: "arjun.demo@example.com",
    name: "Arjun Menon",
    slug: "arjun-menon",
    bio: "Arjun's profile focuses on workplace well-being, managing everyday stress, understanding emotions, and navigating difficult life changes.",
    qualification: "Professional qualification and certification details to be verified.",
    practiceName: "Unfazed",
  },
];

const updateTherapists = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    for (const data of therapistUpdates) {
      const { email, ...updates } = data;

      const result = await Therapist.updateOne(
        { email },
        { $set: updates }
      );

      if (result.matchedCount === 0) {
        console.log(`Profile not found: ${email}`);
      } else {
        console.log(`Updated: ${data.name}`);
      }
    }

    console.log("Therapist profile updates completed.");
  } catch (error) {
    console.error("Update error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

updateTherapists();
