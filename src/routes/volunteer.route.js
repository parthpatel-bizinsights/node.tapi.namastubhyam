const express = require("express");
const router = express.Router();
const { createVolunteer, getAllVolunteers, getVolunteerById } = require("../controller/volunteerController");

// POST /api/volunteers/v1/api_createvolunteer
router.post("/v1/api_createvolunteer", createVolunteer);

// POST /api/volunteers/v1/api_getvolunteers  — paginated list (page_index, page_size, status, availability)
router.post("/v1/api_getvolunteers", getAllVolunteers);

// POST /api/volunteers/v1/api_getvolunteerbyid  — fetch by id in body
router.post("/v1/api_getvolunteerbyid", getVolunteerById);

module.exports = router;
