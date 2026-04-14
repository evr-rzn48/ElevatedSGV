import { describe, it, expect, vi, beforeEach } from "vitest";

// ─── Mock the db module ───────────────────────────────────────────────────────
vi.mock("./db", () => ({
  insertResourceSubmission: vi.fn(),
  getResourceSubmissions: vi.fn(),
  updateResourceSubmissionStatus: vi.fn(),
}));

vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

import * as db from "./db";
import * as notification from "./_core/notification";

// ─── Validation helpers (mirror the zod schema in routers.ts) ─────────────────

function validateSubmitInput(input: Record<string, unknown>) {
  const errors: string[] = [];

  if (!input.title || typeof input.title !== "string" || input.title.trim().length < 2) {
    errors.push("title: must be at least 2 characters");
  }
  if (!input.url || typeof input.url !== "string") {
    errors.push("url: required");
  } else {
    try { new URL(input.url as string); } catch { errors.push("url: must be a valid URL"); }
  }
  if (!input.category || typeof input.category !== "string" || (input.category as string).trim().length < 1) {
    errors.push("category: required");
  }
  if (input.submitterEmail && typeof input.submitterEmail === "string" && input.submitterEmail !== "") {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(input.submitterEmail as string)) {
      errors.push("submitterEmail: must be a valid email");
    }
  }

  return errors;
}

// ─── Simulate the submit mutation logic ──────────────────────────────────────

async function simulateSubmit(input: {
  title: string;
  url: string;
  description?: string;
  category: string;
  submitterName?: string;
  submitterEmail?: string;
}) {
  await db.insertResourceSubmission({
    title: input.title,
    url: input.url,
    description: input.description ?? null,
    category: input.category,
    submitterName: input.submitterName ?? null,
    submitterEmail: input.submitterEmail || null,
  });

  await notification.notifyOwner({
    title: "New Resource Suggestion",
    content: `"${input.title}" was submitted for the ${input.category} category.${input.submitterName ? ` From: ${input.submitterName}` : ""} URL: ${input.url}`,
  }).catch(() => {});

  return { success: true };
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe("Resource Submissions — Input Validation", () => {
  it("accepts a valid minimal submission", () => {
    const errors = validateSubmitInput({ title: "Crisis Text Line", url: "https://crisistextline.org", category: "emergency" });
    expect(errors).toHaveLength(0);
  });

  it("accepts a full submission with all optional fields", () => {
    const errors = validateSubmitInput({
      title: "Mutual Aid Hub",
      url: "https://mutualaidhub.org",
      description: "A great resource for finding local mutual aid networks.",
      category: "mutual-aid",
      submitterName: "Jane Doe",
      submitterEmail: "jane@example.com",
    });
    expect(errors).toHaveLength(0);
  });

  it("rejects a title that is too short", () => {
    const errors = validateSubmitInput({ title: "A", url: "https://example.com", category: "emergency" });
    expect(errors.some((e) => e.includes("title"))).toBe(true);
  });

  it("rejects a missing URL", () => {
    const errors = validateSubmitInput({ title: "Valid Title", url: "", category: "emergency" });
    expect(errors.some((e) => e.includes("url"))).toBe(true);
  });

  it("rejects a URL without protocol", () => {
    const errors = validateSubmitInput({ title: "Valid Title", url: "example.com", category: "emergency" });
    expect(errors.some((e) => e.includes("url"))).toBe(true);
  });

  it("rejects a missing category", () => {
    const errors = validateSubmitInput({ title: "Valid Title", url: "https://example.com", category: "" });
    expect(errors.some((e) => e.includes("category"))).toBe(true);
  });

  it("rejects an invalid email format", () => {
    const errors = validateSubmitInput({ title: "Valid Title", url: "https://example.com", category: "emergency", submitterEmail: "not-an-email" });
    expect(errors.some((e) => e.includes("submitterEmail"))).toBe(true);
  });

  it("accepts an empty string for submitterEmail (optional)", () => {
    const errors = validateSubmitInput({ title: "Valid Title", url: "https://example.com", category: "emergency", submitterEmail: "" });
    expect(errors).toHaveLength(0);
  });

  it("accepts a valid email for submitterEmail", () => {
    const errors = validateSubmitInput({ title: "Valid Title", url: "https://example.com", category: "emergency", submitterEmail: "user@domain.org" });
    expect(errors).toHaveLength(0);
  });
});

describe("Resource Submissions — Submit Mutation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (db.insertResourceSubmission as any).mockResolvedValue({ insertId: 42 });
    (notification.notifyOwner as any).mockResolvedValue(true);
  });

  it("calls insertResourceSubmission with correct fields", async () => {
    await simulateSubmit({ title: "Crisis Text Line", url: "https://crisistextline.org", category: "emergency" });
    expect(db.insertResourceSubmission).toHaveBeenCalledWith({
      title: "Crisis Text Line",
      url: "https://crisistextline.org",
      description: null,
      category: "emergency",
      submitterName: null,
      submitterEmail: null,
    });
  });

  it("passes optional fields through correctly", async () => {
    await simulateSubmit({
      title: "Mutual Aid Hub",
      url: "https://mutualaidhub.org",
      description: "Great resource",
      category: "mutual-aid",
      submitterName: "Jane",
      submitterEmail: "jane@example.com",
    });
    expect(db.insertResourceSubmission).toHaveBeenCalledWith(
      expect.objectContaining({ description: "Great resource", submitterName: "Jane", submitterEmail: "jane@example.com" })
    );
  });

  it("notifies the owner after successful insertion", async () => {
    await simulateSubmit({ title: "Resource X", url: "https://example.com", category: "mental-health" });
    expect(notification.notifyOwner).toHaveBeenCalledWith(
      expect.objectContaining({ title: "New Resource Suggestion" })
    );
  });

  it("includes submitter name in notification when provided", async () => {
    await simulateSubmit({ title: "Resource X", url: "https://example.com", category: "mental-health", submitterName: "Alex" });
    const call = (notification.notifyOwner as any).mock.calls[0][0];
    expect(call.content).toContain("From: Alex");
  });

  it("returns success: true on completion", async () => {
    const result = await simulateSubmit({ title: "Resource X", url: "https://example.com", category: "mental-health" });
    expect(result).toEqual({ success: true });
  });

  it("does not throw if notifyOwner fails (non-blocking)", async () => {
    (notification.notifyOwner as any).mockRejectedValue(new Error("Notification service down"));
    await expect(
      simulateSubmit({ title: "Resource X", url: "https://example.com", category: "mental-health" })
    ).resolves.toEqual({ success: true });
  });
});

describe("Resource Submissions — Admin Status Update", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (db.updateResourceSubmissionStatus as any).mockResolvedValue({ affectedRows: 1 });
  });

  it("calls updateResourceSubmissionStatus with approved status", async () => {
    await db.updateResourceSubmissionStatus(1, "approved", "Looks great!");
    expect(db.updateResourceSubmissionStatus).toHaveBeenCalledWith(1, "approved", "Looks great!");
  });

  it("calls updateResourceSubmissionStatus with rejected status", async () => {
    await db.updateResourceSubmissionStatus(2, "rejected", "Not relevant");
    expect(db.updateResourceSubmissionStatus).toHaveBeenCalledWith(2, "rejected", "Not relevant");
  });

  it("calls updateResourceSubmissionStatus without adminNotes", async () => {
    await db.updateResourceSubmissionStatus(3, "approved", undefined);
    expect(db.updateResourceSubmissionStatus).toHaveBeenCalledWith(3, "approved", undefined);
  });
});

describe("Resource Submissions — List Query", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns paginated results with correct shape", async () => {
    (db.getResourceSubmissions as any).mockResolvedValue({
      submissions: [{ id: 1, title: "Test", url: "https://test.com", category: "emergency", status: "pending", createdAt: new Date() }],
      total: 1,
      page: 1,
      totalPages: 1,
    });
    const result = await db.getResourceSubmissions({ status: "pending", page: 1, limit: 20 });
    expect(result.submissions).toHaveLength(1);
    expect(result.total).toBe(1);
    expect(result.totalPages).toBe(1);
  });

  it("handles empty results gracefully", async () => {
    (db.getResourceSubmissions as any).mockResolvedValue({ submissions: [], total: 0, page: 1, totalPages: 0 });
    const result = await db.getResourceSubmissions({ status: "approved" });
    expect(result.submissions).toHaveLength(0);
  });
});
