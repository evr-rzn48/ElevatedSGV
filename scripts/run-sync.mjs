/**
 * Trigger a full Printify product sync from the command line.
 * Imports the sync module directly (bypasses tRPC auth requirement).
 */
import { syncPrintifyProducts } from '../server/printifySync.ts';

console.log('[Sync] Starting full Printify sync from Etsy shop...');
const result = await syncPrintifyProducts();
console.log('[Sync] Result:', JSON.stringify(result, null, 2));
