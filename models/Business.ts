import mongoose, { Document, Schema } from "mongoose";

export interface IBusiness extends Document {
  businessName: string;
  contactName: string;
  phone: string;
  email?: string;
  instagramHandle?: string;
  city: string;
  createdAt: Date;
  updatedAt: Date;
}

const BusinessSchema = new Schema<IBusiness>(
  {
    businessName: { type: String, required: true, trim: true },
    contactName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    instagramHandle: { type: String, trim: true },
    city: { type: String, default: "Bhubaneswar" },
  },
  { timestamps: true }
);

BusinessSchema.index({ phone: 1 });

export const Business = mongoose.models.Business || mongoose.model<IBusiness>("Business", BusinessSchema);
