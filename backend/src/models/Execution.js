import mongoose from "mongoose";

const executionSchema = new mongoose.Schema(
  {
    executionId: { type: String, required: true, unique: true },
    playbook: { type: String, required: true },
    target: { type: String, required: true },
    type: { type: String, enum: ["Scan", "Patch"], required: true },
    status: { type: String, enum: ["Succes", "Echec", "En cours"], default: "En cours" },
    launchedBy: { type: String, required: true },
    startedAt: { type: Date, default: Date.now },
    duration: String,
    log: String
  },
  { timestamps: true }
);

executionSchema.index({ executionId: "text", playbook: "text", target: "text", launchedBy: "text" });

export default mongoose.model("Execution", executionSchema);
