import { Operation } from "../src/domain/Operation";

describe("Operation", () => {
  describe("fromRaw", () => {
    it("should create an operation from raw data", () => {
      const raw = {
        operation: "buy" as const,
        "unit-cost": 10.0,
        quantity: 100,
      };

      const op = Operation.fromRaw(raw);

      expect(op.type).toBe("buy");
      expect(op.unitCost).toBe(10.0);
      expect(op.quantity).toBe(100);
    });
  });

  describe("totalValue", () => {
    it("should calculate total value correctly", () => {
      const op = new Operation("buy", 20.0, 10);
      expect(op.totalValue).toBe(200.0);
    });

    it("should calculate total value for sell operation", () => {
      const op = new Operation("sell", 15.5, 50);
      expect(op.totalValue).toBe(775.0);
    });
  });
});
