import mongoose, { Document, Schema } from "mongoose";

export type ContactMessageStatus = "unread" | "contacted" | "archived";

export interface IContactMessage extends Document {
  businessName: string;
  contactName: string;
  phone: string;
  email: string;
  message: string;
  status: ContactMessageStatus;
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ContactMessageSchema = new Schema<IContactMessage>(
  {
    businessName: { type: String, required: true, trim: true },
    contactName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["unread", "contacted", "archived"],
      default: "unread",
      required: true,
    },
    adminNotes: { type: String, trim: true },
  },
  { timestamps: true }
);

ContactMessageSchema.index({ status: 1 });
ContactMessageSchema.index({ createdAt: -1 });

export const ContactMessage =
  mongoose.models.ContactMessage ||
  mongoose.model<IContactMessage>("ContactMessage", ContactMessageSchema);
export { ContactMessageStatus };
