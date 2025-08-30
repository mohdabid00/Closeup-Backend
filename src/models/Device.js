const mongoose = require('mongoose');

const PermissionChangeSchema = new mongoose.Schema({
  permission: { type: String, enum: ['location_permission', 'bluetooth_enabled'], required: true },
  from: { type: String },
  to: { type: String },
  changed_at: { type: Date, default: Date.now }
}, { _id: false });

const DeviceSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  device_uuid: { type: String, required: true, unique: true, index: true },
  device_type: { type: String, enum: ['Android', 'iOS'], required: true },
  os_version: { type: String },
  app_version: { type: String },

  bluetooth_enabled: { type: Boolean, default: false },
  location_permission: { type: String, enum: ['denied', 'foreground', 'background'], default: 'denied' },

  last_known_location: {
    lat: { type: Number },
    lng: { type: Number },
    updated_at: { type: Date }
  },

  last_seen: { type: Date, default: Date.now },
  is_active: { type: Boolean, default: true },

  permission_history: [PermissionChangeSchema]
}, { timestamps: true });

module.exports = mongoose.model('Device', DeviceSchema);