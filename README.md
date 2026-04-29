# EGSCOIN (EGS) - Comprehensive DeFi Ecosystem Documentation 🚀

## 1. Project Introduction
EGSCOIN is a full-stack Decentralized Finance (DeFi) platform designed to provide a secure, transparent, and user-friendly environment for cryptocurrency staking and trading. The project bridges the gap between traditional web technologies (Node.js, React) and blockchain protocols (Ethereum/Solidity).

### Project Vision
The primary goal of EGSCOIN is to demonstrate the power of decentralized ledger technology in personal finance. By automating reward distribution through smart contracts, we eliminate the need for central intermediaries, reducing costs and increasing trust.

---

## 2. System Architecture & Data Flow

### 2.1 High-Level Architecture
The system is divided into four distinct layers:

1.  **User Interface (Frontend)**: Built with React.js and IBM Carbon Design. It communicates with both the Ethereum blockchain (via MetaMask/Ethers.js) and our central database (via Axios).
2.  **Decentralized Logic (Smart Contracts)**: Solidity contracts deployed on the Hardhat local network. These handle all token movements, staking locks, and interest calculations.
3.  **Application Server (Backend)**: Node.js/Express server that manages user authentication, transaction logging, and real-time data aggregation.
4.  **Persistent Storage (Database)**: MongoDB stores non-blockchain data such as user profiles and indexed transaction history for fast UI rendering.

### 2.2 Data Flow Diagram
```mermaid
sequenceDiagram
    participant U as User (MetaMask)
    participant F as React Frontend
    participant B as Express Backend
    participant S as Solidity Smart Contract
    participant DB as MongoDB

    U->>F: Sign In / Connect Wallet
    F->>B: Authenticate User (JWT)
    B-->>F: Session Token
    F->>S: Call stake() function
    S-->>U: Request Signature
    U->>S: Sign Transaction
    S->>S: Execute Logic (Update Ledger)
    F->>B: Log Transaction Metadata
    B->>DB: Save to Transaction History
    F->>F: Update Dashboard (Real-time)
```

---

## 3. Module Breakdown

### 3.1 Smart Contracts (The Core)
Located in `/contracts/contracts/`

-   **MockToken.sol**: An ERC-20 compliant token (EGSCOIN). It includes a `mint` function allowing users to obtain test tokens for staking.
-   **DeFiStaking.sol**: The heart of the platform.
    -   `stake(uint256 amount)`: Transfers tokens from user to contract and starts the reward timer.
    -   `withdraw(uint256 amount)`: Allows users to exit their position.
    -   `earned(address account)`: A view function that calculates pending rewards in real-time.
    -   `getReward()`: Transfers earned interest to the user's wallet.

### 3.2 Backend API (The Bridge)
Located in `/backend/`

-   **Auth Module**: Handles registration and login using BCrypt for password hashing and JWT for session security.
-   **Transaction Module**: Listens for frontend signals to log blockchain activities into MongoDB. This allows the "Transaction History" page to load instantly without querying the blockchain every time.
-   **User Model**: Stores name, email, password, and linked wallet address.

### 3.3 Frontend Application (The Interface)
Located in `/frontend/src/`

-   **App.jsx**: Manages global state (Wallet connection, Auth state, Theme).
-   **Dashboard.jsx**: The analytics hub. Uses `recharts` for visual data representation and a heartbeat interval to keep balances fresh.
-   **Staking.jsx**: Handles the interaction with the `DeFiStaking` contract.
-   **Swap.jsx**: Simulates a liquidity pool for ETH/EGS exchange.
-   **Transactions.jsx**: A high-performance table with search and filter capabilities.

---

## 4. Mathematical Models & Logic

### 4.1 Staking Reward Algorithm
Our staking protocol uses a **Linear Interest Distribution** model.

**Formula for Reward Per Token (RPT):**
$$RPT_{n} = RPT_{n-1} + \frac{\Delta t \times R \times 10^{18}}{S_{total}}$$
*Where $\Delta t$ is the time elapsed since the last update, $R$ is the constant reward rate (100 tokens/sec), and $S_{total}$ is the total tokens currently staked by all users.*

### 4.2 Constant Product Swap
The swap simulates a 1 ETH = 1,000 EGS exchange rate.
-   **Input**: $ETH_{amount}$
-   **Output**: $EGS_{amount} = ETH_{amount} \times 1000$
-   **Slippage**: Fixed at 0.5% for demonstration.

---

## 5. Security Protocols

### 5.1 Blockchain Security
-   **Immutability**: Once a transaction is signed and mined, the hash is stored on the blockchain. It cannot be altered.
-   **Digital Signatures**: We use **ECDSA** (Elliptic Curve Digital Signature Algorithm). Every financial move requires the user's private key to sign the message via MetaMask.
-   **SHA-256 Hashing**: Transactions are linked together using SHA-256 hashes, creating the "chain" in blockchain.

### 5.2 Application Security
-   **JWT (JSON Web Tokens)**: All API routes in the backend are protected. The frontend sends the JWT in the `Authorization` header for every request.
-   **CORS Policy**: Restricts API access only to our specific frontend domain.
-   **Input Validation**: Strict validation on both frontend and backend to prevent SQL/NoSQL injection.

---

## 6. Setup & Installation Guide

### Step 1: Blockchain Deployment
1. Navigate to `/contracts`.
2. Run `npx hardhat node`.
3. In a new terminal, run `npx hardhat run scripts/deploy.js --network localhost`.
4. Copy the contract addresses into `frontend/src/contractConfig.json`.

### Step 2: Backend Initialization
1. Navigate to `/backend`.
2. Run `npm install`.
3. Create a `.env` file with `JWT_SECRET` and `MONGO_URI`.
4. Run `npm run dev`.

### Step 3: Frontend Launch
1. Navigate to `/frontend`.
2. Run `npm install`.
3. Run `npm run dev`.

---

## 7. API Endpoint Documentation

### Auth Endpoints (`/api/auth`)
- `POST /register`: Creates a new user account and links a name/email to a password.
- `POST /login`: Validates credentials and returns a JWT session token.
- `GET /me`: (Protected) Returns the current user's profile details.

### Transaction Endpoints (`/api/transactions`)
- `POST /`: (Protected) Logs a new blockchain transaction into the database.
- `GET /`: (Protected) Retrieves the full transaction history for the authenticated user.
- `GET /stats`: (Protected) Returns aggregated volume and activity counts for the dashboard.

---

## 8. Troubleshooting & FAQ

**Q: My transactions aren't showing up on the dashboard.**
- **A:** Ensure your MetaMask is connected to the `Localhost 8545` network and that your Backend server is running. Check your `.env` file for correct MongoDB connection strings.

**Q: I get a "User Rejected" error in MetaMask.**
- **A:** This happens if you cancel the transaction pop-up. Simply try the action again and click "Confirm" in your wallet.

**Q: How do I reset the local blockchain?**
- **A:** Stop the `npx hardhat node` process and restart it. Remember to re-deploy your contracts using the deploy script!

---

## 9. Contributor & Project Info
- **Project Name**: EGSCOIN DeFi Staking Platform
- **Version**: 2.0.0 (Stable)
- **Academic Year**: 2026
- **Department**: Department of Information Technology / Computer Science

---

**© 2026 EGSCOIN DeFi Team. All Rights Reserved.**
**Developed with ❤️ for the Future of Decentralized Finance.**

