import mongoose from 'mongoose';

const WeatherSchema = new mongoose.Schema({
  location: { type: String, required: true },          // original display name
  locationNormalized: { type: String, required: true },// normalized canonical name
  temperature: { type: Number, required: true },
  humidity: { type: Number },
  country: {type:String},
  pressure: { type: Number },
  saveType: { type: String, enum: ['auto', 'manual'], default: 'auto' },
  recordedAt: { type: Date, default: Date.now },
});

export default mongoose.model('Weather', WeatherSchema);
