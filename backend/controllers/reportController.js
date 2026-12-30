import { getProcurementReportData } from '../models/purchaseOrderModel.js';

export const getProcurementReports = async (req, res) => {
  try {
    const report = await getProcurementReportData();
    return res.status(200).json(report);
  } catch (error) {
    console.error('Procurement report error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while generating procurement reports.' });
  }
};
