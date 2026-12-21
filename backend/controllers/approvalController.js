import {
  decideRequest,
  getApprovalDetails,
  getManagerOverview,
  listRequestsForApprovalStatus,
} from '../models/approvalModel.js';

const ALLOWED_STATUSES = ['pending', 'approved', 'rejected'];
const ALLOWED_DECISIONS = ['approved', 'rejected'];

export const getDashboardSummary = async (req, res) => {
  try {
    const overview = await getManagerOverview();
    return res.status(200).json(overview);
  } catch (error) {
    console.error('Manager summary error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while loading manager dashboard.' });
  }
};

export const getApprovalsList = async (req, res) => {
  try {
    const status = req.query.status || 'pending';
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status filter. Allowed: ${ALLOWED_STATUSES.join(', ')}.`,
      });
    }

    const requests = await listRequestsForApprovalStatus(status);
    return res.status(200).json({ requests });
  } catch (error) {
    console.error('Get approvals list error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while fetching approvals.' });
  }
};

export const getSingleApproval = async (req, res) => {
  try {
    const requestId = Number(req.params.requestId);
    if (!Number.isInteger(requestId)) {
      return res.status(400).json({ message: 'Invalid request ID.' });
    }

    const request = await getApprovalDetails(requestId);
    if (!request) {
      return res.status(404).json({ message: 'Purchase request not found.' });
    }

    return res.status(200).json({ request });
  } catch (error) {
    console.error('Get approval details error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while fetching approval details.' });
  }
};

export const submitApprovalDecision = async (req, res) => {
  try {
    const requestId = Number(req.params.requestId);
    const { decision, comments = '' } = req.body;

    if (!Number.isInteger(requestId)) {
      return res.status(400).json({ message: 'Invalid request ID.' });
    }

    if (!ALLOWED_DECISIONS.includes(decision)) {
      return res.status(400).json({
        message: `Invalid decision. Allowed: ${ALLOWED_DECISIONS.join(', ')}.`,
      });
    }

    if (decision === 'rejected' && !comments.trim()) {
      return res
        .status(400)
        .json({ message: 'Please provide a reason when rejecting a request.' });
    }

    const updated = await decideRequest({
      requestId,
      approverId: req.user.id,
      decision,
      comments: comments.trim(),
    });

    if (!updated) {
      return res.status(400).json({
        message: 'Request not found or already processed.',
      });
    }

    return res.status(200).json({
      message: `Purchase request ${decision}.`,
      request: updated,
    });
  } catch (error) {
    console.error('Submit approval decision error:', error);
    return res
      .status(500)
      .json({ message: 'Server error while recording approval decision.' });
  }
};
