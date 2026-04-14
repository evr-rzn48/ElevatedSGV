import cron from "node-cron";
import { syncPrintifyProducts } from "./printifySync";

/**
 * Schedule daily Printify product sync at midnight
 * Cron expression: "0 0 * * *" = At 00:00 (midnight) every day
 */
export function startCronJobs() {
  console.log("[Cron] Initializing scheduled jobs...");

  // Daily Printify product sync at midnight
  cron.schedule("0 0 * * *", async () => {
    console.log("[Cron] Starting daily Printify product sync...");
    try {
      const result = await syncPrintifyProducts();
      console.log(`[Cron] Sync completed: ${result.status} - ${result.productsCount} products`);
    } catch (error) {
      console.error("[Cron] Sync failed:", error);
    }
  }, {
    timezone: "America/Los_Angeles" // PST/PDT
  });

  console.log("[Cron] Daily Printify sync scheduled for midnight PST");

  // Optional: Run initial sync on startup (commented out to avoid API spam)
  // setTimeout(async () => {
  //   console.log("[Cron] Running initial product sync...");
  //   try {
  //     await syncPrintifyProducts();
  //   } catch (error) {
  //     console.error("[Cron] Initial sync failed:", error);
  //   }
  // }, 5000); // Wait 5 seconds after startup
}
