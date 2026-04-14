// Direct Printify sync trigger — run with: node run-sync.mjs
// Uses the server's HTTP endpoint to trigger a sync as admin

const BASE = 'http://localhost:3000';

async function triggerSync() {
  // First check current sync status
  const statusRes = await fetch(`${BASE}/api/trpc/printify.syncStatus`);
  const statusData = await statusRes.json();
  const status = statusData?.result?.data?.json;
  console.log('Current sync status:', status?.status ?? 'unknown');
  console.log('Products in cache:', status?.productsCount ?? 0);
  console.log('Last sync:', status?.lastSyncAt ?? 'never');
  
  // The syncProducts endpoint requires admin auth, so we call the internal
  // syncPrintifyProducts function via a direct HTTP call to a test endpoint
  // Instead, let's use the cronJobs trigger
  console.log('\nChecking if server is running...');
  const healthRes = await fetch(`${BASE}/api/trpc/auth.me`).catch(() => null);
  if (!healthRes) {
    console.error('Server not reachable at', BASE);
    process.exit(1);
  }
  console.log('Server is running.');
  console.log('\nTo trigger sync: log in as admin and visit /admin/sync, then click "Sync Now"');
  console.log('Or wait for the nightly cron job at midnight PST.');
}

triggerSync().catch(console.error);
