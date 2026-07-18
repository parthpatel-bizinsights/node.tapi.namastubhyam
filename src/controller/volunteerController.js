const { Volunteer } = require("../../models");
const apiResponse = require("../../utils/response.util");
const apiError = require("../../utils/error.util");
const HTTP_STATUS = require("../../constans/httpStatus.constant");
const HTTP_CODE = require("../../constans/httpCode.constant");

// POST /api/volunteers
const createVolunteer = async (req, res, next) => {
  try {
    const {
      name,
      phone,
      email,
      age,
      occupation,
      availability,
      interests,
      experience,
      motivation,
    } = req.body;

    // Required field validation
    if (!name || !phone || !availability) {
      throw new apiError(
        HTTP_STATUS.BAD_REQUEST,
        HTTP_CODE.VALIDATION,
        "name, phone, and availability are required",
      );
    }

    // Availability enum check
    const validAvailability = ["weekdays", "weekends", "both", "flexible"];
    if (!validAvailability.includes(availability)) {
      throw new apiError(
        HTTP_STATUS.BAD_REQUEST,
        HTTP_CODE.VALIDATION,
        `availability must be one of: ${validAvailability.join(", ")}`,
      );
    }

    // interests must be an array
    const interestsArr = Array.isArray(interests) ? interests : [];

    const volunteer = await Volunteer.create({
      name: name.trim(),
      phone: phone.trim(),
      email: email?.trim() || null,
      age: age ? parseInt(age) : null,
      occupation: occupation?.trim() || null,
      availability,
      interests: interestsArr,
      experience: experience?.trim() || null,
      motivation: motivation?.trim() || null,
      status: "pending",
    });

    return res
      .status(HTTP_STATUS.CREATED)
      .json(
        new apiResponse(
          HTTP_STATUS.CREATED,
          HTTP_CODE.CREATED,
          "Volunteer application submitted successfully",
          volunteer,
        ),
      );
  } catch (err) {
    next(err);
  }
};

// POST /api/volunteers/list — paginated list with optional filters
const getAllVolunteers = async (req, res, next) => {
  try {
    const {
      page_index = 1,
      page_size = 10,
      status,
      availability,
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
    if (availability) where.availability = availability;

    const { count, rows } = await Volunteer.findAndCountAll({
      where,
      order: [["createdAt", "DESC"]],
      limit: pageSize,
      offset,
    });

    const totalPages = Math.ceil(count / pageSize);

    return res.status(HTTP_STATUS.OK).json(
      new apiResponse(HTTP_STATUS.OK, HTTP_CODE.OK, "Volunteers fetched", {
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

// POST /api/volunteers/v1/api_getvolunteerbyid — fetch single volunteer by ID
const getVolunteerById = async (req, res, next) => {
  try {
    const { id } = req.body;

    if (!id) {
      throw new apiError(HTTP_STATUS.BAD_REQUEST, HTTP_CODE.VALIDATION, "id is required");
    }

    const volunteer = await Volunteer.findByPk(id);

    if (!volunteer) {
      throw new apiError(HTTP_STATUS.NOT_FOUND, HTTP_CODE.DATA_NOT_FOUND, "Volunteer not found");
    }

    return res.status(HTTP_STATUS.OK).json(
      new apiResponse(HTTP_STATUS.OK, HTTP_CODE.OK, "Volunteer fetched", volunteer),
    );
  } catch (err) {
    next(err);
  }
};

module.exports = { createVolunteer, getAllVolunteers, getVolunteerById };
