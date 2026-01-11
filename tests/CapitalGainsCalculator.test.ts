import { CapitalGainsCalculator } from "../src/domain/CapitalGainsCalculator";
import { Portfolio } from "../src/domain/Portfolio";
import { Operation } from "../src/domain/Operation";

describe("CapitalGainsCalculator", () => {
  let portfolio: Portfolio;
  let calculator: CapitalGainsCalculator;

  beforeEach(() => {
    portfolio = new Portfolio();
    calculator = new CapitalGainsCalculator(portfolio);
  });

  describe("buy operations", () => {
    it("should return zero tax for buy operation", () => {
      const op = new Operation("buy", 10.0, 100);
      const tax = calculator.processOperation(op);

      expect(tax).toBe(0.0);
    });
  });

  describe("sell operations", () => {
    beforeEach(() => {
      portfolio.buy(new Operation("buy", 10.0, 100));
    });

    it("should return zero tax when selling at loss", () => {
      const op = new Operation("sell", 5.0, 50);
      const tax = calculator.processOperation(op);

      expect(tax).toBe(0.0);
    });

    it("should return zero tax when sell value is under 20000", () => {
      const op = new Operation("sell", 15.0, 50);
      const tax = calculator.processOperation(op);

      expect(tax).toBe(0.0);
    });

    it("should calculate tax when profit exceeds threshold", () => {
      const op = new Operation("sell", 30.0, 1000);
      const tax = calculator.processOperation(op);

      expect(tax).toBe(4000.0);
    });

    it("should accumulate loss for future profit offset", () => {
      calculator.processOperation(new Operation("sell", 5.0, 50));
      expect(portfolio.accumulatedLoss).toBe(250.0);
    });

    it("should apply accumulated loss to profit", () => {
      calculator.processOperation(new Operation("sell", 5.0, 50));

      portfolio.buy(new Operation("buy", 10.0, 100));
      const op = new Operation("sell", 30.0, 1000);
      const tax = calculator.processOperation(op);

      expect(tax).toBe(3950.0);
    });

    // ...existing code...
    it("should round tax to 2 decimal places", () => {
      portfolio = new Portfolio();
      calculator = new CapitalGainsCalculator(portfolio);
      portfolio.buy(new Operation("buy", 15.0, 1500));
      const op = new Operation("sell", 25.33, 1500);
      const tax = calculator.processOperation(op);

      expect(tax).toBeCloseTo(3099.0, 2);
    });
  });

  describe("edge cases", () => {
    it("should handle zero profit correctly", () => {
      portfolio.buy(new Operation("buy", 10.0, 100));
      const op = new Operation("sell", 10.0, 100);
      const tax = calculator.processOperation(op);

      expect(tax).toBe(0.0);
    });

    it("should handle exact threshold of 20000", () => {
      portfolio.buy(new Operation("buy", 10.0, 2000));
      const op = new Operation("sell", 10.0, 2000);
      const tax = calculator.processOperation(op);

      expect(tax).toBe(0.0);
    });

    it("should tax profit just above threshold", () => {
      portfolio.buy(new Operation("buy", 10.0, 2001));
      const op = new Operation("sell", 11.0, 2001);
      const tax = calculator.processOperation(op);

      expect(tax).toBeGreaterThan(0);
    });
  });
});
