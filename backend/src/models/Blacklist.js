import mongoose from "mongoose";

const blacklistSchema = new mongoose.Schema(
  {
    patchId: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    reason: { type: String, required: true },
    description: String,
    addedBy: { type: String, required: true },
    impactedMachines: { type: Number, default: 0 }
  },
  { timestamps: true }
);

blacklistSchema.index({ patchId: "text", title: "text", reason: "text" });

export default mongoose.model("Blacklist", blacklistSchema);
