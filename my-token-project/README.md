# Multi-Signature Wallet — Solidity Smart Contract

## Table of Contents

- [Overview](#-overview)
- [Contract Design](#-contract-design--multi-signature-enforcement)
- [Deployment & Interaction](#-deployment--interaction)
- [Security Considerations](#-security-considerations)
- [Purpose & Real-World Usage](#-purpose--real-world-usage)
- [Reflection](#-final-reflection)

---

##  Overview

This project implements a **Multi-Signature Wallet** in Solidity. It requires multiple designated owners to approve a transaction before it can be executed — eliminating single points of failure and improving on-chain governance.

---

##  Contract Design & Multi-Signature Enforcement

The contract enforces collective ownership through a structured transaction lifecycle.

### Core Architecture

| Property | Description |
|---|---|
| **Owners** | Fixed list defined at deployment |
| **Threshold** | Minimum confirmations required to execute |
| **Confirmation tracking** | Per-owner mapping prevents double-voting |

### Transaction Lifecycle

```
Submit → Confirm (×N) → Execute → (Optional: Revoke)
```

1. **Submit** — An owner proposes a transaction
2. **Confirm** — Other owners approve it
3. **Execute** — Any owner triggers execution once threshold is met
4. **Revoke** *(optional)* — An owner can withdraw their confirmation before execution

### Execution Gate

```solidity
require(
    transaction.numConfirmations >= requiredConfirmations,
    "Not enough confirmations"
);
```

Each transaction stores a `numConfirmations` counter. A mapping prevents any owner from confirming more than once. Execution is blocked until the threshold is satisfied.

---

##  Deployment & Interaction

### Deployment Parameters

```solidity
constructor(address[] memory _owners, uint _required)
```

| Parameter | Description |
|---|---|
| `_owners` | Array of owner wallet addresses |
| `_required` | Minimum approvals needed to execute |

### Interaction Flow

```
1. Owners fund the contract (ETH deposit)
        ↓
2. An owner submits a transaction proposal
        ↓
3. Other owners confirm the transaction
        ↓
4. Threshold reached → any owner executes it
        ↓
5. ETH is transferred to the recipient
```

### Hardhat Commands

```bash
# Deploy to Sepolia testnet
npx hardhat run scripts/deploy.js --network sepolia

# Interact with the deployed contract
npx hardhat run scripts/interact.js --network sepolia
```

---

##  Security Considerations

### Protections Implemented

| Risk | Mitigation |
|---|---|
| Single point of failure | Multiple approvals required before any execution |
| Double confirmation | Per-owner mapping tracks confirmation status |
| Unauthorized access | Only registered owners can submit, confirm, or revoke |
| Transaction re-execution | Executed transactions are flagged `executed = true` |
| Reentrancy | Checks-Effects-Interactions pattern applied before ETH transfer |

### Known Limitations

-  No off-chain signature verification (unlike [Gnosis Safe](https://safe.global/))
-  No timelock mechanism for delayed execution
-  No role hierarchy or dynamic ownership changes post-deployment

---

## Purpose & Real-World Usage

Multi-signature wallets are a foundational primitive in decentralized systems.

### Why They Matter

-  Eliminate single points of failure
-  Protect DAO treasury funds
-  Enforce collective decision-making
-  Reduce risk from compromised private keys

### Where They're Used

| Use Case | Description |
|---|---|
| **DAO Treasuries** | Community funds require multi-party approval |
| **DeFi Governance** | Protocol upgrades and parameter changes |
| **Corporate Wallets** | Team-controlled crypto asset management |
| **Investment Funds** | Custodial control with shared accountability |

---

##  Final Reflection

Multi-signature wallets represent a fundamental shift in blockchain security — moving control from individuals to groups, improving trust, accountability, and resilience.

This implementation demonstrates the core principles behind production-grade systems like **Gnosis Safe**, while maintaining a clean, educational design.
