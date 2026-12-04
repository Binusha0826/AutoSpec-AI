
import mongoose, { Schema, Model } from "mongoose";

export type MaintenanceType =
  | "service"
  | "revenue_license"
  | "insurance"
  | "emission_test";

export interface IMaintenance {
  userId: mongoose.Types.ObjectId;
  vehicle: string;
  type: MaintenanceType;
  title: string;
  lastDate?: Date;
  dueDate: Date;
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const MaintenanceSchema = new Schema<IMaintenance>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    vehicle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    type: {
      type: String,
      enum: [
        "service",
        "revenue_license",
        "insurance",
        "emission_test",
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    lastDate: {
      type: Date,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
  }
);

MaintenanceSchema.index({ userId: 1, dueDate: 1 });

const Maintenance: Model<IMaintenance> =
  mongoose.models.Maintenance ||
  mongoose.model<IMaintenance>("Maintenance", MaintenanceSchema);

export default Maintenance;
