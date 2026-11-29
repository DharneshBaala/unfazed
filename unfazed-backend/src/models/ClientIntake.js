
import mongoose from "mongoose";

const clientIntakeSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
      unique: true,
    },

    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Therapist",
      required: true,
    },

    reasonForSeekingSupport: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    goals: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    relevantBackground: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    preferredSessionType: {
      type: String,
      enum: ["online", "in_person", ""],
      default: "",
    },


    consentGiven: {
      type: Boolean,
      default: false,
    },

    consentAt: {
      type: Date,
      default: null,
    },

    consentVersion: {
      type: String,
      default: "v1",
    },

    status: {
      type: String,
      enum: ["draft", "submitted"],
      default: "draft",
    },
  },
  {
    timestamps: true,
  }
);

const ClientIntake = mongoose.model(
  "ClientIntake",
  clientIntakeSchema
);

export default ClientIntake;
