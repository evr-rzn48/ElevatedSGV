/**
 * Webflow Webhook Handler
 * 
 * Handles incoming webhooks from Webflow CMS and triggers cache synchronization.
 */

import { Request, Response } from "express";
import { ENV } from "./_core/env";
import {
  verifyWebflowSignature,
  extractCollectionId,
  extractTriggerType,
  isCMSCollectionEvent,
  getCollectionName,
} from "./_core/webhookVerify";
import { syncCollection, syncAllCollections } from "./webflow";

// Webhook event log for monitoring
interface WebhookEvent {
  timestamp: Date;
  triggerType: string;
  collectionId: string | null;
  collectionName: string | null;
  verified: boolean;
  synced: boolean;
}

const webhookLog: WebhookEvent[] = [];
const MAX_LOG_SIZE = 100;

/**
 * Log webhook event
 */
function logWebhookEvent(event: WebhookEvent) {
  webhookLog.unshift(event);
  if (webhookLog.length > MAX_LOG_SIZE) {
    webhookLog.pop();
  }
}

/**
 * Get recent webhook events
 */
export function getWebhookLog(limit: number = 20): WebhookEvent[] {
  return webhookLog.slice(0, limit);
}

/**
 * Main webhook handler for Webflow CMS events
 */
export async function handleWebflowWebhook(req: Request, res: Response) {
  const startTime = Date.now();

  try {
    // Extract raw body (must be stringified JSON)
    const rawBody = JSON.stringify(req.body);
    const payload = req.body;

    // Extract event metadata
    const triggerType = extractTriggerType(payload);
    const collectionId = extractCollectionId(payload);
    const collectionName = collectionId ? getCollectionName(collectionId) : null;

    console.log(`[Webhook] Received: ${triggerType} | Collection: ${collectionName || "N/A"}`);

    // Verify signature
    const secret = ENV.webflowWebhookSecret;
    if (!secret) {
      console.error("[Webhook] No webhook secret configured");
      logWebhookEvent({
        timestamp: new Date(),
        triggerType: triggerType || "unknown",
        collectionId,
        collectionName,
        verified: false,
        synced: false,
      });
      return res.status(500).json({ error: "Webhook secret not configured" });
    }

    const isValid = verifyWebflowSignature({
      headers: req.headers as any,
      body: rawBody,
      secret,
    });

    if (!isValid) {
      console.error("[Webhook] Signature verification failed");
      logWebhookEvent({
        timestamp: new Date(),
        triggerType: triggerType || "unknown",
        collectionId,
        collectionName,
        verified: false,
        synced: false,
      });
      return res.status(401).json({ error: "Invalid signature" });
    }

    console.log("[Webhook] Signature verified");

    // Handle different event types
    let synced = false;

    if (!triggerType) {
      console.warn("[Webhook] No trigger type found in payload");
    } else if (triggerType === "site_publish") {
      // Site published - sync all collections
      console.log("[Webhook] Site published - syncing all collections");
      synced = await syncAllCollections();
    } else if (isCMSCollectionEvent(triggerType)) {
      // CMS collection event - sync specific collection
      if (collectionName) {
        console.log(`[Webhook] CMS event - syncing ${collectionName}`);
        synced = await syncCollection(collectionName as any);
      } else {
        console.warn(`[Webhook] Unknown collection ID: ${collectionId}`);
      }
    } else {
      console.log(`[Webhook] Ignoring non-CMS event: ${triggerType}`);
    }

    // Log event
    logWebhookEvent({
      timestamp: new Date(),
      triggerType: triggerType || "unknown",
      collectionId,
      collectionName,
      verified: true,
      synced,
    });

    const duration = Date.now() - startTime;
    console.log(`[Webhook] Processed in ${duration}ms`);

    // Always return 200 OK to Webflow
    return res.status(200).json({
      received: true,
      triggerType,
      collectionName,
      synced,
      duration,
    });
  } catch (error: any) {
    console.error(`[Webhook] Error processing webhook: ${error.message}`);
    
    // Log error event
    logWebhookEvent({
      timestamp: new Date(),
      triggerType: "error",
      collectionId: null,
      collectionName: null,
      verified: false,
      synced: false,
    });

    // Still return 200 to prevent retries
    return res.status(200).json({
      received: true,
      error: error.message,
    });
  }
}

/**
 * Health check endpoint for webhook
 */
export function handleWebhookHealth(req: Request, res: Response) {
  const hasSecret = !!ENV.webflowWebhookSecret;
  const recentEvents = webhookLog.slice(0, 5);

  return res.status(200).json({
    status: "ok",
    configured: hasSecret,
    recentEvents: recentEvents.length,
    lastEvent: recentEvents[0]?.timestamp || null,
  });
}
