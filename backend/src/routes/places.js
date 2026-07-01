const express = require("express");
const router = express.Router();

const {
  getAllPlaces,
  getPlaceDetails
} = require("../controllers/placesController");

router.get("/", getAllPlaces);
router.get("/:id", getPlaceDetails);

module.exports = router;
