import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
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

    packagePurchase: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "ClientPackage",
  default: null,
},

packageSessionDeducted: {
  type: Boolean,
  default: false,
},

    sessionDate: {
      type: Date,
      required: true,
    },

    startTime: {
      type: String,
      required: true,
    },

    endTime: {
      type: String,
      required: true,
    },

    sessionType: {
      type: String,
      enum: ["online", "in-person"],
      required: true,
    },

    status: {
  type: String,
  enum: [
    "pending",
    "confirmed",
    "completed",
    "cancelled",
    "rescheduled",
    "no-show",
  ],
  default: "pending",
},
    meetingLink: {
      type: String,
      default: "",
    },

    location: {
      type: String,
      default: "",
    },

    cancellationReason: {
      type: String,
      default: "",
    },
    reminderSentAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

sessionSchema.index({
  therapist: 1,
  sessionDate: 1,
});

sessionSchema.index({
  client: 1,
  sessionDate: 1,
});

const Session = mongoose.model("Session", sessionSchema);

export default Session;
