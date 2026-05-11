const PartnerRequest = require('../../models/PartnerRequest');
const User = require('../../models/User');
const { sendEmail } = require('../../shared/utils/sendEmail');

// Error handler
const handleError = (res, error, context = '') => {
  console.error(`[Partner Controller${context ? ` – ${context}` : ''}]`, error);
  const status = error.statusCode || 500;
  const body = { error: error.message || 'Internal server error.' };
  return res.status(status).json(body);
};

// ─── SUBMIT PARTNER REQUEST ───────────────────────────────────────────────────

exports.submitPartnerRequest = async (req, res) => {
  try {
    const {
      eventName,
      eventType,
      contactName,
      contactEmail,
      contactPhone,
      ...additionalFields // Capture all other dynamic fields
    } = req.body;

    // Validation - only check required fields
    if (!eventName || !eventType || !contactName || !contactEmail || !contactPhone) {
      return res.status(400).json({
        error: 'All required fields must be provided (eventName, eventType, contactName, contactEmail, contactPhone).',
      });
    }

    // Check if user already has a pending request
    const existingRequest = await PartnerRequest.findOne({
      userId: req.user._id,
      status: 'pending',
    });

    if (existingRequest) {
      return res.status(400).json({
        error: 'You already have a pending partner request. Please wait for review.',
      });
    }

    // Extract common fields from additionalFields
    const { venue, city, date, description, ...otherFields } = additionalFields;

    // Create partner request with dynamic fields
    const partnerRequest = await PartnerRequest.create({
      userId: req.user._id,
      eventName,
      eventType,
      venue,
      city,
      date,
      description,
      contactName,
      contactEmail,
      contactPhone,
      additionalData: otherFields, // Store all other dynamic fields
    });

    // Send email notification to super admins
    try {
      const superAdmins = await User.find({ role: 'admin', adminType: 'super_admin' });
      
      for (const admin of superAdmins) {
        await sendEmail({
          to: admin.email,
          subject: 'New Partner Request - NexTix',
          html: `
            <h2>New Partner Request Received</h2>
            <p>A new partner request has been submitted:</p>
            <ul>
              <li><strong>Event Name:</strong> ${eventName}</li>
              <li><strong>Event Type:</strong> ${eventType}</li>
              ${venue ? `<li><strong>Venue:</strong> ${venue}${city ? `, ${city}` : ''}</li>` : ''}
              <li><strong>Contact:</strong> ${contactName} (${contactEmail})</li>
            </ul>
            <p>Please review this request in the admin panel.</p>
          `,
        });
      }
    } catch (emailError) {
      console.error('Failed to send email notification:', emailError);
      // Don't fail the request if email fails
    }

    return res.status(201).json({
      message: 'Partner request submitted successfully. We will review it within 24 hours.',
      request: partnerRequest,
    });
  } catch (error) {
    return handleError(res, error, 'submitPartnerRequest');
  }
};

// ─── GET USER'S PARTNER REQUESTS ──────────────────────────────────────────────

exports.getMyRequests = async (req, res) => {
  try {
    const requests = await PartnerRequest.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('reviewedBy', 'name email');

    return res.status(200).json({
      requests,
    });
  } catch (error) {
    return handleError(res, error, 'getMyRequests');
  }
};

// ─── GET ALL PARTNER REQUESTS (ADMIN ONLY) ────────────────────────────────────

exports.getAllRequests = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const query = {};
    if (status) {
      query.status = status;
    }

    const requests = await PartnerRequest.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('userId', 'name email')
      .populate('reviewedBy', 'name email');

    const count = await PartnerRequest.countDocuments(query);

    return res.status(200).json({
      requests,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
    });
  } catch (error) {
    return handleError(res, error, 'getAllRequests');
  }
};

// ─── APPROVE PARTNER REQUEST ──────────────────────────────────────────────────

exports.approveRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { adminType, notes } = req.body;

    if (!adminType) {
      return res.status(400).json({
        error: 'Admin type must be specified.',
      });
    }

    const validAdminTypes = ['movie_admin', 'event_admin', 'dining_admin', 'play_admin', 'sport_admin', 'activity_admin', 'super_admin'];
    if (!validAdminTypes.includes(adminType)) {
      return res.status(400).json({
        error: 'Invalid admin type.',
      });
    }

    // Find the request
    const request = await PartnerRequest.findById(requestId).populate('userId');

    if (!request) {
      return res.status(404).json({
        error: 'Partner request not found.',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        error: 'This request has already been reviewed.',
      });
    }

    // Update the user to admin
    const user = await User.findById(request.userId._id);
    user.role = 'admin';
    user.adminType = adminType;
    user.isAdminVerified = true;
    await user.save();

    // Update the request
    request.status = 'approved';
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    request.reviewNotes = notes;
    request.assignedAdminType = adminType;
    await request.save();

    // Send email to user
    try {
      await sendEmail({
        to: request.contactEmail,
        subject: 'Partner Request Approved - NexTix',
        html: `
          <h2>Congratulations! Your Partner Request Has Been Approved</h2>
          <p>Dear ${request.contactName},</p>
          <p>We're excited to inform you that your partner request for "${request.eventName}" has been approved!</p>
          <p>You have been granted <strong>${getAdminTypeDisplayName(adminType)}</strong> access.</p>
          <p>You can now login to your account and access the admin panel to manage your listings.</p>
          ${notes ? `<p><strong>Note from admin:</strong> ${notes}</p>` : ''}
          <p>Thank you for partnering with NexTix!</p>
        `,
      });
    } catch (emailError) {
      console.error('Failed to send approval email:', emailError);
    }

    return res.status(200).json({
      message: 'Partner request approved successfully.',
      request,
    });
  } catch (error) {
    return handleError(res, error, 'approveRequest');
  }
};

// ─── REJECT PARTNER REQUEST ───────────────────────────────────────────────────

exports.rejectRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { notes } = req.body;

    const request = await PartnerRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({
        error: 'Partner request not found.',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        error: 'This request has already been reviewed.',
      });
    }

    // Update the request
    request.status = 'rejected';
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    request.reviewNotes = notes;
    await request.save();

    // Send email to user
    try {
      await sendEmail({
        to: request.contactEmail,
        subject: 'Partner Request Update - NexTix',
        html: `
          <h2>Partner Request Update</h2>
          <p>Dear ${request.contactName},</p>
          <p>Thank you for your interest in partnering with NexTix for "${request.eventName}".</p>
          <p>After careful review, we are unable to approve your request at this time.</p>
          ${notes ? `<p><strong>Reason:</strong> ${notes}</p>` : ''}
          <p>You're welcome to submit a new request in the future.</p>
          <p>Thank you for your understanding.</p>
        `,
      });
    } catch (emailError) {
      console.error('Failed to send rejection email:', emailError);
    }

    return res.status(200).json({
      message: 'Partner request rejected.',
      request,
    });
  } catch (error) {
    return handleError(res, error, 'rejectRequest');
  }
};

// Helper function
const getAdminTypeDisplayName = (adminType) => {
  const displayNames = {
    super_admin: 'Super Administrator',
    movie_admin: 'Movie Administrator',
    event_admin: 'Event Administrator',
    dining_admin: 'Dining Administrator',
    play_admin: 'Play Administrator',
    sport_admin: 'Sport Administrator',
    activity_admin: 'Activity Administrator',
  };
  return displayNames[adminType] || adminType;
};
