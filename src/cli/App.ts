import { CalculatorResult, RawOperation } from "../domain/types";
import { Operation } from "../domain/Operation";
import { Portfolio } from "../domain/Portfolio";
import { CapitalGainsCalculator } from "../domain/CapitalGainsCalculator";

/**
 * App - The main application class that processes tax calculations
 * 
 * This guy orchestrates the tax calculation process. It takes input data,
 * processes each line as a batch of operations, and returns the calculated results.
 * 
 * How it works:
 * 1. Takes input string with operation data
 * 2. Processes each line as a separate batch of operations
 * 3. Calculates capital gains tax for each operation
 * 4. Returns formatted JSON results
 * 
 * Note: I/O operations (reading stdin/files) are handled externally,
 * keeping this class focused on business logic orchestration.
 */
export class App {
  /**
   * Processes the input string containing operation lists and calculates taxes.
   * Each line in the input should contain a JSON array of operations.
   * @param input - Raw input string with one or more lines of operation arrays
   * @returns Formatted output string with tax results for each line
   */
  processInput(input: string): string {
    // Split input into lines, trim whitespace, and remove empty lines
    const lines = input
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const outputs: string[] = [];

    // Process each line independently (each line represents a separate set of operations)
    for (const line of lines) {
      // Parse the JSON array of raw operations
      const rawOperations: RawOperation[] = JSON.parse(line);
      // Convert raw operations to domain Operation objects
      const operations = rawOperations.map(Operation.fromRaw);

      // Create a new portfolio and calculator for this set of operations
      const portfolio = new Portfolio();
      const calculator = new CapitalGainsCalculator(portfolio);

      // Process each operation and calculate the tax due
      const result: CalculatorResult[] = operations.map((op) => {
        const calculatorResult = calculator.processOperation(op);
        return calculatorResult;
      });

      // Add the JSON result for this line to outputs
      outputs.push(JSON.stringify(result));
    }

    // Join all outputs with newlines and add trailing newline if there are results
    return outputs.join("\n") + (outputs.length > 0 ? "\n" : "");
  }
}
