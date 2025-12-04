// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script} from "forge-std/Script.sol";
import {console} from "forge-std/console.sol";
import {SimpleWrappedZEC} from "../contracts/SimpleWrappedZEC.sol";
import {SimpleMockERC20} from "../contracts/SimpleMockERC20.sol";
import {FheAmmPool} from "../contracts/FheAmmPool.sol";
import {CrossChainBridge} from "../contracts/CrossChainBridge.sol";

contract DeploySimple is Script {
    function run() external {
        uint256 deployerPrivateKey = 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80;
        address deployer = vm.addr(deployerPrivateKey);

        console.log("Starting Simple FHE Dark Pool AMM deployment...");
        console.log("Deploying contracts with account:", deployer);

        vm.startBroadcast(deployerPrivateKey);

        console.log("\n1. Deploying SimpleWrappedZEC (wZEC)...");
        SimpleWrappedZEC wzec = new SimpleWrappedZEC();
        console.log("SimpleWrappedZEC deployed at:", address(wzec));

        // Deploy SimpleMockERC20
        console.log("\n2. Deploying SimpleMockERC20 (mERC)...");
        SimpleMockERC20 merc = new SimpleMockERC20();
        console.log("SimpleMockERC20 deployed at:", address(merc));

        // Deploy FHE AMM Pool
        console.log("\n3. Deploying FHE AMM Pool...");
        FheAmmPool ammPool = new FheAmmPool(address(wzec), address(merc));
        console.log("FheAmmPool deployed at:", address(ammPool));

        // Deploy Cross-Chain Bridge
        console.log("\n4. Deploying Cross-Chain Bridge...");
        CrossChainBridge bridge = new CrossChainBridge();
        console.log("CrossChainBridge deployed at:", address(bridge));
        
        // Configure supported tokens in bridge
        bridge.setSupportedToken(address(wzec), true);
        bridge.setSupportedToken(address(merc), true);
        console.log("Configured supported tokens in bridge");

        vm.stopBroadcast();

        console.log("\n=== Deployment Summary ===");
        console.log("SimpleWrappedZEC (wZEC):", address(wzec));
        console.log("SimpleMockERC20 (mERC):", address(merc));
        console.log("FheAmmPool:", address(ammPool));
        console.log("CrossChainBridge:", address(bridge));
        console.log("Initial tokens minted to:", deployer);
        
        console.log("\n=== Next Steps ===");
        console.log("1. Update frontend/src/lib/contracts.ts with these addresses:");
        console.log("   wzec:", address(wzec));
        console.log("   merc:", address(merc));
        console.log("   ammPool:", address(ammPool));
        console.log("   bridge:", address(bridge));
        console.log("2. Configure NEAR credentials in backend/env");
        console.log("3. Start backend: cd backend && npm start");
        console.log("4. Start frontend: cd frontend && npm run dev");
        console.log("5. Connect wallet to localhost:8545 (Chain ID: 31337)");
    }
}
