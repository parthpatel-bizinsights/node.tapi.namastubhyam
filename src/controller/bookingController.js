const { AartiBooking } = require("../../models");
const apiResponse = require("../../utils/response.util");
const apiError = require("../../utils/error.util");
const HTTP_STATUS = require("../../constans/httpStatus.constant");
const HTTP_CODE = require("../../constans/httpCode.constant");

// POST /api/bookings
const createBooking = async (req, res, next) => {
  try {
    const {
      name,
      phone,
      email,
      date,
      time,
      participants,
      occasion,
      specialRequests,
    } = req.body;

    // Required field validation
    if (!name || !phone || !date || !time) {
      throw new apiError(
        HTTP_STATUS.BAD_REQUEST,
        HTTP_CODE.VALIDATION,
        "name, phone, date, and time are required",
      );
    }

    // Phone basic validation
    if (!/^\+?[\d\s\-]{7,15}$/.test(phone)) {
      throw new apiError(
        HTTP_STATUS.BAD_REQUEST,
        HTTP_CODE.VALIDATION,
        "Invalid phone number format",
      );
    }

    // Date must not be in the past
    const bookingDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (bookingDate < today) {
      throw new apiError(
        HTTP_STATUS.BAD_REQUEST,
        HTTP_CODE.VALIDATION,
        "Booking date cannot be in the past",
      );
    }

    const booking = await AartiBooking.create({
      name: name.trim(),
      phone: phone.trim(),
      email: email?.trim() || null,
      date,
      time,
      participants: participants ? parseInt(participants) : 1,
      occasion: occasion || null,
      special_requests: specialRequests?.trim() || null,
      status: "pending",
    });

    return res
      .status(HTTP_STATUS.CREATED)
      .json(
        new apiResponse(
          HTTP_STATUS.CREATED,
          HTTP_CODE.CREATED,
          "Aarti booking submitted successfully",
          booking,
        ),
      );
  } catch (err) {
    next(err);
  }
};

// POST /api/bookings/list — paginated list with optional filters
const getAllBookings = async (req, res, next) => {
  try {
    const {
      page_index = 1,
      page_size = 10,
      status,
      date,
    } = req.body;

    // Validate pagination params
    const pageIndex = parseInt(page_index);
    const pageSize = parseInt(page_size);

    if (isNaN(pageIndex) || pageIndex < 1) {
      throw new apiError(HTTP_STATUS.BAD_REQUEST, HTTP_CODE.VALIDATION, "page_index must be a positive integer");
    }
    if (isNaN(pageSize) || pageSize < 1 || pageSize > 100) {
      throw new apiError(HTTP_STATUS.BAD_REQUEST, HTTP_CODE.VALIDATION, "page_size must be between 1 and 100");
    }

    const offset = (pageIndex - 1) * pageSize;

    const where = {};
    if (status) where.status = status;
    if (date) where.date = date;

    const { count, rows } = await AartiBooking.findAndCountAll({
      where,
      order: [["createdAt", "DESC"]],
      limit: pageSize,
      offset,
    });

    const totalPages = Math.ceil(count / pageSize);

    return res.status(HTTP_STATUS.OK).json(
      new apiResponse(HTTP_STATUS.OK, HTTP_CODE.OK, "Bookings fetched", {
        data: rows,
        pagination: {
          total_records: count,
          total_pages: totalPages,
          page_index: pageIndex,
          page_size: pageSize,
          has_next_page: pageIndex < totalPages,
          has_prev_page: pageIndex > 1,
        },
      }),
    );
  } catch (err) {
    next(err);
  }
};

// POST /api/bookings/v1/api_getbookingbyid — fetch single booking by ID
const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.body;

    if (!id) {
      throw new apiError(HTTP_STATUS.BAD_REQUEST, HTTP_CODE.VALIDATION, "id is required");
    }

    const booking = await AartiBooking.findByPk(id);

    if (!booking) {
      throw new apiError(HTTP_STATUS.NOT_FOUND, HTTP_CODE.DATA_NOT_FOUND, "Aarti booking not found");
    }

    return res.status(HTTP_STATUS.OK).json(
      new apiResponse(HTTP_STATUS.OK, HTTP_CODE.OK, "Aarti booking fetched", booking),
    );
  } catch (err) {
    next(err);
  }
};

module.exports = { createBooking, getAllBookings, getBookingById };
