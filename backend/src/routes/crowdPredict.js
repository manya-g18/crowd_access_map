const express = require("express");
const router = express.Router();

const { predictCrowd } = require("../controllers/crowdPredictController");

router.get("/:placeId", predictCrowd);

module.exports = router;
