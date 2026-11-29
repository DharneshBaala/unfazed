import mongoose from "mongoose";

const sessionNoteSchema = new mongoose.Schema(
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

    session: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
    },

    noteType: {
      type: String,
      enum: ["SOAP", "General"],
      default: "SOAP",
    },

    subjective: {
      type: String,
      default: "",
    },

    objective: {
      type: String,
      default: "",
    },

    assessment: {
      type: String,
      default: "",
    },

    plan: {
      type: String,
      default: "",
    },

    generalNote: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["draft", "completed"],
      default: "draft",
    },

    isConfidential: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

sessionNoteSchema.index({
  therapist: 1,
  client: 1,
  createdAt: -1,
});

const SessionNote = mongoose.model(
  "SessionNote",
  sessionNoteSchema
);

export default SessionNote;