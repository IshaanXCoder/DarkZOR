// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./SimpleFHERC20.sol";

/**
 * @title SimpleWrappedZEC
 * @dev Simplified FHERC20 implementation of Wrapped ZEC token
 */
contract SimpleWrappedZEC is SimpleFHERC20 {
    address public immutable owner;

    constructor() SimpleFHERC20("Wrapped ZEC", "wZEC", 18) {
        owner = msg.sender;
        
        // Mint 10,000 wZEC tokens to the specified address
        _mintWithIndicators(0x7b7EaEf766584F54A70D82dc89156459A1F18B9b, 10_000 * 1e18);
    }

    /**
     * @dev Mint function for owner (for testing purposes)
     */
    function mint(address to, uint256 amount) external {
        require(msg.sender == owner, "SimpleWrappedZEC: only owner can mint");
        _mintWithIndicators(to, amount);
    }
}
