const express = require("express");
const router = express.Router();

const { submitCrowd } = require("../controllers/crowdController");

router.post("/:placeId", submitCrowd);

module.exports = router;
