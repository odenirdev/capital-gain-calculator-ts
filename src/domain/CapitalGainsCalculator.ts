import { Operation } from "./Operation";
import { Portfolio } from "./Portfolio";
import { CalculatorResult } from "./types";

export class CapitalGainsCalculator {
  private static readonly TAX_RATE = 0.2;
  private static readonly TAX_FREE_SELL_LIMIT = 20000.0;

  constructor(private readonly portfolio: Portfolio) {}

  processOperation(op: Operation): CalculatorResult {
    if (op.type === "buy") {
      this.portfolio.buy(op);
      return { tax: 0 };
    }

    const validate = this.portfolio.validate(op);
    if (validate) {
      return { error: validate };
    }

    const profitOrLoss = this.portfolio.sell(op);

    if (profitOrLoss < 0) {
      this.portfolio.addLoss(-profitOrLoss);
      return { tax: 0 };
    }

    const totalValue = op.totalValue;

    if (totalValue <= CapitalGainsCalculator.TAX_FREE_SELL_LIMIT) {
      return { tax: 0 };
    }

    const taxableProfit = this.portfolio.applyLossToProfit(profitOrLoss);

    if (taxableProfit <= 0) {
      return { tax: 0 };
    }

    // Trabalhar com centavos para evitar erros de ponto flutuante
    const taxCents = Math.round(taxableProfit * 100 * CapitalGainsCalculator.TAX_RATE);
    return { tax: taxCents / 100 };
  }
}
