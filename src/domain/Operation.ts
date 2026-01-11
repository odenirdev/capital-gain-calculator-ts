import { OperationType, RawOperation } from "./types";

/**
 * Operation - Represents a single stock operation (buy or sell)
 * 
 * This class is pretty straightforward - it just holds the data for one operation.
 * Each operation has a type (buy/sell), how much each share costs, and how many you're trading.
 * 
 * The cool thing here is that it can calculate the total value of the operation automatically,
 * which makes life easier when we need to figure out taxes and stuff.
 */
export class Operation {
  /**
   * Creates a new Operation instance
   * @param type - The type of operation: 'buy' or 'sell'
   * @param unitCost - How much each share costs (unit price)
   * @param quantity - How many shares are being traded
   */
  constructor(
    public readonly type: OperationType,
    public readonly unitCost: number,
    public readonly quantity: number
  ) {}

  /**
   * Factory method to create an Operation from raw JSON data
   * 
   * This guy converts the JSON format (with kebab-case properties like "unit-cost")
   * into our nice domain object with camelCase properties.
   * 
   * @param raw - The raw operation data from JSON input
   * @returns A new Operation instance
   */
  static fromRaw(raw: RawOperation): Operation {
    return new Operation(raw.operation, raw["unit-cost"], raw.quantity);
  }

  /**
   * Calculates the total value of this operation
   * 
   * Simply multiplies the unit cost by the quantity.
   * For example: if you buy 100 shares at $10 each, this returns 1000.
   * 
   * @returns The total monetary value of the operation
   */
  get totalValue(): number {
    return this.unitCost * this.quantity;
  }
}
