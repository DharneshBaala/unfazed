import mongoose from "mongoose";

const leadSchema = new mongoose.Schema(
  {
    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Therapist",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    message: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    status: {
      type: String,
      enum: ["new", "contacted", "converted", "closed"],
      default: "new",
    },

    source: {
      type: String,
      default: "public_profile",
    },
  },
  { timestamps: true }
);

leadSchema.index({ therapist: 1, createdAt: -1 });

const Lead = mongoose.model("Lead", leadSchema);

export default Lead;