import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    message: { type: String, required: true },
    level: { type: String, enum: ["info", "success", "warning", "error"], default: "info" },
    read: { type: Boolean, default: false },
    targetRole: { type: String, enum: ["Tous", "Administrateur", "Operateur", "Auditeur"], default: "Tous" }
  },
  { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);
