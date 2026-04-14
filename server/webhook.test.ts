import { describe, it, expect } from "vitest";
import crypto from "crypto";
import {
  verifyWebflowSignature,
  extractCollectionId,
  extractTriggerType,
  isCMSCollectionEvent,
  getCollectionName,
} from "./_core/webhookVerify";

describe("Webflow Webhook Integration", () => {
  const testSecret = "test_webhook_secret_key_12345";

  describe("Signature Verification", () => {
    it("should verify valid signature", () => {
      const timestamp = Date.now().toString();
      const body = JSON.stringify({ test: "data" });
      const data = `${timestamp}:${body}`;
      const signature = crypto
        .createHmac("sha256", testSecret)
        .update(data)
        .digest("hex");

      const result = verifyWebflowSignature({
        headers: {
          "x-webflow-timestamp": timestamp,
          "x-webflow-signature": signature,
        },
        body,
        secret: testSecret,
      });

      expect(result).toBe(true);
    });

    it("should reject invalid signature", () => {
      const timestamp = Date.now().toString();
      const body = JSON.stringify({ test: "data" });
      const invalidSignature = "invalid_signature_hex_string";

      const result = verifyWebflowSignature({
        headers: {
          "x-webflow-timestamp": timestamp,
          "x-webflow-signature": invalidSignature,
        },
        body,
        secret: testSecret,
      });

      expect(result).toBe(false);
    });

    it("should reject missing headers", () => {
      const result = verifyWebflowSignature({
        headers: {},
        body: JSON.stringify({ test: "data" }),
        secret: testSecret,
      });

      expect(result).toBe(false);
    });

    it("should reject old timestamps (replay attack)", () => {
      const oldTimestamp = (Date.now() - 400000).toString(); // 6+ minutes ago
      const body = JSON.stringify({ test: "data" });
      const data = `${oldTimestamp}:${body}`;
      const signature = crypto
        .createHmac("sha256", testSecret)
        .update(data)
        .digest("hex");

      const result = verifyWebflowSignature({
        headers: {
          "x-webflow-timestamp": oldTimestamp,
          "x-webflow-signature": signature,
        },
        body,
        secret: testSecret,
      });

      expect(result).toBe(false);
    });

    it("should reject future timestamps", () => {
      const futureTimestamp = (Date.now() + 100000).toString();
      const body = JSON.stringify({ test: "data" });
      const data = `${futureTimestamp}:${body}`;
      const signature = crypto
        .createHmac("sha256", testSecret)
        .update(data)
        .digest("hex");

      const result = verifyWebflowSignature({
        headers: {
          "x-webflow-timestamp": futureTimestamp,
          "x-webflow-signature": signature,
        },
        body,
        secret: testSecret,
      });

      expect(result).toBe(false);
    });

    it("should reject tampered body", () => {
      const timestamp = Date.now().toString();
      const originalBody = JSON.stringify({ test: "data" });
      const tamperedBody = JSON.stringify({ test: "tampered" });
      const data = `${timestamp}:${originalBody}`;
      const signature = crypto
        .createHmac("sha256", testSecret)
        .update(data)
        .digest("hex");

      const result = verifyWebflowSignature({
        headers: {
          "x-webflow-timestamp": timestamp,
          "x-webflow-signature": signature,
        },
        body: tamperedBody, // Different from signed body
        secret: testSecret,
      });

      expect(result).toBe(false);
    });
  });

  describe("Payload Extraction", () => {
    it("should extract collection ID from payload", () => {
      const payload = {
        collectionId: "699b267ad5e804df96eeddd1",
        triggerType: "collection_item_created",
      };

      const collectionId = extractCollectionId(payload);
      expect(collectionId).toBe("699b267ad5e804df96eeddd1");
    });

    it("should extract collection ID from nested structure", () => {
      const payload = {
        collection: {
          _id: "699b2706df79c913d0f7ca88",
        },
        triggerType: "collection_item_changed",
      };

      const collectionId = extractCollectionId(payload);
      expect(collectionId).toBe("699b2706df79c913d0f7ca88");
    });

    it("should return null for missing collection ID", () => {
      const payload = {
        triggerType: "site_publish",
      };

      const collectionId = extractCollectionId(payload);
      expect(collectionId).toBeNull();
    });

    it("should extract trigger type from payload", () => {
      const payload = {
        triggerType: "collection_item_created",
        collectionId: "699b267ad5e804df96eeddd1",
      };

      const triggerType = extractTriggerType(payload);
      expect(triggerType).toBe("collection_item_created");
    });

    it("should return null for missing trigger type", () => {
      const payload = {
        collectionId: "699b267ad5e804df96eeddd1",
      };

      const triggerType = extractTriggerType(payload);
      expect(triggerType).toBeNull();
    });
  });

  describe("Event Type Detection", () => {
    it("should identify CMS collection events", () => {
      expect(isCMSCollectionEvent("collection_item_created")).toBe(true);
      expect(isCMSCollectionEvent("collection_item_changed")).toBe(true);
      expect(isCMSCollectionEvent("collection_item_deleted")).toBe(true);
      expect(isCMSCollectionEvent("collection_item_unpublished")).toBe(true);
    });

    it("should reject non-CMS events", () => {
      expect(isCMSCollectionEvent("site_publish")).toBe(false);
      expect(isCMSCollectionEvent("form_submission")).toBe(false);
      expect(isCMSCollectionEvent("page_created")).toBe(false);
    });
  });

  describe("Collection Name Mapping", () => {
    it("should map blog posts collection ID", () => {
      const name = getCollectionName("699b267ad5e804df96eeddd1");
      expect(name).toBe("blogPosts");
    });

    it("should map portfolio collection ID", () => {
      const name = getCollectionName("699b2706df79c913d0f7ca88");
      expect(name).toBe("portfolio");
    });

    it("should map resources collection ID", () => {
      const name = getCollectionName("699b2756df79c913d0f7dba4");
      expect(name).toBe("resources");
    });

    it("should return null for unknown collection ID", () => {
      const name = getCollectionName("unknown_collection_id");
      expect(name).toBeNull();
    });
  });

  describe("Webhook Endpoint", () => {
    it("should have webhook health endpoint available", async () => {
      const response = await fetch("http://localhost:3000/api/webhooks/webflow/health");
      expect(response.status).toBe(200);
      
      const data = await response.json();
      expect(data).toHaveProperty("status");
      expect(data.status).toBe("ok");
      expect(data).toHaveProperty("configured");
      expect(data).toHaveProperty("recentEvents");
    });
  });
});
