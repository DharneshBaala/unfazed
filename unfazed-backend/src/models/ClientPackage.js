import mongoose from "mongoose";

const clientPackageSchema = new mongoose.Schema(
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

    package: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Package",
      required: true,
    },

    
    payment: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Payment",
  unique: true,
  sparse: true,
},

    sessionsTotal: {
      type: Number,
      required: true,
      min: 1,
    },

    sessionsUsed: {
      type: Number,
      default: 0,
      min: 0,
    },

    purchaseDate: {
      type: Date,
      default: Date.now,
    },

    expiryDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["active", "completed", "expired", "cancelled"],
      default: "active",
    },
  },
  { timestamps: true }
);

clientPackageSchema.index({ therapist: 1, client: 1 });

const ClientPackage = mongoose.model(
  "ClientPackage",
  clientPackageSchema
);

export default ClientPackage;