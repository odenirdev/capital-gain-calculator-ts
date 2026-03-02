import { Operation } from "./Operation";

/**
 * Portfolio - Manages your stock portfolio state
 *
 * This is where we keep track of all the important stuff about your stocks:
 * - How many shares you have
 * - The weighted average price you paid for them
 * - Any losses you've accumulated (so we can deduct them from future profits)
 *
 * The portfolio gets updated with each buy/sell operation and handles all the
 * math for calculating profits, losses, and the weighted average cost.
 */
export class Portfolio {
  /** Current number of shares in the portfolio */
  private _quantity: number = 0;

  /** Weighted average price paid per share */
  private _averagePrice: number = 0;

  /** Total accumulated losses that can offset future profits for tax purposes */
  private _accumulatedLoss: number = 0;

  /** Gets the current quantity of shares */
  get quantity(): number {
    return this._quantity;
  }

  /** Gets the weighted average price per share */
  get averagePrice(): number {
    return this._averagePrice;
  }

  /** Gets the accumulated loss amount available to offset profits */
  get accumulatedLoss(): number {
    return this._accumulatedLoss;
  }

  /**
   * Processes a buy operation and updates the portfolio state
   *
   * This method calculates the new weighted average price based on what you
   * already have and what you're buying. For example, if you have 100 shares
   * at $10 each and buy 100 more at $20, your new average is $15.
   *
   * @param op - The buy operation to process
   */
  buy(op: Operation): void {
    // Converter todos os valores para centavos antes de calcular
    const currentAverageCents = Math.round(this._averagePrice * 100);
    const totalCostCurrentCents = currentAverageCents * this._quantity;
    const totalCostNewCents = Math.round(op.unitCost * 100) * op.quantity;

    const newQuantity = this._quantity + op.quantity;

    if (newQuantity === 0) {
      this._averagePrice = 0;
      this._quantity = 0;
      return;
    }

    // Calcule a nova média ponderada em centavos, sem perder precisão
    const newAverageCents = Math.round(
      (totalCostCurrentCents + totalCostNewCents) / newQuantity,
    );
    this._averagePrice = newAverageCents / 100;
    this._quantity = newQuantity;
  }

  validate(op: Operation) {
    if (op.quantity > this._quantity) {
      return "Can't sell more stocks than you have";
    }

    return "";
  }

  /**
   * Processes a sell operation and calculates profit or loss
   *
   * When you sell, we calculate if you made money or lost money by comparing
   * the sell price to your average cost. The quantity is reduced accordingly.
   *
   * @param op - The sell operation to process
   * @returns The profit (positive) or loss (negative) from this sale
   */
  sell(op: Operation): number {
    // Trabalhar com centavos para evitar erros de ponto flutuante
    const unitCostCents = Math.round(op.unitCost * 100);
    const averagePriceCents = Math.round(this._averagePrice * 100);
    const profitOrLossCents = (unitCostCents - averagePriceCents) * op.quantity;
    this._quantity -= op.quantity;

    // Arredonde o lucro/prejuízo para 2 casas decimais
    return profitOrLossCents / 100;
  }

  /**
   * Adds a loss to the accumulated losses
   *
   * Losses can be used to offset future profits for tax calculation.
   * Only negative values (losses) are accumulated - profits are ignored here.
   *
   * @param loss - The loss amount to add (should be negative, but we take absolute value)
   */
  addLoss(loss: number): void {
    if (loss < 0) return;
    this._accumulatedLoss += loss;
  }

  /**
   * Applies accumulated losses to reduce taxable profit
   *
   * This is the magic that lets you use past losses to reduce taxes on current profits.
   * If you have accumulated losses, they get deducted from the profit, reducing
   * what you'll pay taxes on. The accumulated loss is reduced by whatever we use.
   *
   * @param profit - The profit amount to potentially reduce
   * @returns The adjusted profit after applying losses (taxable amount)
   */
  applyLossToProfit(profit: number): number {
    // No profit or no losses to apply? Just return as-is
    if (profit <= 0 || this._accumulatedLoss <= 0) {
      return profit;
    }

    // Use as much accumulated loss as possible, but not more than the profit
    const offset = Math.min(profit, this._accumulatedLoss);
    this._accumulatedLoss -= offset;

    return profit - offset;
  }
}
