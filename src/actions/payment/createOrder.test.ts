import { beforeEach, describe, expect, it, vi } from "vitest";

const { apiMock } = vi.hoisted(() => ({
  apiMock: vi.fn(),
}));

vi.mock("@/shared/api", () => ({ api: apiMock }));

import { createOrderAction } from "./createOrder";
import { PaymentType } from "@/shared/types";

describe("createOrderAction", () => {
  beforeEach(() => {
    apiMock.mockReset();
  });

  it("validates the input and creates a payment order through the API client", async () => {
    const order = { id: "order_123", amount: 2500, currency: "INR" };
    apiMock.mockResolvedValue(order);

    await expect(
      createOrderAction({
        appointmentId: 42,
        paymentType: PaymentType.REGISTRATION_FEE,
      })
    ).resolves.toEqual(order);

    expect(apiMock).toHaveBeenCalledWith("/api/v1/payments/create-order", {
      method: "POST",
      body: {
        appointmentId: 42,
        paymentType: PaymentType.REGISTRATION_FEE,
      },
    });
  });

  it("rejects invalid input without making an API request", async () => {
    await expect(
      createOrderAction({ appointmentId: -1, paymentType: "CASH" })
    ).rejects.toThrow("Invalid input provided");

    expect(apiMock).not.toHaveBeenCalled();
  });
});
