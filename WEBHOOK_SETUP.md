# Webflow Webhook Setup Guide

## Overview

This guide explains how to configure Webflow webhooks to automatically sync CMS content changes to the VisionSt48 React app. When you create, update, or delete content in Webflow CMS, webhooks will trigger the React app to refresh its cache, ensuring the site always displays the latest content.

## Prerequisites

- Webflow site with CMS collections configured
- VisionSt48 React app deployed and accessible via public URL
- Webflow API access (Data Client App or Site Token)

## Architecture

**Webflow CMS** → **Webhook Event** → **React App Endpoint** → **Cache Refresh** → **Updated Content**

When content changes in Webflow:
1. Webflow sends a POST request to `/api/webhooks/webflow`
2. The webhook handler verifies the signature for security
3. The handler identifies which collection changed
4. The cache is refreshed for that specific collection
5. The React app immediately serves updated content

## Step 1: Obtain Webhook Secret

Webhooks created via the Webflow dashboard (after April 14, 2025) receive a unique secret key. This key is used to verify that incoming webhook requests are genuinely from Webflow.

**Important**: Store this secret securely - you'll need it to configure the React app.

## Step 2: Configure Webhook Secret in React App

Add the webhook secret to your environment variables:

```bash
# Using webdev_request_secrets tool
webdev_request_secrets({
  secrets: [{
    key: "WEBFLOW_WEBHOOK_SECRET",
    description: "Secret key for verifying Webflow webhook signatures",
    value: "your_webhook_secret_here"
  }]
})
```

Or manually add to your deployment environment:
```
WEBFLOW_WEBHOOK_SECRET=your_webhook_secret_here
```

## Step 3: Create Webhooks in Webflow

### Option A: Via Webflow Dashboard (Recommended)

1. Go to your Webflow project
2. Navigate to **Site Settings** → **Integrations** → **Webhooks**
3. Click **Add Webhook**
4. Configure each webhook:

**Blog Posts Webhook:**
- **Name**: VisionSt48 Blog Sync
- **Trigger Type**: Collection Item Changed
- **Collection**: Blog Posts
- **URL**: `https://your-app-url.manus.space/api/webhooks/webflow`
- **Secret**: (Generated automatically - copy and save this!)

**Portfolio Webhook:**
- **Name**: VisionSt48 Portfolio Sync
- **Trigger Type**: Collection Item Changed
- **Collection**: Portfolio
- **URL**: `https://your-app-url.manus.space/api/webhooks/webflow`
- **Secret**: (Use the same secret for all webhooks)

**Resources Webhook:**
- **Name**: VisionSt48 Resources Sync
- **Trigger Type**: Collection Item Changed
- **Collection**: Resources
- **URL**: `https://your-app-url.manus.space/api/webhooks/webflow`
- **Secret**: (Use the same secret for all webhooks)

**Site Publish Webhook:**
- **Name**: VisionSt48 Full Sync
- **Trigger Type**: Site Publish
- **URL**: `https://your-app-url.manus.space/api/webhooks/webflow`
- **Secret**: (Use the same secret for all webhooks)

5. Save each webhook

### Option B: Via Webflow API

Use the Webflow MCP connector to create webhooks programmatically:

```bash
# Create webhook for blog posts collection
manus-mcp-cli tool call webhooks_tool --server webflow \
  --input '{
    "actions": [{
      "create_webhook": {
        "site_id": "69953e60929a339047817eb6",
        "trigger_type": "collection_item_changed",
        "url": "https://your-app-url.manus.space/api/webhooks/webflow",
        "filter": {
          "collection_id": "699b267ad5e804df96eeddd1"
        }
      }
    }]
  }'
```

Repeat for each collection and the site_publish event.

## Step 4: Test Webhook Integration

### Test 1: Health Check

Verify the webhook endpoint is active:

```bash
curl https://your-app-url.manus.space/api/webhooks/webflow/health
```

Expected response:
```json
{
  "status": "ok",
  "configured": true,
  "recentEvents": 0,
  "lastEvent": null
}
```

### Test 2: Make a CMS Change

1. Go to Webflow CMS
2. Edit any blog post (change title or content)
3. Publish the change
4. Check the CMS Dashboard at `/cms` in your React app
5. Verify the "Recent Events" section shows the webhook event
6. Confirm the blog post displays the updated content

### Test 3: Monitor Webhook Log

Visit the CMS Dashboard (`/cms`) to see real-time webhook events:
- Green dot = Verified and synced successfully
- Yellow dot = Verified but sync failed
- Red dot = Signature verification failed

## Webhook Events

The integration handles these Webflow webhook events:

### CMS Collection Events
- `collection_item_created` - New item added to collection
- `collection_item_changed` - Existing item updated
- `collection_item_deleted` - Item removed from collection
- `collection_item_unpublished` - Item unpublished

**Behavior**: Syncs only the affected collection (Blog, Portfolio, or Resources)

### Site Events
- `site_publish` - Entire site published

**Behavior**: Syncs all collections to ensure everything is up-to-date

## Security

### Signature Verification

Every webhook request is verified using HMAC SHA-256 signatures:

1. Extract timestamp and signature from request headers
2. Generate HMAC hash: `SHA256(timestamp:body, secret)`
3. Compare generated hash with provided signature (timing-safe)
4. Reject if signatures don't match

### Timestamp Validation

Requests older than 5 minutes are rejected to prevent replay attacks.

### Request Headers

Webflow includes these headers with every webhook:
- `Content-Type: application/json`
- `x-webflow-timestamp` - Unix epoch timestamp
- `x-webflow-signature` - HMAC SHA-256 signature

## Manual Sync

If webhooks are temporarily unavailable, you can manually sync collections:

### Via CMS Dashboard UI
1. Visit `/cms` in your React app
2. Click "Sync All Collections" or individual collection buttons
3. Wait for sync confirmation

### Via tRPC API
```typescript
// Sync all collections
await trpc.webflow.syncCollection.mutate({ collection: "all" });

// Sync specific collection
await trpc.webflow.syncCollection.mutate({ collection: "blogPosts" });
```

## Monitoring & Debugging

### View Webhook Log

The CMS Dashboard (`/cms`) displays:
- Recent webhook events (last 10)
- Event type and collection affected
- Verification status
- Sync status
- Timestamp

### Check Server Logs

Webhook events are logged to the console:

```
[Webhook] Received: collection_item_changed | Collection: blogPosts
[Webhook] Signature verified
[Webhook] CMS event - syncing blogPosts
[Webflow Sync] Syncing blogPosts collection...
[Webflow Sync] blogPosts collection synced successfully
[Webhook] Processed in 45ms
```

### Common Issues

**Issue**: Webhook returns 401 Unauthorized
- **Cause**: Invalid or missing webhook secret
- **Solution**: Verify `WEBFLOW_WEBHOOK_SECRET` matches the secret from Webflow

**Issue**: Webhook returns 500 Internal Server Error
- **Cause**: Server error during sync
- **Solution**: Check server logs for detailed error messages

**Issue**: No webhook events received
- **Cause**: Webhook not configured in Webflow or incorrect URL
- **Solution**: Verify webhook URL and ensure it's publicly accessible

**Issue**: Signature verification fails
- **Cause**: Secret mismatch or tampered request
- **Solution**: Regenerate webhook in Webflow and update secret in React app

## Webhook Limits

Webflow enforces these limits:
- **Max 75 webhooks** per trigger type per site
- **Max 10 retry attempts** for failed webhooks
- **Deactivation** after 14 days of consecutive failures

## Testing Webhooks Locally

For local development, use a tunnel service to expose your local server:

1. Start your local dev server: `pnpm dev`
2. Expose port 3000 via tunnel (ngrok, localtunnel, etc.)
3. Configure webhook URL to tunnel URL: `https://your-tunnel-url.com/api/webhooks/webflow`
4. Test by making CMS changes in Webflow

## Production Deployment

When deploying to production:

1. Ensure `WEBFLOW_WEBHOOK_SECRET` is set in production environment
2. Update all webhook URLs in Webflow to production URL
3. Test webhook integration after deployment
4. Monitor webhook log for any issues

## API Reference

### Webhook Endpoint

**POST** `/api/webhooks/webflow`

Receives webhook events from Webflow and triggers cache synchronization.

**Headers:**
- `Content-Type: application/json`
- `x-webflow-timestamp: string` (Unix epoch)
- `x-webflow-signature: string` (HMAC SHA-256)

**Response:**
```json
{
  "received": true,
  "triggerType": "collection_item_changed",
  "collectionName": "blogPosts",
  "synced": true,
  "duration": 45
}
```

### Health Check Endpoint

**GET** `/api/webhooks/webflow/health`

Returns webhook endpoint status.

**Response:**
```json
{
  "status": "ok",
  "configured": true,
  "recentEvents": 5,
  "lastEvent": "2026-02-22T16:00:00.000Z"
}
```

### tRPC Routes

**Query: `trpc.webflow.webhookLog`**

Fetches recent webhook events.

```typescript
const { data } = trpc.webflow.webhookLog.useQuery({ limit: 10 });
```

**Mutation: `trpc.webflow.syncCollection`**

Manually triggers cache synchronization.

```typescript
const sync = trpc.webflow.syncCollection.useMutation();
sync.mutate({ collection: "all" }); // or "blogPosts", "portfolio", "resources"
```

## Next Steps

1. **Set up webhook secret** in React app environment
2. **Create webhooks** in Webflow for each collection
3. **Test integration** by making CMS changes
4. **Monitor webhook log** in CMS Dashboard
5. **Verify content updates** appear immediately on site

## Support

If you encounter issues:
1. Check webhook log in CMS Dashboard (`/cms`)
2. Review server logs for detailed error messages
3. Verify webhook secret matches between Webflow and React app
4. Test webhook health endpoint
5. Ensure webhook URL is publicly accessible

## Summary

Webhook-based cache synchronization provides real-time content updates without manual intervention. Content editors can manage content in Webflow's visual editor, and changes automatically propagate to the React app within seconds. The integration includes signature verification for security, event logging for monitoring, and manual sync controls as a fallback.
