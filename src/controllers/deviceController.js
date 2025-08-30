const Device = require('../models/Device');

// Helper to record permission history changes
function computePermissionChanges(oldDoc, updates) {
  const changes = [];
  if (typeof updates.bluetooth_enabled === 'boolean' && updates.bluetooth_enabled !== oldDoc.bluetooth_enabled) {
    changes.push({
      permission: 'bluetooth_enabled',
      from: String(oldDoc.bluetooth_enabled),
      to: String(updates.bluetooth_enabled)
    });
  }
  if (typeof updates.location_permission === 'string' && updates.location_permission !== oldDoc.location_permission) {
    changes.push({
      permission: 'location_permission',
      from: oldDoc.location_permission,
      to: updates.location_permission
    });
  }
  return changes.map(c => ({ ...c, changed_at: new Date() }));
}

exports.registerDevice = async (req, res) => {
  try {
    const { device_uuid, device_type, os_version, app_version, bluetooth_enabled, location_permission, last_known_location } = req.body || {};
    if (!device_uuid || !device_type) {
      return res.status(400).json({ error: 'device_uuid and device_type are required' });
    }

    const exists = await Device.findOne({ device_uuid });
    if (exists) return res.status(409).json({ error: 'Device already registered' });

    const device = await Device.create({
      user_id: req.userId,
      device_uuid,
      device_type,
      os_version,
      app_version,
      bluetooth_enabled: Boolean(bluetooth_enabled),
      location_permission: location_permission || 'denied',
      last_known_location: last_known_location?.lat && last_known_location?.lng
        ? { ...last_known_location, updated_at: new Date() }
        : undefined,
      last_seen: new Date()
    });

    res.status(201).json(device);
  } catch (err) {
    res.status(500).json({ error: 'Failed to register device' });
  }
};

exports.getMyDevices = async (req, res) => {
  try {
    const devices = await Device.find({ user_id: req.userId, is_active: true }).sort({ updatedAt: -1 });
    res.json(devices);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch devices' });
  }
};

exports.updateDevice = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };

    const device = await Device.findOne({ _id: id, user_id: req.userId, is_active: true });
    if (!device) return res.status(404).json({ error: 'Device not found' });

    const history = computePermissionChanges(device, updates);
    if (updates.last_known_location?.lat && updates.last_known_location?.lng) {
      updates.last_known_location.updated_at = new Date();
    }
    updates.last_seen = new Date();

    const updated = await Device.findByIdAndUpdate(
      id,
      {
        $set: updates,
        ...(history.length ? { $push: { permission_history: { $each: history } } } : {})
      },
      { new: true }
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update device' });
  }
};

exports.deleteDevice = async (req, res) => {
  try {
    const { id } = req.params;
    const device = await Device.findOneAndUpdate(
      { _id: id, user_id: req.userId, is_active: true },
      { $set: { is_active: false } },
      { new: true }
    );
    if (!device) return res.status(404).json({ error: 'Device not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete device' });
  }
};

exports.stats = async (req, res) => {
  try {
    const activeToday = await Device.countDocuments({
      user_id: req.userId,
      is_active: true,
      last_seen: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    });
    res.json({ activeToday });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
};