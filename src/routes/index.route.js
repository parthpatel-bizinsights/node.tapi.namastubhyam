const express = require("express");
const router = express.Router();

const bookingRoute = require("./booking.route");
const volunteerRoute = require("./volunteer.route");

router.use("/bookings", bookingRoute);
router.use("/volunteers", volunteerRoute);

module.exports = router;
