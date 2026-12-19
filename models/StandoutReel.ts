import mongoose, { Document, Schema } from "mongoose";

export interface IStandoutReel extends Document {
  title: string;
  instagramEmbedUrl: string;
  category: string;
  featuredPeriod: string;
  displayOrder: number;
  createdAt: Date;
}

const StandoutReelSchema = new Schema<IStandoutReel>(
  {
    title: { type: String, required: true, trim: true },
    instagramEmbedUrl: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    featuredPeriod: { type: String, required: true, trim: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

StandoutReelSchema.index({ displayOrder: 1 });

export const StandoutReel =
  mongoose.models.StandoutReel ||
  mongoose.model<IStandoutReel>("StandoutReel", StandoutReelSchema);
