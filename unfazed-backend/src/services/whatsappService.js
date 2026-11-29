
export const sendWhatsAppMessage = async ({
  phoneNumber,
  message,
}) => {
  try {
    if (!phoneNumber || !message) {
      throw new Error("Phone number and message are required");
    }

    // WhatsApp API integration will be added later.
    console.log("WhatsApp notification prepared:", {
      phoneNumber,
      message,
    });

    return {
      success: true,
      message: "WhatsApp notification prepared successfully",
      provider: "stub",
    };
  } catch (error) {
    console.error("WhatsApp service error:", error);

    return {
      success: false,
      message: error.message,
    };
  }
};
