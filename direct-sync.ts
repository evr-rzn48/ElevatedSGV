// Direct sync trigger — run with: npx tsx direct-sync.ts
import { syncPrintifyProducts } from "./server/printifySync";

console.log("Starting Printify product sync...");
const start = Date.now();

try {
  const result = await syncPrintifyProducts();
  const elapsed = ((Date.now() - start) / 1000).toFixed(1);
  console.log(`\n✅ Sync complete in ${elapsed}s`);
  console.log(`   Status: ${result.status}`);
  console.log(`   Products: ${result.productsCount}`);
  console.log(`   Variants: ${result.variantsCount}`);
  console.log(`   Images: ${result.imagesCount}`);
  if (result.errorMessage) {
    console.log(`   Error: ${result.errorMessage}`);
  }
} catch (err) {
  console.error("❌ Sync failed:", err);
  process.exit(1);
}
