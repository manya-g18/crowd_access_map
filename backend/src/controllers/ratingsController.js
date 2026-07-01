const db = require("../db");

exports.submitRating = async (req, res) => {
  const { rating, review, reviewer } = req.body;
  const placeId = req.params.placeId;

  await db.query(
    "INSERT INTO ratings (place_id, rating, review, reviewer) VALUES (?, ?, ?, ?)",
    [placeId, rating, review, reviewer || "Anonymous"]
  );

  const [avg] = await db.query(
    "SELECT AVG(rating) AS avg_rating, COUNT(*) AS total FROM ratings WHERE place_id = ?",
    [placeId]
  );

  await db.query(
    "UPDATE places SET avg_rating = ?, rating_count = ? WHERE id = ?",
    [avg[0].avg_rating, avg[0].total, placeId]
  );

  res.json({ message: "Rating submitted", avg: avg[0] });
};

exports.getRatings = async (req, res) => {
  const placeId = req.params.placeId;

  const [rows] = await db.query(
    "SELECT * FROM ratings WHERE place_id = ? ORDER BY created_at DESC",
    [placeId]
  );

  res.json(rows);
};
