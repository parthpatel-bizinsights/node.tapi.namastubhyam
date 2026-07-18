const express = require("express");
const router = express.Router();
const {
  createBooking,
  getAllBookings,
  getBookingById,
} = require("../controller/bookingController");

// POST /api/bookings/v1/api_createbooking
router.post("/v1/api_createbooking", createBooking);

// POST /api/bookings/v1/api_getbookings  — paginated list (page_index, page_size, status, date)
router.post("/v1/api_getbookings", getAllBookings);

// POST /api/bookings/v1/api_getbookingbyid  — fetch by id in body
router.post("/v1/api_getbookingbyid", getBookingById);

module.exports = router;
