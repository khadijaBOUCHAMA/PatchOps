import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    user: { type: String, required: true },
    action: { type: String, required: true },
    object: { type: String, required: true },
    detail: String,
    ip: String
  },
  { timestamps: true }
);

auditLogSchema.index({ user: "text", action: "text", object: "text", detail: "text" });

export default mongoose.model("AuditLog", auditLogSchema);
