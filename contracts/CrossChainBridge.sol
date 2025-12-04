// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import { SimpleFHERC20 } from "./SimpleFHERC20.sol";
import { SafeCast } from "@openzeppelin/contracts/utils/math/SafeCast.sol";

/// @title Cross-Chain Bridge for FHE Tokens
/// @notice Enables cross-chain swaps using NEAR Intents while maintaining FHE privacy
contract CrossChainBridge {
    using SafeCast for uint256;

    // Supported tokens for cross-chain operations
    mapping(address => bool) public supportedTokens;
    mapping(bytes32 => CrossChainIntent) public intents;
    mapping(address => uint256) public userNonces;
    
    // Cross-chain intent structure
    struct CrossChainIntent {
        address user;
        address tokenIn;
        address tokenOut;
        bytes32 encAmountIn;
        bytes32 encAmountOut;
        uint256 sourceChain;
        uint256 targetChain;
        uint256 deadline;
        uint256 nonce;
        bytes32 intentHash;
        IntentStatus status;
        uint256 createdAt;
    }
    
    enum IntentStatus {
        Pending,
        Locked,
        Settled,
        Failed,
        Expired
    }
    
    // Events
    event CrossChainIntentCreated(
        bytes32 indexed intentHash,
        address indexed user,
        address tokenIn,
        address tokenOut,
        bytes32 encAmountIn,
        uint256 sourceChain,
        uint256 targetChain,
        uint256 deadline
    );
    
    event TokensLocked(
        bytes32 indexed intentHash,
        address indexed user,
        address token,
        bytes32 encAmount
    );
    
    event IntentSettled(
        bytes32 indexed intentHash,
        address indexed user,
        bytes32 transactionHash
    );
    
    event IntentFailed(
        bytes32 indexed intentHash,
        address indexed user,
        string reason
    );
    
    event TokenSupported(address indexed token, bool supported);
    
    // Errors
    error UnsupportedToken();
    error IntentNotFound();
    error IntentExpired();
    error IntentAlreadySettled();
    error InsufficientBalance();
    error InvalidDeadline();
    error UnauthorizedSettlement();
    error InvalidChain();
    
    // Constants
    uint256 private constant MAX_DEADLINE = 1 hours;
    uint256 private constant MIN_DEADLINE = 5 minutes;
    
    // Owner for administrative functions
    address public owner;
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }
    
    modifier validIntent(bytes32 intentHash) {
        require(intents[intentHash].user != address(0), "Intent not found");
        require(intents[intentHash].status == IntentStatus.Pending, "Intent not pending");
        require(block.timestamp <= intents[intentHash].deadline, "Intent expired");
        _;
    }
    
    constructor() {
        owner = msg.sender;
    }
    
    /// @notice Add or remove supported token for cross-chain operations
    /// @param token Token contract address
    /// @param supported Whether the token is supported
    function setSupportedToken(address token, bool supported) external onlyOwner {
        supportedTokens[token] = supported;
        emit TokenSupported(token, supported);
    }
    
    /// @notice Create a cross-chain swap intent
    /// @param tokenIn Source token address
    /// @param tokenOut Target token identifier (could be address or chain-specific ID)
    /// @param encAmountIn Encrypted amount of input tokens
    /// @param targetChain Target blockchain identifier
    /// @param deadline Intent expiration timestamp
    /// @return intentHash Unique identifier for the intent
    function createCrossChainIntent(
        address tokenIn,
        address tokenOut,
        bytes32 encAmountIn,
        uint256 targetChain,
        uint256 deadline
    ) external returns (bytes32 intentHash) {
        // Validate inputs
        if (!supportedTokens[tokenIn]) revert UnsupportedToken();
        if (deadline <= block.timestamp + MIN_DEADLINE) revert InvalidDeadline();
        if (deadline > block.timestamp + MAX_DEADLINE) revert InvalidDeadline();
        if (targetChain == block.chainid) revert InvalidChain();
        
        // Generate unique intent hash
        uint256 nonce = userNonces[msg.sender]++;
        intentHash = keccak256(abi.encodePacked(
            msg.sender,
            tokenIn,
            tokenOut,
            encAmountIn,
            targetChain,
            deadline,
            nonce,
            block.timestamp
        ));
        
        // Store intent
        intents[intentHash] = CrossChainIntent({
            user: msg.sender,
            tokenIn: tokenIn,
            tokenOut: tokenOut,
            encAmountIn: encAmountIn,
            encAmountOut: bytes32(0), // Will be set when quote is received
            sourceChain: block.chainid,
            targetChain: targetChain,
            deadline: deadline,
            nonce: nonce,
            intentHash: intentHash,
            status: IntentStatus.Pending,
            createdAt: block.timestamp
        });
        
        emit CrossChainIntentCreated(
            intentHash,
            msg.sender,
            tokenIn,
            tokenOut,
            encAmountIn,
            block.chainid,
            targetChain,
            deadline
        );
        
        return intentHash;
    }
    
    /// @notice Lock tokens for cross-chain swap (called after quote confirmation)
    /// @param intentHash Intent identifier
    /// @param encAmountOut Expected output amount (encrypted)
    function lockTokensForIntent(
        bytes32 intentHash,
        bytes32 encAmountOut
    ) external validIntent(intentHash) {
        CrossChainIntent storage intent = intents[intentHash];
        
        // Only the intent creator can lock tokens
        require(msg.sender == intent.user, "Unauthorized");
        
        // Update intent with expected output
        intent.encAmountOut = encAmountOut;
        intent.status = IntentStatus.Locked;
        
        // Lock tokens by transferring to this contract
        SimpleFHERC20 token = SimpleFHERC20(intent.tokenIn);
        uint256 transferred = token.encTransferFromSimple(
            msg.sender,
            address(this),
            intent.encAmountIn
        );
        
        require(transferred > 0, "Transfer failed");
        
        emit TokensLocked(intentHash, msg.sender, intent.tokenIn, intent.encAmountIn);
    }
    
    /// @notice Settle cross-chain intent (called by authorized solver/relayer)
    /// @param intentHash Intent identifier
    /// @param transactionHash Transaction hash from target chain
    function settleIntent(
        bytes32 intentHash,
        bytes32 transactionHash
    ) external {
        CrossChainIntent storage intent = intents[intentHash];
        
        require(intent.user != address(0), "Intent not found");
        require(intent.status == IntentStatus.Locked, "Intent not locked");
        require(block.timestamp <= intent.deadline, "Intent expired");
        
        // In a production system, this would verify the transaction hash
        // and ensure the solver has provided proof of settlement on target chain
        // For now, we'll allow any caller (in practice, this would be restricted)
        
        intent.status = IntentStatus.Settled;
        
        emit IntentSettled(intentHash, intent.user, transactionHash);
    }
    
    /// @notice Fail an intent and return locked tokens
    /// @param intentHash Intent identifier
    /// @param reason Failure reason
    function failIntent(
        bytes32 intentHash,
        string calldata reason
    ) external {
        CrossChainIntent storage intent = intents[intentHash];
        
        require(intent.user != address(0), "Intent not found");
        require(intent.status == IntentStatus.Locked, "Intent not locked");
        
        // Allow failure if expired or called by owner
        bool canFail = block.timestamp > intent.deadline || msg.sender == owner;
        require(canFail, "Cannot fail intent");
        
        intent.status = IntentStatus.Failed;
        
        // Return locked tokens to user
        SimpleFHERC20 token = SimpleFHERC20(intent.tokenIn);
        token.encTransfer(intent.user, intent.encAmountIn);
        
        emit IntentFailed(intentHash, intent.user, reason);
    }
    
    /// @notice Get intent details
    /// @param intentHash Intent identifier
    /// @return intent Full intent structure
    function getIntent(bytes32 intentHash) external view returns (CrossChainIntent memory intent) {
        return intents[intentHash];
    }
    
    /// @notice Get intent status
    /// @param intentHash Intent identifier
    /// @return status Current status of the intent
    function getIntentStatus(bytes32 intentHash) external view returns (IntentStatus status) {
        CrossChainIntent memory intent = intents[intentHash];
        
        if (intent.user == address(0)) {
            return IntentStatus.Failed; // Not found
        }
        
        if (intent.status == IntentStatus.Pending || intent.status == IntentStatus.Locked) {
            if (block.timestamp > intent.deadline) {
                return IntentStatus.Expired;
            }
        }
        
        return intent.status;
    }
    
    /// @notice Check if a token is supported for cross-chain operations
    /// @param token Token contract address
    /// @return supported Whether the token is supported
    function isTokenSupported(address token) external view returns (bool supported) {
        return supportedTokens[token];
    }
    
    /// @notice Get user's next nonce
    /// @param user User address
    /// @return nonce Next nonce for the user
    function getUserNonce(address user) external view returns (uint256 nonce) {
        return userNonces[user];
    }
    
    /// @notice Emergency function to recover stuck tokens (owner only)
    /// @param token Token contract address
    /// @param to Recipient address
    /// @param encAmount Encrypted amount to recover
    function emergencyRecoverTokens(
        address token,
        address to,
        bytes32 encAmount
    ) external onlyOwner {
        SimpleFHERC20(token).encTransfer(to, encAmount);
    }
    
    /// @notice Transfer ownership
    /// @param newOwner New owner address
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "Invalid address");
        owner = newOwner;
    }
}

