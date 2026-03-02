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
      const result = calculator.processOperation(op);

      expect(result.error).toBeUndefined();
      expect(result.tax).toBe(0.0);
    });
  });

  describe("sell operations", () => {
    it("should return zero tax when selling at loss", () => {
      portfolio.buy(new Operation("buy", 10.0, 100));
      const op = new Operation("sell", 5.0, 50);
      const result = calculator.processOperation(op);

      expect(result.error).toBeUndefined();
      expect(result.tax).toBe(0.0);
    });

    it("should return zero tax when sell value is under 20000", () => {
      portfolio.buy(new Operation("buy", 10.0, 100));
      const op = new Operation("sell", 15.0, 50);
      const result = calculator.processOperation(op);

      expect(result.error).toBeUndefined();
      expect(result.tax).toBe(0.0);
    });

    it("should calculate tax when profit exceeds threshold", () => {
      portfolio.buy(new Operation("buy", 10.0, 6000));
      const op = new Operation("sell", 30.0, 1000);
      const result = calculator.processOperation(op);

      expect(result.error).toBeUndefined();
      expect(result.tax).toBe(4000.0);
    });

    it("should accumulate loss for future profit offset", () => {
      portfolio.buy(new Operation("buy", 10.0, 100));
      calculator.processOperation(new Operation("sell", 5.0, 50));
      expect(portfolio.accumulatedLoss).toBe(250.0);
    });

    it("should apply accumulated loss to profit", () => {
      portfolio.buy(new Operation("buy", 10.0, 6000));
      calculator.processOperation(new Operation("sell", 5.0, 50));

      portfolio.buy(new Operation("buy", 10.0, 100));
      const op = new Operation("sell", 30.0, 1000);
      const result = calculator.processOperation(op);

      expect(result.error).toBeUndefined();
      expect(result.tax).toBe(3950.0);
    });

    // ...existing code...
    it("should round tax to 2 decimal places", () => {
      portfolio = new Portfolio();
      calculator = new CapitalGainsCalculator(portfolio);
      portfolio.buy(new Operation("buy", 15.0, 1500));
      const op = new Operation("sell", 25.33, 1500);
      const result = calculator.processOperation(op);

      expect(result.error).toBeUndefined();
      expect(result.tax).toBeCloseTo(3099.0, 2);
    });
  });

  describe("edge cases", () => {
    it("should handle zero profit correctly", () => {
      portfolio.buy(new Operation("buy", 10.0, 100));
      const op = new Operation("sell", 10.0, 100);
      const result = calculator.processOperation(op);

      expect(result.error).toBeUndefined();
      expect(result.tax).toBe(0.0);
    });

    it("should handle exact threshold of 20000", () => {
      portfolio.buy(new Operation("buy", 10.0, 2000));
      const op = new Operation("sell", 10.0, 2000);
      const result = calculator.processOperation(op);

      expect(result.error).toBeUndefined();
      expect(result.tax).toBe(0.0);
    });

    it("should tax profit just above threshold", () => {
      portfolio.buy(new Operation("buy", 10.0, 2001));
      const op = new Operation("sell", 11.0, 2001);
      const result = calculator.processOperation(op);

      expect(result.error).toBeUndefined();
      expect(result.tax).toBeGreaterThan(0);
    });
  });

  describe("validation cases", () => {
    it("should fire 'Can't sell more stocks than you have' error", () => {
      portfolio.buy(new Operation("buy", 10.0, 2001));
      const op = new Operation("sell", 11.0, 2002);
      const result = calculator.processOperation(op);

      expect(result.tax).toBeUndefined();
      expect(result.error).toBe("Can't sell more stocks than you have");
    });
  });
});
