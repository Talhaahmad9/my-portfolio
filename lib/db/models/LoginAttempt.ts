import "server-only";
import mongoose, { Model, Schema } from "mongoose";

export interface ILoginAttempt {
  _id: string; // keyed hash, so there can only be one counter per key
  count: number;
  expiresAt: Date;
}

const LoginAttemptSchema = new Schema<ILoginAttempt>(
  {
    _id: { type: String, required: true },
    count: { type: Number, required: true },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false, autoIndex: false }
);

LoginAttemptSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const LoginAttemptModel: Model<ILoginAttempt> =
  (mongoose.models.LoginAttempt as Model<ILoginAttempt>) ??
  mongoose.model<ILoginAttempt>("LoginAttempt", LoginAttemptSchema);
