import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const id = Schema.Types.ObjectId;

export const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
}, { timestamps: true }));

export const Monitor = model('Monitor', new Schema({
  userId: { type: id, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  url: { type: String, required: true },
  method: { type: String, enum: ['GET', 'HEAD'], default: 'GET' },
  interval: { type: Number, default: 60, min: 30, max: 3600 },
  status: { type: String, enum: ['PENDING', 'UP', 'DOWN'], default: 'PENDING' },
  isActive: { type: Boolean, default: true },
  nextCheckAt: { type: Date, default: Date.now },
  lastCheckedAt: Date,
  lastResponseTime: Number,
  recoveredAt: Date,
}, { timestamps: true }).index({ isActive: 1, nextCheckAt: 1 }));

export const CheckResult = model('CheckResult', new Schema({
  monitorId: { type: id, ref: 'Monitor', required: true },
  status: { type: String, enum: ['UP', 'DOWN'], required: true },
  statusCode: Number,
  responseTime: Number,
  error: String,
  checkedAt: { type: Date, default: Date.now, expires: '30d' },
}).index({ monitorId: 1, checkedAt: -1 }));
