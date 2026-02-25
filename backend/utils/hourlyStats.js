import { db } from "../db.js";

export async function updateArrivalStats() {
  const hour = new Date().getHours();

  const [[{ arrivals }]] = await db.query(
    `SELECT COUNT(*) AS arrivals
     FROM tokens
     WHERE created_at >= NOW() - INTERVAL 15 MINUTE`
  );

  const rate = arrivals / 15; // per minute

  await db.query(
    `
    INSERT INTO hourly_stats (hour, avg_arrival_rate, sample_count)
    VALUES (?, ?, 1)
    ON DUPLICATE KEY UPDATE
      avg_arrival_rate =
        (avg_arrival_rate * sample_count + VALUES(avg_arrival_rate)) / (sample_count + 1),
      sample_count = sample_count + 1,
      updated_at = NOW()
    `,
    [hour, rate]
  );
}

export async function updateServiceStats(serviceSeconds) {
  const hour = new Date().getHours();

  await db.query(
    `
    INSERT INTO hourly_stats (hour, avg_service_time, sample_count)
    VALUES (?, ?, 1)
    ON DUPLICATE KEY UPDATE
      avg_service_time =
        (avg_service_time * sample_count + VALUES(avg_service_time)) / (sample_count + 1),
      sample_count = sample_count + 1,
      updated_at = NOW()
    `,
    [hour, serviceSeconds]
  );
}