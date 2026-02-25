import { db } from "../db.js";

export async function predictCrowd(travelMinutes) {
  const hour = new Date().getHours();

  /* ----------------------------
     1. Current waiting count
  ----------------------------- */
  const [[{ waiting }]] = await db.query(
    "SELECT COUNT(*) AS waiting FROM tokens WHERE status='waiting'"
  );

  /* ----------------------------
     2. Hourly stats (Stage 2A)
  ----------------------------- */
  const [[hourly]] = await db.query(
    "SELECT avg_arrival_rate, avg_service_time FROM hourly_stats WHERE hour=?",
    [hour]
  );

  let arrivalRate;
  let avgService;

  if (hourly && hourly.avg_arrival_rate > 0) {
    arrivalRate = hourly.avg_arrival_rate;
    avgService = hourly.avg_service_time || 120;
  } else {
    // Fallback global averages
    const [[{ arrivals }]] = await db.query(
      "SELECT COUNT(*) AS arrivals FROM tokens WHERE created_at >= NOW() - INTERVAL 15 MINUTE"
    );

    arrivalRate = arrivals / 15;

    const [[{ avg_service }]] = await db.query(
      "SELECT AVG(TIMESTAMPDIFF(SECOND, created_at, served_at)) AS avg_service FROM tokens WHERE served_at IS NOT NULL"
    );

    avgService = avg_service || 120;
  }

  /* ----------------------------
     3. Future arrivals estimate
  ----------------------------- */
  const futureArrivals = Math.round(arrivalRate * travelMinutes);

  /* ----------------------------
     4. Surge state (Stage 3)
  ----------------------------- */
  const [[surge]] = await db.query(
    "SELECT is_surge FROM surge_status WHERE id = 1"
  );

  const isSurge = surge?.is_surge === 1;

  /* ----------------------------
     5. Confidence bands
  ----------------------------- */
  const lowerMultiplier = isSurge ? 0.7 : 0.8;
  const upperMultiplier = isSurge ? 1.4 : 1.2;

  /* ----------------------------
     6. Final response
  ----------------------------- */
  return {
    expectedCrowd: waiting + futureArrivals,
    waitRangeMinutes: [
      Math.round((avgService * waiting * lowerMultiplier) / 60),
      Math.round((avgService * waiting * upperMultiplier) / 60)
    ],
    surge: isSurge,
    basis: isSurge
      ? "surge-detected"
      : hourly
      ? "hourly-profile"
      : "global-average"
  };
}