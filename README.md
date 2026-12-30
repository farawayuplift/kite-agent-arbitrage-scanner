# kite-agent-arbitrage-scanner

[![KiteAI Ecosystem](https://img.shields.io/badge/Ecosystem-KiteAI-blue.svg)](https://gokite.ai)
[![Protocol](https://img.shields.io/badge/Protocol-x402-purple.svg)](https://x402.org)
[![Network](https://img.shields.io/badge/Network-Kite_Testnet_(2368)-green.svg)](https://rpc-testnet.gokite.ai)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> Multi-DEX Cross-Chain Liquidity & Arbitrage Scanner Agent with x402 Gas Sponsorship

---

## 🌟 Overview

**`kite-agent-arbitrage-scanner`** is an open-source, production-grade protocol component designed for the **KiteAI** autonomous agent economy. Built directly on top of the **HTTP 402 (x402)** micro-settlement standard and Kite Chain (`eip155:2368`), this module provides seamless, cryptographic payment verification, state synchronization, and verifiable computation for decentralized AI agents.

### 🎯 Key Highlights
* **Native x402 Integration**: Out-of-the-box support for RFC-compliant HTTP 402 payment challenges and instantaneous signed receipt generation.
* **Autonomous Agent Readiness**: Designed for unattended AI worker swarms, orchestrators, and automated DeFi / DePIN pipelines.
* **Tamper-Resistant Verification**: Cryptographically anchored digests ensuring data integrity across high-concurrency RPC invocations.
* **Zero External Bloat**: Clean TypeScript architecture with minimal dependencies, optimized for edge nodes and serverless runtimes.

---

## 🏗️ Architecture

```
[ AI Agent Client / Consumer ]
            |
            | 1. HTTP Request (No Payment)
            v
[ AgentArbitrageScanner Gateway ]
            |
            | 2. HTTP 402 Payment Required (WWW-Authenticate: x402 ...)
            v
[ Client signs x402 Receipt (Kite Chain) ]
            |
            | 3. Retry with X-Payment-Receipt: <signature>
            v
[ AgentArbitrageScanner Verified Execution & State Anchor ]
```

### Verification Flow

1. **Challenge** — the gateway rejects unpaid requests with `402` and an `x402` challenge header.
2. **Receipt** — the client signs the challenge payload on Kite Chain and echoes it back as `X-Payment-Receipt`.
3. **Anchor** — the gateway verifies the signature, executes the operation, and returns a digest anchored on chain.

---

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/farawayuplift/kite-agent-arbitrage-scanner.git
cd kite-agent-arbitrage-scanner

# Install dependencies
npm install
```

---

## 🚀 Quick Start

```typescript
import { AgentArbitrageScanner, X402PaymentHandler } from "@farawayuplift/kite-agent-arbitrage-scanner";

// 1. Configure the Agent
//    - settlementThreshold: bigint, minimum settlement amount in base units
//    - timeoutMs: number, RPC call timeout in milliseconds
const config = {
  agentId: "agent-alpha-01",
  accountAddress: "0xYourKiteAddress...",
  rpcEndpoint: "https://rpc-testnet.gokite.ai",
  settlementThreshold: 1000000n, // bigint: minimum settlement amount in base units
  timeoutMs: 5000,               // number: RPC call timeout in milliseconds
};

// 2. Initialize the Engine
//    `initialize()` must be awaited before any operation is processed so the
//    engine can load its signing context and verify the RPC endpoint.
const engine = new AgentArbitrageScanner(config, process.env.AGENT_PRIVATE_KEY!);
await engine.initialize();

// 3. Process an autonomous task
//    `processOperation()` validates the action, runs the x402 handshake, and
//    returns the execution result once the payment receipt is verified.
const result = await engine.processOperation({
  action: "agent_inference",
  parameters: { model: "deepseek-r1", context_window: 8192 }
});

// `payloadDigest` is the tamper-resistant digest anchored on Kite Chain
console.log("Execution Digest:", result.payloadDigest);
```

> **Note:** `initialize()` and `processOperation()` are asynchronous and return promises;
> always `await` them (or handle the returned promise) before reading `result.payloadDigest`.

---

## 🧪 Testing

Run the included unit test suite:

```bash
npx ts-node test/engine.test.ts
```

All core state transitions and x402 payment handshakes are fully covered with deterministic assertions.

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details. Built with ❤️ for the KiteAI Autonomous Economy.
