import {
  listDeliveries,
  updateDeliveryByOrderId,
} from '../models/deliveryModel.js';

const ALLOWED_DELIVERY_STATUSES = [
  'processing',
  'dispatched',
  'in_transit',
  'delivered',
  'delayed',
];

export const getDeliveries = async (req, res) => {
  try {
    const deliveries = await listDeliveries();
    return res.status(200).json({ deliveries });
  } catch (error) {
    console.error('Get deliveries error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while loading deliveries.' });
  }
};

export const updateDelivery = async (req, res) => {
  try {
    const purchaseOrderId = Number(req.params.purchaseOrderId);
    const {
      trackingNumber = '',
      carrier = '',
      deliveryStatus,
      notes = '',
    } = req.body;

    if (!Number.isInteger(purchaseOrderId)) {
      return res.status(400).json({ message: 'Invalid purchase order ID.' });
    }

    if (!ALLOWED_DELIVERY_STATUSES.includes(deliveryStatus)) {
      return res.status(400).json({
        message: `Invalid delivery status. Allowed: ${ALLOWED_DELIVERY_STATUSES.join(', ')}.`,
      });
    }

    const delivery = await updateDeliveryByOrderId({
      purchaseOrderId,
      trackingNumber: trackingNumber.trim(),
      carrier: carrier.trim(),
      deliveryStatus,
      notes: notes.trim(),
    });

    if (!delivery) {
      return res.status(404).json({ message: 'Delivery record not found.' });
    }

    return res.status(200).json({
      message: `Delivery updated for ${delivery.poNumber}.`,
      delivery,
    });
  } catch (error) {
    console.error('Update delivery error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while updating delivery tracking.' });
  }
};
