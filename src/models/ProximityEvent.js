const mongoose = require('mongoose');

const ProximityEventSchema = new mongoose.Schema({
  device_a: { type: mongoose.Schema.Types.ObjectId, ref: 'Device', required: true, index: true },
  device_b: { type: mongoose.Schema.Types.ObjectId, ref: 'Device', required: true, index: true },
  distance: { type: Number }, // optional (meters) if estimated from RSSI
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('ProximityEvent', ProximityEventSchema);