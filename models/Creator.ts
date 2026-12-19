import mongoose, { Document, Schema } from "mongoose";

export interface ICreator extends Document {
  name: string;
  instagramHandle: string;
  niche: string[];
  payoutRatePaise: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CreatorSchema = new Schema<ICreator>(
  {
    name: { type: String, required: true, trim: true },
    instagramHandle: { type: String, required: true, trim: true },
    niche: { type: [String], default: [] },
    payoutRatePaise: { type: Number, required: true, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

CreatorSchema.index({ isActive: 1 });

export const Creator = mongoose.models.Creator || mongoose.model<ICreator>("Creator", CreatorSchema);
