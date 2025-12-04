// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { SimpleFHERC20 } from "./SimpleFHERC20.sol";
import { SafeCast } from "@openzeppelin/contracts/utils/math/SafeCast.sol";

/// @title FHE AMM Pool - Privacy-preserving Automated Market Maker
/// @notice Implements a constant product AMM (x * y = k) with FHE encryption
contract FheAmmPool {
    using SafeCast for uint256;

    // Pool tokens
    SimpleFHERC20 public immutable tokenA;
    SimpleFHERC20 public immutable tokenB;
    
    // Pool state (encrypted)
    uint256 private _encReserveA;
    uint256 private _encReserveB;
    uint256 private _encTotalSupply;
    
    // LP token balances (encrypted)
    mapping(address => uint256) private _encLpBalances;
    
    // Indicator balances for LP tokens (publicly visible, non-revealing)
    mapping(address => uint16) private _indicatedLpBalances;
    uint16 private _indicatedLpTotalSupply;
    uint256 private _lpIndicatorTick; // Represents 0.0001 of an LP token
    
    // Constants
    uint256 private constant MINIMUM_LIQUIDITY = 1000;
    uint256 private constant FEE_BASIS_POINTS = 30; // 0.3% fee
    
    // Events
    event LiquidityAdded(
        address indexed provider,
        bytes32 encAmountA,
        bytes32 encAmountB,
        bytes32 encLpTokens
    );
    
    event LiquidityRemoved(
        address indexed provider,
        bytes32 encAmountA,
        bytes32 encAmountB,
        bytes32 encLpTokens
    );
    
    event Swap(
        address indexed trader,
        address indexed tokenIn,
        address indexed tokenOut,
        bytes32 encAmountIn,
        bytes32 encAmountOut
    );

    error InsufficientLiquidity();
    error InsufficientAmount();
    error InvalidToken();
    error SlippageExceeded();

    constructor(address _tokenA, address _tokenB) {
        require(_tokenA != _tokenB, "Identical tokens");
        require(_tokenA != address(0) && _tokenB != address(0), "Zero address");
        
        tokenA = SimpleFHERC20(_tokenA);
        tokenB = SimpleFHERC20(_tokenB);
        
        _lpIndicatorTick = 10 ** 14; // 0.0001 of an LP token (assuming 18 decimals)
    }

    /// @notice Add liquidity to the pool
    /// @param encAmountA Encrypted amount of token A
    /// @param encAmountB Encrypted amount of token B
    /// @param minLpTokens Minimum LP tokens to receive (slippage protection)
    function addLiquidity(
        bytes32 encAmountA,
        bytes32 encAmountB,
        uint256 minLpTokens
    ) external returns (uint256 lpTokens) {
        // Decode encrypted amounts for internal calculations
        uint256 amountA = uint256(encAmountA);
        uint256 amountB = uint256(encAmountB);
        
        require(amountA > 0 && amountB > 0, "Insufficient amounts");

        // Transfer tokens from user
        tokenA.encTransferFromSimple(msg.sender, address(this), encAmountA);
        tokenB.encTransferFromSimple(msg.sender, address(this), encAmountB);

        if (_encTotalSupply == 0) {
            // First liquidity provision
            lpTokens = _sqrt(amountA * amountB) - MINIMUM_LIQUIDITY;
            _encTotalSupply = lpTokens + MINIMUM_LIQUIDITY;
            _encReserveA = amountA;
            _encReserveB = amountB;
        } else {
            // Subsequent liquidity provision
            uint256 lpTokensA = (amountA * _encTotalSupply) / _encReserveA;
            uint256 lpTokensB = (amountB * _encTotalSupply) / _encReserveB;
            lpTokens = lpTokensA < lpTokensB ? lpTokensA : lpTokensB;
            
            require(lpTokens >= minLpTokens, "Slippage exceeded");
            
            _encTotalSupply += lpTokens;
            _encReserveA += amountA;
            _encReserveB += amountB;
        }

        // Update user's LP balance
        _encLpBalances[msg.sender] += lpTokens;
        
        // Update indicator balances
        _indicatedLpTotalSupply = _incrementIndicator(_indicatedLpTotalSupply);
        _indicatedLpBalances[msg.sender] = _incrementIndicator(_indicatedLpBalances[msg.sender]);

        emit LiquidityAdded(msg.sender, encAmountA, encAmountB, bytes32(lpTokens));
        
        return lpTokens;
    }

    /// @notice Remove liquidity from the pool
    /// @param encLpTokens Encrypted amount of LP tokens to burn
    /// @param minAmountA Minimum amount of token A to receive
    /// @param minAmountB Minimum amount of token B to receive
    function removeLiquidity(
        bytes32 encLpTokens,
        uint256 minAmountA,
        uint256 minAmountB
    ) external returns (uint256 amountA, uint256 amountB) {
        uint256 lpTokens = uint256(encLpTokens);
        require(lpTokens > 0, "Insufficient LP tokens");
        require(_encLpBalances[msg.sender] >= lpTokens, "Insufficient balance");

        // Calculate amounts to return
        amountA = (lpTokens * _encReserveA) / _encTotalSupply;
        amountB = (lpTokens * _encReserveB) / _encTotalSupply;
        
        require(amountA >= minAmountA && amountB >= minAmountB, "Slippage exceeded");

        // Update state
        _encLpBalances[msg.sender] -= lpTokens;
        _encTotalSupply -= lpTokens;
        _encReserveA -= amountA;
        _encReserveB -= amountB;

        // Update indicator balances
        _indicatedLpTotalSupply = _decrementIndicator(_indicatedLpTotalSupply);
        _indicatedLpBalances[msg.sender] = _decrementIndicator(_indicatedLpBalances[msg.sender]);

        // Transfer tokens back to user
        tokenA.encTransfer(msg.sender, bytes32(amountA));
        tokenB.encTransfer(msg.sender, bytes32(amountB));

        emit LiquidityRemoved(msg.sender, bytes32(amountA), bytes32(amountB), encLpTokens);
        
        return (amountA, amountB);
    }

    /// @notice Swap tokens using constant product formula
    /// @param tokenIn Address of input token
    /// @param encAmountIn Encrypted amount of input tokens
    /// @param minAmountOut Minimum output tokens (slippage protection)
    function swap(
        address tokenIn,
        bytes32 encAmountIn,
        uint256 minAmountOut
    ) external returns (uint256 amountOut) {
        require(tokenIn == address(tokenA) || tokenIn == address(tokenB), "Invalid token");
        
        uint256 amountIn = uint256(encAmountIn);
        require(amountIn > 0, "Insufficient input amount");

        bool isTokenA = tokenIn == address(tokenA);
        
        // Calculate output amount with fee
        uint256 amountInWithFee = amountIn * (10000 - FEE_BASIS_POINTS);
        
        if (isTokenA) {
            // Swapping A for B
            uint256 numerator = amountInWithFee * _encReserveB;
            uint256 denominator = (_encReserveA * 10000) + amountInWithFee;
            amountOut = numerator / denominator;
            
            require(amountOut >= minAmountOut, "Slippage exceeded");
            require(amountOut < _encReserveB, "Insufficient liquidity");
            
            // Update reserves
            _encReserveA += amountIn;
            _encReserveB -= amountOut;
            
            // Transfer tokens
            tokenA.encTransferFromSimple(msg.sender, address(this), encAmountIn);
            tokenB.encTransfer(msg.sender, bytes32(amountOut));
            
            emit Swap(msg.sender, address(tokenA), address(tokenB), encAmountIn, bytes32(amountOut));
        } else {
            // Swapping B for A
            uint256 numerator = amountInWithFee * _encReserveA;
            uint256 denominator = (_encReserveB * 10000) + amountInWithFee;
            amountOut = numerator / denominator;
            
            require(amountOut >= minAmountOut, "Slippage exceeded");
            require(amountOut < _encReserveA, "Insufficient liquidity");
            
            // Update reserves
            _encReserveB += amountIn;
            _encReserveA -= amountOut;
            
            // Transfer tokens
            tokenB.encTransferFromSimple(msg.sender, address(this), encAmountIn);
            tokenA.encTransfer(msg.sender, bytes32(amountOut));
            
            emit Swap(msg.sender, address(tokenB), address(tokenA), encAmountIn, bytes32(amountOut));
        }
        
        return amountOut;
    }

    /// @notice Get pool reserves (encrypted)
    function getReserves() external view returns (uint256 reserveA, uint256 reserveB) {
        return (_encReserveA, _encReserveB);
    }

    /// @notice Get LP token balance (encrypted)
    function lpBalanceOf(address account) external view returns (uint256) {
        return _encLpBalances[account];
    }

    /// @notice Get LP token balance (indicator)
    function lpIndicatorBalanceOf(address account) external view returns (uint256) {
        return _indicatedLpBalances[account] * _lpIndicatorTick;
    }

    /// @notice Get total LP supply (encrypted)
    function totalLpSupply() external view returns (uint256) {
        return _encTotalSupply;
    }

    /// @notice Get total LP supply (indicator)
    function totalLpIndicatorSupply() external view returns (uint256) {
        return _indicatedLpTotalSupply * _lpIndicatorTick;
    }

    /// @notice Calculate output amount for a given input (for UI preview)
    function getAmountOut(uint256 amountIn, address tokenIn) external view returns (uint256 amountOut) {
        require(tokenIn == address(tokenA) || tokenIn == address(tokenB), "Invalid token");
        require(amountIn > 0, "Insufficient input amount");

        bool isTokenA = tokenIn == address(tokenA);
        uint256 amountInWithFee = amountIn * (10000 - FEE_BASIS_POINTS);
        
        if (isTokenA) {
            uint256 numerator = amountInWithFee * _encReserveB;
            uint256 denominator = (_encReserveA * 10000) + amountInWithFee;
            amountOut = numerator / denominator;
        } else {
            uint256 numerator = amountInWithFee * _encReserveA;
            uint256 denominator = (_encReserveB * 10000) + amountInWithFee;
            amountOut = numerator / denominator;
        }
        
        return amountOut;
    }

    // Internal helper functions
    function _sqrt(uint256 x) internal pure returns (uint256) {
        if (x == 0) return 0;
        uint256 z = (x + 1) / 2;
        uint256 y = x;
        while (z < y) {
            y = z;
            z = (x / z + z) / 2;
        }
        return y;
    }

    function _incrementIndicator(uint16 current) internal pure returns (uint16) {
        if (current == 0) return 5001; // Initialize at 0.5001
        if (current >= 9999) return 9999;
        return current + 1;
    }

    function _decrementIndicator(uint16 current) internal pure returns (uint16) {
        if (current == 0) return 0;
        return current - 1;
    }
}
