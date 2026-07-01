const db = require("../db");

exports.getAllPlaces = async (req, res) => {
  const [rows] = await db.query(`
    SELECT p.*, (
      SELECT level FROM crowd_reports 
      WHERE place_id = p.id 
      ORDER BY created_at DESC LIMIT 1
    ) AS crowd_level,
    p.avg_rating,
    p.rating_count
    FROM places p
  `);
  res.json(rows);
};

exports.getPlaceDetails = async (req, res) => {
  const [rows] = await db.query("SELECT * FROM places WHERE id = ?", [
    req.params.id,
  ]);
  res.json(rows[0]);
};
