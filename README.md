# 🌐 FHE Cross-Chain AMM

Privacy-preserving Automated Market Maker with cross-chain swaps using NEAR Intents and Fully Homomorphic Encryption (FHE).

## 🚀 Quick Start

```bash
# 1. Start Anvil (Terminal 1)
anvil --host 0.0.0.0 --port 8545

# 2. Deploy contracts (Terminal 2)
forge script script/DeploySimple.s.sol --rpc-url http://localhost:8545 --broadcast

# 3. Start backend (Terminal 3)
cd backend && npm start

# 4. Start frontend (Terminal 4)
cd frontend && npm run dev
```

## 🎯 Features

- **🔒 Privacy**: FHE-encrypted transactions and balances
- **🌍 Cross-Chain**: NEAR Intents for multi-chain swaps
- **💱 AMM**: Automated market maker with liquidity pools
- **🔍 Explorer**: Real-time transaction monitoring

## 🌐 Access

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Blockchain RPC**: http://localhost:8545

## 🔗 Pages

- `/amm` - Swap & liquidity with privacy toggle
- `/crosschain` - Cross-chain swaps (USDC → ZEC demo)
- `/explorer` - Transaction explorer

## 🛠️ Tech Stack

- **Frontend**: React + TypeScript + Tailwind + Shadcn
- **Backend**: Node.js + Express + NEAR SDK
- **Blockchain**: Foundry + Anvil + OpenZeppelin
- **Privacy**: FHE encryption for confidential transactions

## 📋 Demo

1. Connect MetaMask to localhost:8545 (Chain ID: 31337)
2. Try USDC → ZEC swap on `/crosschain` (enter "1" for demo)
3. Toggle privacy modes on `/amm`
4. View transactions on `/explorer`

---

**Built with NEAR Intents Protocol for seamless cross-chain interoperability**