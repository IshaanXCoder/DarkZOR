/**
 * Simplified FHE utilities for FHERC20 tokens
 */

import { encodeAbiParameters } from "viem";

/**
 * Encode amount as ciphertext for FHE operations
 * In a real FHE implementation, this would encrypt the amount
 * For local testing, we just encode it as bytes32
 */
export function encodeAmountCiphertext(amount: bigint): `0x${string}` {
  return encodeAbiParameters([{ type: "uint256" }], [amount]) as `0x${string}`;
}

/**
 * Convert string amount to wei (18 decimals)
 */
export function parseTokenAmount(amount: string): bigint {
  const num = parseFloat(amount);
  if (!Number.isFinite(num) || num <= 0) return 0n;
  
  const amountWei = num * Math.pow(10, 18);
  return BigInt(Math.floor(amountWei));
}

/**
 * Convert wei amount to human readable string
 */
export function formatTokenAmount(amountWei: bigint, decimals: number = 18): string {
  const divisor = BigInt(Math.pow(10, decimals));
  const quotient = amountWei / divisor;
  const remainder = amountWei % divisor;
  
  if (remainder === 0n) {
    return quotient.toString();
  }
  
  const remainderStr = remainder.toString().padStart(decimals, '0');
  const trimmedRemainder = remainderStr.replace(/0+$/, '');
  
  if (trimmedRemainder === '') {
    return quotient.toString();
  }
  
  return `${quotient}.${trimmedRemainder}`;
}

/**
 * Format indicator balance for display (shows privacy-preserving value)
 */
export function formatIndicatorBalance(indicatorBalance: bigint): string {
  // Indicator balance is in units of 0.0001, so divide by 10000 to get the decimal
  const indicator = Number(indicatorBalance) / 1e18; // Convert from wei to decimal
  return `~${indicator.toFixed(4)}`;
}