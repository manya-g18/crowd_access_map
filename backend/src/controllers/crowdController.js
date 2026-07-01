const db = require("../db");

exports.submitCrowd = async (req, res) => {
  const { level } = req.body;
  const placeId = req.params.placeId;

  await db.query(
    "INSERT INTO crowd_reports (place_id, level) VALUES (?, ?)",
    [placeId, level]
  );

  const [rows] = await db.query(`
    SELECT level, COUNT(*) AS count 
    FROM crowd_reports
    WHERE place_id = ? AND created_at > NOW() - INTERVAL 30 MINUTE
    GROUP BY level
  `, [placeId]);

  let majority = "low";
  const high = rows.find(r => r.level === "high")?.count || 0;
  const med = rows.find(r => r.level === "medium")?.count || 0;

  if (high > med && high > 0) majority = "high";
  else if (med > 0) majority = "medium";

  const io = req.app.get("socketio");
  io.emit("crowdUpdate", { placeId: Number(placeId), level: majority });

  res.json({ message: "Crowd updated", currentLevel: majority });
};
