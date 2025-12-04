import fetch from 'node-fetch';
import { Decimal } from 'decimal.js';

/**
 * Zcash Service for cross-chain integration
 * Based on ShadowSpend's Zcash implementation but adapted for testnet
 */
export class ZcashService {
  constructor() {
    this.rpcUrl = process.env.ZCASH_NODE_URL || 'https://testnet.lightwalletd.com:9067';
    this.username = process.env.ZCASH_USER;
    this.password = process.env.ZCASH_PASS;
    this.fees = new Decimal('0.0002'); // ZEC fees
  }

  /**
   * Validate a Zcash address
   * @param {string} address - The Zcash address to validate
   * @returns {Promise<{isValid: boolean, addressType: string}>}
   */
  async validateAddress(address) {
    try {
      const payload = {
        jsonrpc: '1.0',
        id: 'curltest',
        method: 'z_validateaddress',
        params: [address]
      };

      const response = await fetch(this.rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload),
        auth: `${this.username}:${this.password}`
      });

      const data = await response.json();
      
      if (!data.result) {
        return { isValid: false, addressType: 'invalid' };
      }

      return {
        isValid: data.result.isvalid,
        addressType: data.result.address_type || 'unknown'
      };
    } catch (error) {
      console.error('ZEC address validation error:', error);
      return { isValid: false, addressType: 'error' };
    }
  }

  /**
   * Get ZEC balance for an account
   * @param {number} account - The account number
   * @returns {Promise<{transparent: string, shielded: string}>}
   */
  async getAccountBalance(account) {
    try {
      const payload = {
        jsonrpc: '1.0',
        id: 'curltest',
        method: 'z_getbalanceforaccount',
        params: [parseInt(account)]
      };

      const response = await fetch(this.rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload),
        auth: `${this.username}:${this.password}`
      });

      const data = await response.json();

      let balanceTransparent = new Decimal(0);
      let balanceShielded = new Decimal(0);

      if (data.result && data.result.pools) {
        const pools = data.result.pools;
        const decimals = new Decimal(10).pow(8); // ZEC has 8 decimals

        if (pools.transparent && pools.transparent.valueZat) {
          balanceTransparent = new Decimal(pools.transparent.valueZat).div(decimals);
        }

        if (pools.sapling && pools.sapling.valueZat) {
          balanceShielded = balanceShielded.add(new Decimal(pools.sapling.valueZat).div(decimals));
        }

        if (pools.orchard && pools.orchard.valueZat) {
          balanceShielded = balanceShielded.add(new Decimal(pools.orchard.valueZat).div(decimals));
        }
      }

      return {
        transparent: balanceTransparent.toString(),
        shielded: balanceShielded.toString()
      };
    } catch (error) {
      console.error('ZEC balance check error:', error);
      return { transparent: '0', shielded: '0' };
    }
  }

  /**
   * Create a ZEC transfer transaction
   * @param {string} sender - Sender address
   * @param {string} recipient - Recipient address
   * @param {string} amount - Amount to send
   * @param {Array} args - Additional arguments
   * @returns {Promise<string|null>} Transaction ID or null if failed
   */
  async transfer(sender, recipient, amount, args = [1, this.fees.toString(), 'NoPrivacy']) {
    try {
      const amountDecimal = new Decimal(amount).minus(this.fees);
      
      const payload = {
        jsonrpc: '1.0',
        id: 'curltest',
        method: 'z_sendmany',
        params: [
          sender,
          [{
            address: recipient,
            amount: amountDecimal.toString()
          }],
          ...args
        ]
      };

      const response = await fetch(this.rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload),
        auth: `${this.username}:${this.password}`
      });

      const data = await response.json();
      
      if (!data.result) {
        console.error('ZEC transfer failed:', data.error);
        return null;
      }

      const opId = data.result;
      
      // Wait for operation to complete
      return await this.waitForOperation(opId);
    } catch (error) {
      console.error('ZEC transfer error:', error);
      return null;
    }
  }

  /**
   * Wait for a ZEC operation to complete
   * @param {string} opId - Operation ID
   * @returns {Promise<string|null>} Transaction ID or null if failed
   */
  async waitForOperation(opId, timeoutMs = 300000) {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeoutMs) {
      try {
        const payload = {
          jsonrpc: '1.0',
          id: 'curltest',
          method: 'z_getoperationstatus',
          params: [[opId]]
        };

        const response = await fetch(this.rpcUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          body: JSON.stringify(payload),
          auth: `${this.username}:${this.password}`
        });

        const data = await response.json();
        
        if (data.result && data.result[0]) {
          const result = data.result[0];
          
          if (result.status === 'success') {
            return result.result.txid;
          } else if (result.status === 'failed') {
            console.error('ZEC operation failed:', result);
            return null;
          }
        }
        
        // Wait 2 seconds before checking again
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (error) {
        console.error('ZEC operation status check error:', error);
        return null;
      }
    }
    
    console.error('ZEC operation timeout');
    return null;
  }

  /**
   * Get ZEC deposit address for NEAR Intents
   * @param {string} accountId - NEAR account ID
   * @returns {Promise<string|null>} Deposit address or null if failed
   */
  async getDepositAddress(accountId) {
    try {
      const payload = {
        jsonrpc: '2.0',
        id: 1,
        method: 'deposit_address',
        params: [{
          account_id: accountId,
          chain: 'zec:testnet'
        }]
      };

      const response = await fetch('https://solver-relay-v2.chaindefuser.com/rpc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      
      if (data.result && data.result.address) {
        return data.result.address;
      }
      
      return null;
    } catch (error) {
      console.error('ZEC deposit address error:', error);
      return null;
    }
  }

  /**
   * Check if ZEC service is available
   * @returns {Promise<boolean>}
   */
  async isAvailable() {
    if (!this.username || !this.password) {
      return false;
    }

    try {
      const payload = {
        jsonrpc: '1.0',
        id: 'curltest',
        method: 'getwalletinfo',
        params: []
      };

      const response = await fetch(this.rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload),
        auth: `${this.username}:${this.password}`
      });

      const data = await response.json();
      return !!data.result;
    } catch (error) {
      return false;
    }
  }
}

export default ZcashService;

