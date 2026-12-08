const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');

const STATUS_SEQUENCE = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const generateTrackingId = () => {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `SP${Date.now()}${randomDigits}`;
};

const bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;

    if (!originHubId) {
      return res.status(400).json({
        success: false,
        message: 'originHubId is required',
      });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub does not exist or is not operational',
      });
    }

    // Calculate charge on server; ignore any client-supplied charge
    let charge = 50 + 20 * weightKg;
    if (serviceType === 'express') {
      charge = charge * 1.5;
    }
    charge = Math.round(charge);

    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge,
      status: 'booked',
    });

    const customer = await Customer.findById(req.user.id).select('email').lean();

    // Emit async notification event without blocking the 201 response
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : 'unknown',
    });

    return res.status(201).json({
      success: true,
      data: parcel,
    });
  } catch (error) {
    next(error);
  }
};

const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      data: parcels,
    });
  } catch (error) {
    next(error);
  }
};

const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this parcel',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only booked parcels can be cancelled',
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      data: parcel,
    });
  } catch (error) {
    next(error);
  }
};

const updateParcelStatus = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    const currentIndex = STATUS_SEQUENCE.indexOf(parcel.status);

    if (currentIndex === -1 || currentIndex === STATUS_SEQUENCE.length - 1) {
      return res.status(400).json({
        success: false,
        message: `Cannot update status from '${parcel.status}'`,
      });
    }

    const nextStatus = STATUS_SEQUENCE[currentIndex + 1];

    if (req.body && req.body.status && req.body.status !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition. Only '${nextStatus}' is allowed next`,
      });
    }

    parcel.status = nextStatus;
    await parcel.save();

    return res.status(200).json({
      success: true,
      data: parcel,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
