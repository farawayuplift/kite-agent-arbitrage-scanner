/**
 * Core Type Definitions for kite-agent-arbitrage-scanner
 * Compatible with KiteAI x402 Protocol Specifications (eip155:2368)
 */

export interface X402PaymentRequirement {
  scheme: "x402";
  network: "kite-testnet" | "kite-mainnet";
  chainId: number; // 2368 for Kite Testnet
  payee: string;
  amount: bigint;
  tokenAddress: string;
  nonce: string;
  expiry: number;
}

export interface X402Receipt {
  receiptId: string;
  payer: string;
  payee: string;
  amount: bigint;
  signature: string;
  timestamp: number;
  blockNumber?: number;
}

export interface AgentConfig {
  agentId: string;
  accountAddress: string;
  rpcEndpoint: string;
  settlementThreshold: bigint;
  timeoutMs: number;
}

export interface ExecutionRecord {
  id: string;
  status: "PENDING" | "VERIFIED" | "FAILED";
  timestamp: number;
  payloadDigest: string;
  receipt?: X402Receipt;
}

const X402_NETWORKS: ReadonlyArray<X402PaymentRequirement["network"]> = [
  "kite-testnet",
  "kite-mainnet",
];

const EXECUTION_STATUSES: ReadonlyArray<ExecutionRecord["status"]> = [
  "PENDING",
  "VERIFIED",
  "FAILED",
];

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/**
 * Type guard for an x402 payment requirement payload.
 * Rejects payloads with missing or malformed fields.
 */
export function isX402PaymentRequirement(
  value: unknown
): value is X402PaymentRequirement {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;

  return (
    candidate.scheme === "x402" &&
    X402_NETWORKS.includes(candidate.network as X402PaymentRequirement["network"]) &&
    isFiniteNumber(candidate.chainId) &&
    isNonEmptyString(candidate.payee) &&
    typeof candidate.amount === "bigint" &&
    isNonEmptyString(candidate.tokenAddress) &&
    isNonEmptyString(candidate.nonce) &&
    isFiniteNumber(candidate.expiry)
  );
}

/**
 * Type guard for an x402 receipt payload.
 */
export function isX402Receipt(value: unknown): value is X402Receipt {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;

  return (
    isNonEmptyString(candidate.receiptId) &&
    isNonEmptyString(candidate.payer) &&
    isNonEmptyString(candidate.payee) &&
    typeof candidate.amount === "bigint" &&
    isNonEmptyString(candidate.signature) &&
    isFiniteNumber(candidate.timestamp) &&
    (candidate.blockNumber === undefined || isFiniteNumber(candidate.blockNumber))
  );
}

/**
 * Type guard for an execution record payload.
 */
export function isExecutionRecord(value: unknown): value is ExecutionRecord {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;

  return (
    isNonEmptyString(candidate.id) &&
    EXECUTION_STATUSES.includes(candidate.status as ExecutionRecord["status"]) &&
    isFiniteNumber(candidate.timestamp) &&
    isNonEmptyString(candidate.payloadDigest) &&
    (candidate.receipt === undefined || isX402Receipt(candidate.receipt))
  );
}

/**
 * Asserts that a value is a valid x402 payment requirement.
 * Throws a descriptive error when validation fails.
 */
export function assertX402PaymentRequirement(
  value: unknown
): asserts value is X402PaymentRequirement {
  if (!isX402PaymentRequirement(value)) {
    throw new Error(
      "Invalid X402PaymentRequirement: expected scheme 'x402', a supported network, chainId, payee, bigint amount, tokenAddress, nonce, and expiry"
    );
  }
}

/**
 * Asserts that a value is a valid x402 receipt.
 * Throws a descriptive error when validation fails.
 */
export function assertX402Receipt(value: unknown): asserts value is X402Receipt {
  if (!isX402Receipt(value)) {
    throw new Error(
      "Invalid X402Receipt: expected receiptId, payer, payee, bigint amount, signature, and timestamp"
    );
  }
}
