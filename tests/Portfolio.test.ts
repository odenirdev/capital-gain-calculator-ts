import { Portfolio } from "../src/domain/Portfolio";
import { Operation } from "../src/domain/Operation";

describe("Portfolio", () => {
  let portfolio: Portfolio;

  beforeEach(() => {
    portfolio = new Portfolio();
  });

  describe("buy", () => {
    it("should add stocks on first buy", () => {
      const op = new Operation("buy", 10.0, 100);
      portfolio.buy(op);

      expect(portfolio.quantity).toBe(100);
      expect(portfolio.averagePrice).toBe(10.0);
    });

    it("should calculate weighted average price correctly", () => {
      const op1 = new Operation("buy", 20.0, 10);
      const op2 = new Operation("buy", 10.0, 5);

      portfolio.buy(op1);
      portfolio.buy(op2);

      expect(portfolio.quantity).toBe(15);
      expect(portfolio.averagePrice).toBe(16.67);
    });

    it("should round average price to 2 decimal places", () => {
      const op1 = new Operation("buy", 10.0, 100);
      const op2 = new Operation("buy", 15.0, 50);

      portfolio.buy(op1);
      portfolio.buy(op2);

      expect(portfolio.quantity).toBe(150);
      expect(portfolio.averagePrice).toBe(11.67);
    });

    it("should update average price after multiple buys", () => {
      portfolio.buy(new Operation("buy", 10.0, 100));
      portfolio.buy(new Operation("buy", 25.0, 50));

      expect(portfolio.quantity).toBe(150);
      expect(portfolio.averagePrice).toBe(15.0);
    });

    it("should reset average price and quantity when buy results in zero quantity", () => {
      portfolio.buy(new Operation("buy", 10.0, 100));
      // Buy with negative quantity equal to current quantity
      portfolio.buy(new Operation("buy", 20.0, -100));
      expect(portfolio.quantity).toBe(0);
      expect(portfolio.averagePrice).toBe(0);
    });
  });

  describe("sell", () => {
    beforeEach(() => {
      portfolio.buy(new Operation("buy", 10.0, 100));
    });

    it("should reduce quantity after sell", () => {
      const op = new Operation("sell", 15.0, 50);
      portfolio.sell(op);

      expect(portfolio.quantity).toBe(50);
    });

    it("should calculate profit correctly", () => {
      const op = new Operation("sell", 15.0, 50);
      const profit = portfolio.sell(op);

      expect(profit).toBe(250.0);
    });

    it("should calculate loss correctly", () => {
      const op = new Operation("sell", 5.0, 50);
      const loss = portfolio.sell(op);

      expect(loss).toBe(-250.0);
    });
  });

  describe("accumulated loss", () => {
    it("should add loss when selling at loss", () => {
      portfolio.addLoss(100.0);
      expect(portfolio.accumulatedLoss).toBe(100.0);
    });

    it("should not add negative loss", () => {
      portfolio.addLoss(-50.0);
      expect(portfolio.accumulatedLoss).toBe(0.0);
    });

    it("should apply loss to future profit", () => {
      portfolio.addLoss(100.0);
      const taxableProfit = portfolio.applyLossToProfit(150.0);

      expect(taxableProfit).toBe(50.0);
      expect(portfolio.accumulatedLoss).toBe(0.0);
    });

    it("should partially apply loss when profit is smaller", () => {
      portfolio.addLoss(100.0);
      const taxableProfit = portfolio.applyLossToProfit(50.0);

      expect(taxableProfit).toBe(0.0);
      expect(portfolio.accumulatedLoss).toBe(50.0);
    });

    it("should not apply loss when profit is zero or negative", () => {
      portfolio.addLoss(100.0);
      const taxableProfit = portfolio.applyLossToProfit(0.0);

      expect(taxableProfit).toBe(0.0);
      expect(portfolio.accumulatedLoss).toBe(100.0);
    });
  });

  describe("validate", () => {
    it("should return error string", () => {
      const op = new Operation("sell", 5.0, 50);
      const result = portfolio.validate(op);

      expect(result).toBe("Can't sell more stocks than you have");
    });
  });
});
