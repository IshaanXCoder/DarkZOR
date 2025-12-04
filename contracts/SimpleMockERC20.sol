// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./SimpleFHERC20.sol";

/**
 * @title SimpleMockERC20
 * @dev Simplified FHERC20 implementation of Mock ERC20 token
 */
contract SimpleMockERC20 is SimpleFHERC20 {
    address public immutable owner;

    constructor() SimpleFHERC20("Mock ERC20", "mERC", 18) {
        owner = msg.sender;
        
        // Mint 10,000 mERC tokens to the specified address
        _mintWithIndicators(0x7b7EaEf766584F54A70D82dc89156459A1F18B9b, 10_000 * 1e18);
    }

    /**
     * @dev Mint function for owner (for testing purposes)
     */
    function mint(address to, uint256 amount) external {
        require(msg.sender == owner, "SimpleMockERC20: only owner can mint");
        _mintWithIndicators(to, amount);
    }
}
