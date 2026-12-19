import mongoose, { Document, Schema } from "mongoose";

export type OrderStatus =
  | "new"
  | "confirmed"
  | "paid"
  | "draft"
  | "approved"
  | "live"
  | "settled"
  | "cancelled";

export interface IOrderStatusHistory {
  status: OrderStatus;
  timestamp: Date;
  notes?: string;
  updatedBy: string;
}

export interface IPackageSnapshot {
  name: string;
  deliverables: string[];
  pricePaise: number;
}

export interface IOrder extends Document {
  orderNumber: string;
  creatorId?: mongoose.Types.ObjectId;
  businessId: mongoose.Types.ObjectId;
  packageSnapshot: IPackageSnapshot;
  status: OrderStatus;
  statusHistory: IOrderStatusHistory[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderStatusHistorySchema = new Schema<IOrderStatusHistory>(
  {
    status: {
      type: String,
      enum: ["new", "confirmed", "paid", "draft", "approved", "live", "settled", "cancelled"],
      required: true,
    },
    timestamp: { type: Date, default: Date.now },
    notes: { type: String, trim: true },
    updatedBy: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const PackageSnapshotSchema = new Schema<IPackageSnapshot>(
  {
    name: { type: String, required: true, trim: true },
    deliverables: { type: [String], default: [] },
    pricePaise: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, trim: true },
    creatorId: { type: Schema.Types.ObjectId, ref: "Creator" },
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true },
    packageSnapshot: { type: PackageSnapshotSchema, required: true },
    status: {
      type: String,
      enum: ["new", "confirmed", "paid", "draft", "approved", "live", "settled", "cancelled"],
      default: "new",
      required: true,
    },
    statusHistory: { type: [OrderStatusHistorySchema], default: [] },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

OrderSchema.index({ orderNumber: 1 }, { unique: true });
OrderSchema.index({ creatorId: 1 });
OrderSchema.index({ businessId: 1 });
OrderSchema.index({ status: 1 });

export const Order = mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);
export { OrderStatus };
