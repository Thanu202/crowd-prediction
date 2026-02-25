import { db } from "../db.js";

export async function detectSurge() {
  const hour = new Date().getHours();

  // Arrivals in last 5 minutes
  const [[{ arrivals }]] = await db.query(`
    SELECT COUNT(*) AS arrivals
    FROM tokens
    WHERE created_at >= NOW() - INTERVAL 5 MINUTE
  `);

  // Hourly average arrival rate
  const [[hourly]] = await db.query(
    "SELECT avg_arrival_rate FROM hourly_stats WHERE hour=?",
    [hour]
  );

  const normalRate = hourly?.avg_arrival_rate || 0.5; // fallback
  const expected = normalRate * 5;

  const isSurge = arrivals > expected * 2;

  await db.query(
    `
    UPDATE surge_status
    SET is_surge = ?, detected_at = ?, last_checked = NOW()
    WHERE id = 1
    `,
    [isSurge, isSurge ? new Date() : null]
  );

  return isSurge;
}