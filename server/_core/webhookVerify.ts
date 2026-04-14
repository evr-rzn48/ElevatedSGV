/**
 * Webflow Webhook Signature Verification
 * 
 * Verifies that incoming webhook requests are genuinely from Webflow
 * by validating HMAC signatures and timestamps.
 */

import crypto from "crypto";

export interface WebhookHeaders {
  "x-webflow-timestamp"?: string;
  "x-webflow-signature"?: string;
}

export interface VerifySignatureParams {
  headers: WebhookHeaders;
  body: string; // Stringified JSON body
  secret: string; // Webhook secret or OAuth client secret
}

/**
 * Verify Webflow webhook signature
 * 
 * @param params - Headers, body, and secret for verification
 * @returns true if signature is valid and timestamp is recent
 */
export function verifyWebflowSignature(params: VerifySignatureParams): boolean {
  const { headers, body, secret } = params;

  try {
    // Extract headers
    const timestamp = headers["x-webflow-timestamp"];
    const providedSignature = headers["x-webflow-signature"];

    if (!timestamp || !providedSignature) {
      console.error("[Webhook] Missing required headers");
      return false;
    }

    // Convert timestamp to integer
    const requestTimestamp = parseInt(timestamp, 10);
    if (isNaN(requestTimestamp)) {
      console.error("[Webhook] Invalid timestamp format");
      return false;
    }

    // Generate HMAC hash
    const data = `${requestTimestamp}:${body}`;
    const hash = crypto
      .createHmac("sha256", secret)
      .update(data)
      .digest("hex");

    // Compare signatures (timing-safe)
    const hashBuffer = Buffer.from(hash, "hex");
    const signatureBuffer = Buffer.from(providedSignature, "hex");

    if (hashBuffer.length !== signatureBuffer.length) {
      console.error("[Webhook] Signature length mismatch");
      return false;
    }

    if (!crypto.timingSafeEqual(hashBuffer, signatureBuffer)) {
      console.error("[Webhook] Signature verification failed");
      return false;
    }

    // Validate timestamp (within 5 minutes)
    const currentTime = Date.now();
    const age = currentTime - requestTimestamp;

    if (age > 300000) {
      // 5 minutes in milliseconds
      console.error(`[Webhook] Request too old: ${age}ms`);
      return false;
    }

    if (age < 0) {
      console.error("[Webhook] Request timestamp is in the future");
      return false;
    }

    return true;
  } catch (error: any) {
    console.error(`[Webhook] Error verifying signature: ${error.message}`);
    return false;
  }
}

/**
 * Extract collection ID from webhook payload
 */
export function extractCollectionId(payload: any): string | null {
  return payload?.collectionId || payload?.collection?._id || null;
}

/**
 * Extract trigger type from webhook payload
 */
export function extractTriggerType(payload: any): string | null {
  return payload?.triggerType || null;
}

/**
 * Check if webhook event is a CMS collection event
 */
export function isCMSCollectionEvent(triggerType: string): boolean {
  const cmsEvents = [
    "collection_item_created",
    "collection_item_changed",
    "collection_item_deleted",
    "collection_item_unpublished",
  ];
  return cmsEvents.includes(triggerType);
}

/**
 * Map collection ID to collection name
 */
export function getCollectionName(collectionId: string): string | null {
  const collections: Record<string, string> = {
    "699b267ad5e804df96eeddd1": "blogPosts",
    "699b2706df79c913d0f7ca88": "portfolio",
    "699b2756df79c913d0f7dba4": "resources",
  };
  return collections[collectionId] || null;
}
