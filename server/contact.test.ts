import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the db module to avoid actual database calls
vi.mock("./db", () => ({
  createContactMessage: vi.fn().mockResolvedValue({
    id: 1,
    name: "Test User",
    email: "test@example.com",
    subject: "Test Subject",
    message: "Test message content",
    status: "new",
    createdAt: new Date(),
  }),
  // Provide stubs for other db functions that may be imported
  getSubscriber: vi.fn(),
  addSubscriber: vi.fn(),
  getProducts: vi.fn(),
  getProductById: vi.fn(),
  createOrder: vi.fn(),
  getBlogPosts: vi.fn(),
  getBlogPostBySlug: vi.fn(),
  getMindfulnessPrompts: vi.fn(),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("contact.submit", () => {
  it("accepts a valid contact form submission", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.contact.submit({
      name: "Jane Doe",
      email: "jane@example.com",
      subject: "Collaboration Inquiry",
      message: "I'd love to collaborate on a community project.",
    });

    expect(result).toHaveProperty("success", true);
    expect(result).toHaveProperty("message");
    expect(typeof result.message).toBe("string");
  });

  it("accepts a submission without a subject", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.contact.submit({
      name: "John Doe",
      email: "john@example.com",
      message: "Just saying hello!",
    });

    expect(result).toHaveProperty("success", true);
  });

  it("rejects submission with empty name", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.contact.submit({
        name: "",
        email: "test@example.com",
        message: "Test message",
      })
    ).rejects.toThrow();
  });

  it("rejects submission with invalid email", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.contact.submit({
        name: "Test User",
        email: "not-an-email",
        message: "Test message",
      })
    ).rejects.toThrow();
  });

  it("rejects submission with empty message", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.contact.submit({
        name: "Test User",
        email: "test@example.com",
        message: "",
      })
    ).rejects.toThrow();
  });
});
