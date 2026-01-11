/**
 * The type of stock operation that can be performed
 * - 'buy': Purchase shares
 * - 'sell': Sell shares
 */
export type OperationType = "buy" | "sell";

/**
 * Raw operation data as it comes from the JSON input
 * 
 * This represents the input format with kebab-case property names.
 * Each line of input contains an array of these operations.
 */
export interface RawOperation {
  /** The type of operation: 'buy' or 'sell' */
  operation: OperationType;
  /** Price per share (unit price) */
  "unit-cost": number;
  /** Number of shares being traded */
  quantity: number;
}

/**
 * Tax calculation result for a single operation
 * 
 * This is what gets returned for each operation after processing.
 * The tax value is always formatted to 2 decimal places.
 */
export interface TaxResult {
  /** The amount of tax due for this operation (0.00 if no tax is owed) */
  tax: number;
}