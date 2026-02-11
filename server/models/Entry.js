import mongoose from 'mongoose';

const entrySchema = new mongoose.Schema({
  title: { type: String, default: '' },
  content: { type: String, required: true },
  date: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export default mongoose.model('Entry', entrySchema);
