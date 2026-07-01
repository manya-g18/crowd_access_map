const express = require("express");
const router = express.Router();

const {
  submitRating,
  getRatings
} = require("../controllers/ratingsController");

router.post("/:placeId", submitRating);
router.get("/:placeId", getRatings);

module.exports = router;
