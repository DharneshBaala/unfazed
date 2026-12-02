
import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "../src/config/db.js";
import Therapist from "../src/models/Therapist.js";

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
    await connectDB();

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
    console.error("Therapist update error:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

updateTherapists();
