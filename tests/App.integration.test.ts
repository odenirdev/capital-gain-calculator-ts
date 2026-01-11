import { App } from "../src/cli/App";

describe("App Integration Tests", () => {
  let app: App;

  beforeEach(() => {
    app = new App();
  });

  it("case 1: buy and two sells under tax threshold", () => {
    const input =
      '[{"operation":"buy", "unit-cost":10.00, "quantity": 100},' +
      '{"operation":"sell", "unit-cost":15.00, "quantity": 50},' +
      '{"operation":"sell", "unit-cost":15.00, "quantity": 50}]';
    const output = app.processInput(input);
    expect(output).toBe('[{"tax":0},{"tax":0},{"tax":0}]\n');
  });

  it("case 2: buy, sell with profit above threshold, then sell with loss", () => {
    const input =
      '[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},' +
      '{"operation":"sell", "unit-cost":20.00, "quantity": 5000},' +
      '{"operation":"sell", "unit-cost":5.00, "quantity": 5000}]';
    const output = app.processInput(input);
    expect(output).toBe('[{"tax":0},{"tax":10000},{"tax":0}]\n');
  });

  it("case 1 + case 2: independent portfolio state for each line", () => {
    const input =
      '[{"operation":"buy", "unit-cost":10.00, "quantity": 100},' +
      '{"operation":"sell", "unit-cost":15.00, "quantity": 50},' +
      '{"operation":"sell", "unit-cost":15.00, "quantity": 50}]\n' +
      '[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},' +
      '{"operation":"sell", "unit-cost":20.00, "quantity": 5000},' +
      '{"operation":"sell", "unit-cost":5.00, "quantity": 5000}]';
    const output = app.processInput(input);
    expect(output).toBe(
      '[{"tax":0},{"tax":0},{"tax":0}]\n[{"tax":0},{"tax":10000},{"tax":0}]\n'
    );
  });

  it("should return empty string when input is empty or only whitespace", () => {
    expect(app.processInput("")).toBe("");
    expect(app.processInput("   \n   \n")).toBe("");
  });

  it("case 3: buy, sell with loss, then sell with profit and deduction", () => {
    const input =
      '[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},' +
      '{"operation":"sell", "unit-cost":5.00, "quantity": 5000},' +
      '{"operation":"sell", "unit-cost":20.00, "quantity": 3000}]';
    const output = app.processInput(input);
    expect(output).toBe('[{"tax":0},{"tax":0},{"tax":1000}]\n');
  });

  it("case 4: sell with loss followed by profit with deduction", () => {
    const input = `[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"sell", "unit-cost":5.00, "quantity": 5000},{"operation":"sell", "unit-cost":20.00, "quantity": 3000}]`;
    const output = app.processInput(input);

    expect(output).toBe('[{"tax":0},{"tax":0},{"tax":1000}]\n');
  });

  it("case 5: weighted average, sell with no profit, then sell with profit and tax", () => {
    const input =
      '[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},' +
      '{"operation":"buy", "unit-cost":25.00, "quantity": 5000},' +
      '{"operation":"sell", "unit-cost":15.00, "quantity": 10000},' +
      '{"operation":"sell", "unit-cost":25.00, "quantity": 5000}]';
    const output = app.processInput(input);
    expect(output).toBe('[{"tax":0},{"tax":0},{"tax":0},{"tax":10000}]\n');
  });

  it("case 6: loss, deduction, and tax after loss is exhausted", () => {
    const input =
      '[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},' +
      '{"operation":"sell", "unit-cost":2.00, "quantity": 5000},' +
      '{"operation":"sell", "unit-cost":20.00, "quantity": 2000},' +
      '{"operation":"sell", "unit-cost":20.00, "quantity": 2000},' +
      '{"operation":"sell", "unit-cost":25.00, "quantity": 1000}]';
    const output = app.processInput(input);
    expect(output).toBe(
      '[{"tax":0},{"tax":0},{"tax":0},{"tax":0},{"tax":3000}]\n'
    );
  });

  it("case 7: loss, deduction, tax, repurchase, new loss, new deduction, and tax", () => {
    const input =
      '[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},' +
      '{"operation":"sell", "unit-cost":2.00, "quantity": 5000},' +
      '{"operation":"sell", "unit-cost":20.00, "quantity": 2000},' +
      '{"operation":"sell", "unit-cost":20.00, "quantity": 2000},' +
      '{"operation":"sell", "unit-cost":25.00, "quantity": 1000},' +
      '{"operation":"buy", "unit-cost":20.00, "quantity": 10000},' +
      '{"operation":"sell", "unit-cost":15.00, "quantity": 5000},' +
      '{"operation":"sell", "unit-cost":30.00, "quantity": 4350},' +
      '{"operation":"sell", "unit-cost":30.00, "quantity": 650}]';
    const output = app.processInput(input);
    expect(output).toBe(
      '[{"tax":0},{"tax":0},{"tax":0},{"tax":0},{"tax":3000},{"tax":0},{"tax":0},{"tax":3700},{"tax":0}]\n'
    );
  });

  it("case 8: high profit and tax in two buy/sell cycles", () => {
    const input =
      '[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},' +
      '{"operation":"sell", "unit-cost":50.00, "quantity": 10000},' +
      '{"operation":"buy", "unit-cost":20.00, "quantity": 10000},' +
      '{"operation":"sell", "unit-cost":50.00, "quantity": 10000}]';
    const output = app.processInput(input);
    expect(output).toBe('[{"tax":0},{"tax":80000},{"tax":0},{"tax":60000}]\n');
  });

  it("case 9: accumulated loss, deduction, and correct tax in multiple operations", () => {
    const input =
      '[{"operation":"buy", "unit-cost":5000.00, "quantity":10},' +
      '{"operation":"sell", "unit-cost":4000.00, "quantity":5},' +
      '{"operation":"buy", "unit-cost":15000.00, "quantity":5},' +
      '{"operation":"buy", "unit-cost":4000.00, "quantity":2},' +
      '{"operation":"buy", "unit-cost":23000.00, "quantity":2},' +
      '{"operation":"sell", "unit-cost":20000.00, "quantity":1},' +
      '{"operation":"sell", "unit-cost":12000.00, "quantity":10},' +
      '{"operation":"sell", "unit-cost":15000.00, "quantity":3}]';
    const output = app.processInput(input);
    expect(output).toBe(
      '[{"tax":0},{"tax":0},{"tax":0},{"tax":0},{"tax":0},{"tax":0},{"tax":1000},{"tax":2400}]\n'
    );
  });

  it("should round tax to 2 decimal places when profit is not integer", () => {
    // Profit of 0.005 * 20% = 0.001, should round to 0.00 (value below tax threshold)
    const input = '[{"operation":"buy", "unit-cost":10.00, "quantity": 1},' +
                  '{"operation":"sell", "unit-cost":10.01, "quantity": 1}]';
    const output = app.processInput(input);
    expect(output).toBe('[{"tax":0},{"tax":0}]\n');

    // Profit of 0.05 * 2001 = 100.05, tax = 20.01
    const input2 = '[{"operation":"buy", "unit-cost":10.00, "quantity": 2001},' +
                   '{"operation":"sell", "unit-cost":10.05, "quantity": 2001}]';
    const output2 = app.processInput(input2);
    expect(output2).toBe('[{"tax":0},{"tax":20.01}]\n');

    // Profit of 0.99 * 2001 = 1980.99, tax = 396.2
    const input3 = '[{"operation":"buy", "unit-cost":10.00, "quantity": 2001},' +
                   '{"operation":"sell", "unit-cost":10.99, "quantity": 2001}]';
    const output3 = app.processInput(input3);
    expect(output3).toBe('[{"tax":0},{"tax":396.2}]\n');
  });
});
