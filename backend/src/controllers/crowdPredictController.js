const db = require("../db");

exports.predictCrowd = async (req, res) => {
  const placeId = req.params.placeId;

  const [[place]] = await db.query(
    "SELECT category FROM places WHERE id = ?",
    [placeId]
  );

  if (!place) return res.json({ prediction: "unknown" });

  const hour = new Date().getHours();
  let prediction = "medium";

  switch (place.category) {
    case "Restaurant":
      if ((hour >= 13 && hour <= 15) || (hour >= 19 && hour <= 22))
        prediction = "high";
      else prediction = "low";
      break;

    case "Mall":
    case "Market":
      prediction = hour >= 17 && hour <= 21 ? "high" : "medium";
      break;

    case "Hospital":
      prediction = "medium";
      break;

    default:
      prediction = "low";
  }

  res.json({ prediction, hour });
};
