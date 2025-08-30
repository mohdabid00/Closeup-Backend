const Device = require('../models/Device');
const ProximityEvent = require('../models/ProximityEvent');

exports.logEvent = async (req, res) => {
  try {
    const { device_a_uuid, device_b_uuid, distance, timestamp } = req.body || {};
    if (!device_a_uuid || !device_b_uuid) {
      return res.status(400).json({ error: 'device_a_uuid and device_b_uuid are required' });
    }

    // Ensure the requester owns device A (simple authorization)
    const deviceA = await Device.findOne({ device_uuid: device_a_uuid, user_id: req.userId, is_active: true });
    if (!deviceA) return res.status(403).json({ error: 'You do not own device A or it is inactive' });

    const deviceB = await Device.findOne({ device_uuid: device_b_uuid, is_active: true });
    if (!deviceB) return res.status(404).json({ error: 'Device B not found or inactive' });

    const event = await ProximityEvent.create({
      device_a: deviceA._id,
      device_b: deviceB._id,
      distance,
      timestamp: timestamp ? new Date(timestamp) : new Date()
    });

    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ error: 'Failed to log proximity event' });
  }
};

exports.getMyRecent = async (req, res) => {
  try {
    const myDevices = await Device.find({ user_id: req.userId, is_active: true }, { _id: 1 });
    const ids = myDevices.map(d => d._id);
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); // last 7 days

    const events = await ProximityEvent
      .find({
        $or: [{ device_a: { $in: ids } }, { device_b: { $in: ids } }],
        timestamp: { $gte: since }
      })
      .sort({ timestamp: -1 })
      .limit(200)
      .populate('device_a', 'device_uuid device_type')
      .populate('device_b', 'device_uuid device_type');

    res.json(events);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch recent events' });
  }
};