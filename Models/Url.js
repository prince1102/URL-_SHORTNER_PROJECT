// ===== Models/Url.js =====
// MongoDB schema for URL data

import mongoose from "mongoose";

const urlSchema = new mongoose.Schema(
  {
    shortCode: { type: String, required: true, unique: true, index: true }, // Unique short code
    longUrl: { type: String, required: true }, // Original URL
    clicks: { type: Number, default: 0 }, // Click count
    expiresAt: { type: Date, required: true }, // Expiry date
  },
  { timestamps: true }
); // createdAt aur updatedAt auto add

export const Url = mongoose.model("Url", urlSchema);
