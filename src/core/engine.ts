import crypto from "crypto";
import { AgentConfig, ExecutionRecord, X402Receipt } from "../types";
import { X402PaymentHandler } from "../x402/client";

/**
 * AgentArbitrageScanner
 * Multi-DEX Cross-Chain Liquidity & Arbitrage Scanner Agent with x402 Gas Sponsorship
 */
export class AgentArbitrageScanner {
  private readonly config: AgentConfig;
  private readonly records: Map<string, ExecutionRecord> = new Map();
  private readonly paymentHandler: X402PaymentHandler;

  constructor(config: AgentConfig, privateKey: string) {
    this.config = config;
    this.paymentHandler = new X402PaymentHandler(privateKey, config.accountAddress);
  }

  public initialize(): void {
    console.log(`[AgentArbitrageScanner] Initialized for agent ${this.config.agentId} on Kite Network (chainId: 2368)`);
  }

  public processOperation(payload: Record<string, unknown>, receipt?: X402Receipt): ExecutionRecord {
    // Reject non-object or empty payloads before hashing to avoid persisting malformed records.
    if (payload === null || typeof payload !== "object" || Array.isArray(payload)) {
      throw new TypeError("[AgentArbitrageScanner] payload must be a non-null plain object");
    }
    if (Object.keys(payload).length === 0) {
      throw new Error("[AgentArbitrageScanner] payload must not be empty");
    }
    // Guard against null/non-object receipts so status cannot be marked VERIFIED incorrectly.
    if (receipt !== undefined && (receipt === null || typeof receipt !== "object" || Array.isArray(receipt))) {
      throw new TypeError("[AgentArbitrageScanner] receipt must be a valid object when provided");
    }
    // A receipt without a usable transaction hash cannot prove on-chain settlement.
    if (receipt !== undefined && (typeof receipt.txHash !== "string" || receipt.txHash.trim().length === 0)) {
      throw new Error("[AgentArbitrageScanner] receipt must include a non-empty txHash");
    }

    const id = `op_${crypto.randomBytes(8).toString("hex")}`;
    const payloadStr = JSON.stringify(payload);
    const digest = crypto.createHash("sha256").update(payloadStr).digest("hex");

    const record: ExecutionRecord = {
      id,
      status: receipt ? "VERIFIED" : "PENDING",
      timestamp: Date.now(),
      payloadDigest: digest,
      receipt,
    };

    this.records.set(id, record);
    return record;
  }

  public getRecord(id: string): ExecutionRecord | undefined {
    // Treat blank IDs as a miss rather than performing a meaningless map lookup.
    if (typeof id !== "string" || id.trim().length === 0) {
      return undefined;
    }
    return this.records.get(id);
  }

  public getStats(): { totalRecords: number; verifiedCount: number } {
    let verified = 0;
    for (const rec of this.records.values()) {
      if (rec.status === "VERIFIED") verified++;
    }
    return { totalRecords: this.records.size, verifiedCount: verified };
  }
}

/**
 * Lightweight edge-case assertions for AgentArbitrageScanner.
 * Kept inline to avoid introducing a new test dependency; can be invoked from a test runner.
 */
export function assertProcessOperationEdgeCases(scanner: AgentArbitrageScanner): void {
  const assertThrows = (fn: () => unknown, label: string): void => {
    let threw = false;
    try {
      fn();
    } catch {
      threw = true;
    }
    if (!threw) {
      throw new Error(`[AgentArbitrageScanner] expected ${label} to throw`);
    }
  };

  // Payload validation edge cases.
  assertThrows(() => scanner.processOperation(null as unknown as Record<string, unknown>), "null payload");
  assertThrows(() => scanner.processOperation([] as unknown as Record<string, unknown>), "array payload");
  assertThrows(() => scanner.processOperation({}), "empty payload");

  // Receipt validation edge cases.
  assertThrows(
    () => scanner.processOperation({ amount: 1 }, null as unknown as X402Receipt),
    "null receipt",
  );
  assertThrows(
    () => scanner.processOperation({ amount: 1 }, { txHash: "   " } as X402Receipt),
    "blank txHash receipt",
  );
  assertThrows(
    () => scanner.processOperation({ amount: 1 }, {} as X402Receipt),
    "missing txHash receipt",
  );

  // Valid receipt yields a VERIFIED record; blank ID lookups miss.
  const verified = scanner.processOperation({ amount: 1 }, { txHash: "0xabc123" } as X402Receipt);
  if (verified.status !== "VERIFIED") {
    throw new Error("[AgentArbitrageScanner] expected VERIFIED status for valid receipt");
  }
  if (scanner.getRecord("   ") !== undefined) {
    throw new Error("[AgentArbitrageScanner] expected blank id lookup to return undefined");
  }
}
