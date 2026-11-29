import mongoose from "mongoose";

const consentSchema = new mongoose.Schema(
  {
    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Therapist",
      required: true,
    },

    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },

    consentType: {
      type: String,
      enum: [
        "treatment",
        "privacy_policy",
        "terms",
        "telehealth",
        "data_processing",
      ],
      required: true,
    },

    documentVersion: {
      type: String,
      required: true,
    },

    isAccepted: {
      type: Boolean,
      default: false,
    },

    acceptedAt: {
      type: Date,
    },

    revokedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

consentSchema.index({ therapist: 1, client: 1, consentType: 1 });

const Consent = mongoose.model("Consent", consentSchema);

export default Consent;