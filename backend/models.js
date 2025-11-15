import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
}, { versionKey: false });

const LinkSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, index: true },
  url: { type: String, required: true },
  title: { type: String, default: '' },
  visits: { type: Number, default: 0 },
  secretHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, { versionKey: false });

export const User = mongoose.model('User', UserSchema);
export const Link = mongoose.model('Link', LinkSchema);
