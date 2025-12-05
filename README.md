# 🌐 FHE Cross-Chain AMM

<div align="center">

**Privacy-preserving Automated Market Maker with cross-chain swaps using NEAR Intents and Fully Homomorphic Encryption (FHE)**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Solidity](https://img.shields.io/badge/Solidity-363636?logo=solidity&logoColor=white)](https://soliditylang.org/)
[![NEAR](https://img.shields.io/badge/NEAR-000000?logo=near&logoColor=white)](https://near.org/)

</div>

## 📖 Overview

This project demonstrates a revolutionary approach to decentralized finance by combining **Fully Homomorphic Encryption (FHE)** with **NEAR Intents Protocol** to create a privacy-preserving, cross-chain Automated Market Maker (AMM). Users can perform confidential swaps across different blockchain networks while maintaining complete transaction privacy.

### 🔄 How It Works

![Cross-Chain Swap Flow](./Flowchart.jpeg)

The system enables seamless cross-chain swaps through the following process:

1. **User Selection**: Users select tokens for swap (e.g., ZEC to WZEC)
2. **NEAR Intents Creation**: The system creates NEAR Intents for cross-chain execution
3. **Solver Network**: Specialized solvers process the intent and find optimal execution paths
4. **Destination Chain Execution**: The swap is executed on the target blockchain
5. **Privacy Preservation**: Users receive WZEC tokens that can be used in privacy pools (dark pools)

## ✨ Key Features

### 🔒 **Privacy-First Design**

- **FHE Encryption**: All transaction amounts and balances are encrypted using Fully Homomorphic Encryption
- **Confidential Trading**: Trade without revealing transaction amounts or wallet balances
- **Dark Pool Integration**: Support for private liquidity pools

### 🌍 **Cross-Chain Interoperability**

- **NEAR Intents Protocol**: Seamless cross-chain swaps without bridges
- **Multi-Chain Support**: Support for Ethereum, NEAR, and other EVM-compatible chains
- **Solver Network**: Decentralized solver network for optimal execution


## 🔧 Core Functionality

#### AMM Operations (`/amm`)

- **Token Swapping**: Swap between supported tokens with privacy options
- **Liquidity Provision**: Add/remove liquidity from pools
- **Privacy Toggle**: Switch between public and private transaction modes
- **Real-time Pricing**: Dynamic pricing based on pool reserves

#### Cross-Chain Swaps (`/crosschain`)

- **Multi-Chain Support**: Swap tokens across different blockchains
- **NEAR Intents**: Leverage NEAR's intent-based execution
- **Solver Integration**: Automatic routing through solver network
- **Demo Mode**: Try USDC → ZEC swap with test amounts

#### Transaction Explorer (`/explorer`)

- **Live Monitoring**: Real-time transaction updates
- **Privacy Analytics**: View encrypted data without revealing details
- **Cross-Chain Tracking**: Monitor transactions across chains
- **Historical Data**: Access past transaction records


### Privacy & Cross-Chain

- **FHE (Fully Homomorphic Encryption)**: Transaction privacy
- **NEAR Intents Protocol**: Cross-chain execution
- **Solver Network**: Decentralized execution layer

## 🧪 Demo Walkthrough

### 1. Initial Setup

```bash
# Connect MetaMask to local network
Network Name: Anvil Local
RPC URL: http://localhost:8545
Chain ID: 31337
Currency Symbol: ETH
```

### 2. Cross-Chain Swap Demo

1. Navigate to `/crosschain`
2. Select USDC → ZEC swap
3. Enter amount (try "1" for demo)
4. Confirm transaction in MetaMask
5. Monitor progress in real-time
6. Receive WZEC tokens for dark pool usage

### 3. Privacy Features

1. Go to `/amm`
2. Toggle privacy mode ON
3. Perform a swap with encrypted amounts
4. Check `/explorer` to see encrypted transaction data

### 4. Liquidity Provision

1. On `/amm`, switch to "Liquidity" tab
2. Add liquidity to a pool
3. Earn trading fees from swaps
4. Remove liquidity when desired

## 🔐 Privacy Implementation

### FHE Integration

- **Encrypted Balances**: User balances are stored in encrypted form
- **Confidential Computations**: Swap calculations performed on encrypted data
- **Zero-Knowledge Proofs**: Validate transactions without revealing amounts
- **Privacy Pools**: Support for completely private liquidity pools

### Security Features

- **Non-custodial**: Users maintain control of their private keys
- **Audited Contracts**: Smart contracts follow security best practices
- **MEV Protection**: Built-in protection against Maximum Extractable Value attacks
- **Slippage Protection**: Automatic slippage tolerance management

## 🌐 Cross-Chain Architecture

### NEAR Intents Protocol

- **Intent Creation**: Users express desired outcomes rather than specific transactions
- **Solver Network**: Decentralized network finds optimal execution paths
- **Cross-Chain Execution**: Seamless execution across multiple blockchains
- **Atomic Swaps**: Ensure all-or-nothing transaction completion

### Supported Networks

- **Ethereum**: Primary smart contract deployment
- **NEAR Protocol**: Intent processing and cross-chain coordination
- **EVM Chains**: Compatible with all Ethereum Virtual Machine chains
- **Future Expansion**: Planned support for Bitcoin, Solana, and other major chains



## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **NEAR Protocol** for the innovative Intents framework
- **FHE Community** for privacy-preserving computation research
- **Ethereum Foundation** for the foundational blockchain infrastructure

---

<div align="center">

**Built with ❤️ using NEAR Intents Protocol for seamless cross-chain interoperability**


</div>
