import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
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

    senderType: {
      type: String,
      enum: ["therapist", "client"],
      required: true,
    },

    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    message: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },

    attachments: [
      {
        fileUrl: { type: String },
        fileName: { type: String },
        fileType: { type: String },
      },
    ],

    isRead: {
      type: Boolean,
      default: false,
    },

    readAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

messageSchema.index({ therapist: 1, client: 1, createdAt: 1 });

const Message = mongoose.model("Message", messageSchema);

export default Message;