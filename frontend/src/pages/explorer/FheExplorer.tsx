import { useState, useEffect } from "react";
import { usePublicClient, useBlockNumber } from "wagmi";
import { formatEther, Hex, isAddress, isHex } from "viem";
import { AppChain, addresses, contracts } from "../../lib/contracts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";

const FheExplorer = () => {
  const publicClient = usePublicClient({ chainId: AppChain.id });
  const { data: blockNumber } = useBlockNumber({ watch: true, chainId: AppChain.id });
  const [fheTransfers, setFheTransfers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any>(null);

  useEffect(() => {
    const fetchFheTransfers = async () => {
      if (!publicClient || !blockNumber) return;

      try {
        // Fetch FHE token transfers for both tokens
        const wzecTransferEvents = await publicClient.getLogs({
          address: addresses.wzec,
          event: {
            type: "event",
            name: "EncTransfer",
            inputs: [
              { name: "from", type: "address", indexed: true },
              { name: "to", type: "address", indexed: true },
              { name: "evalue", type: "bytes32" },
            ],
          },
          fromBlock: blockNumber - 50n > 0n ? blockNumber - 50n : 0n,
          toBlock: blockNumber,
        });

        const mercTransferEvents = await publicClient.getLogs({
          address: addresses.merc,
          event: {
            type: "event",
            name: "EncTransfer",
            inputs: [
              { name: "from", type: "address", indexed: true },
              { name: "to", type: "address", indexed: true },
              { name: "evalue", type: "bytes32" },
            ],
          },
          fromBlock: blockNumber - 50n > 0n ? blockNumber - 50n : 0n,
          toBlock: blockNumber,
        });

        // Fetch AMM events
        const ammEvents = await publicClient.getLogs({
          address: addresses.ammPool,
          fromBlock: blockNumber - 50n > 0n ? blockNumber - 50n : 0n,
          toBlock: blockNumber,
        });

        // Get block timestamps for each transaction
        const blockTimestamps = new Map();
        const uniqueBlocks = [...new Set([
          ...wzecTransferEvents.map(log => log.blockNumber),
          ...mercTransferEvents.map(log => log.blockNumber),
          ...ammEvents.map(log => log.blockNumber)
        ])];

        // Fetch timestamps for unique blocks
        for (const blockNum of uniqueBlocks) {
          try {
            const block = await publicClient.getBlock({ blockNumber: blockNum });
            blockTimestamps.set(blockNum.toString(), block.timestamp);
          } catch (error) {
            blockTimestamps.set(blockNum.toString(), BigInt(Math.floor(Date.now() / 1000)));
          }
        }

        const allFheTransfers = [
          ...wzecTransferEvents.map((log) => ({
            ...log,
            token: "wZEC",
            type: "Token Transfer",
            from: log.args?.from,
            to: log.args?.to,
            evalue: log.args?.evalue,
            blockNumber: log.blockNumber,
            transactionHash: log.transactionHash,
            timestamp: blockTimestamps.get(log.blockNumber.toString()) || BigInt(Math.floor(Date.now() / 1000)),
          })),
          ...mercTransferEvents.map((log) => ({
            ...log,
            token: "mERC",
            type: "Token Transfer",
            from: log.args?.from,
            to: log.args?.to,
            evalue: log.args?.evalue,
            blockNumber: log.blockNumber,
            transactionHash: log.transactionHash,
            timestamp: blockTimestamps.get(log.blockNumber.toString()) || BigInt(Math.floor(Date.now() / 1000)),
          })),
          ...ammEvents.map((log) => ({
            ...log,
            token: "AMM",
            type: "AMM Operation",
            from: log.address,
            to: log.address,
            evalue: "0x" + "0".repeat(64), // Placeholder
            blockNumber: log.blockNumber,
            transactionHash: log.transactionHash,
            timestamp: blockTimestamps.get(log.blockNumber.toString()) || BigInt(Math.floor(Date.now() / 1000)),
          })),
        ].sort((a, b) => Number(b.blockNumber - a.blockNumber));

        setFheTransfers(allFheTransfers);
      } catch (error) {
        console.error("Error fetching FHE transfers:", error);
      }
    };

    fetchFheTransfers();
    const interval = setInterval(fetchFheTransfers, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, [publicClient, blockNumber]);

  const handleSearch = async () => {
    setSearchResults(null);
    if (!searchQuery || !publicClient) return;

    try {
      if (isHex(searchQuery, { strict: true }) && searchQuery.length === 66) {
        // Likely a transaction hash
        const tx = await publicClient.getTransaction({ hash: searchQuery as Hex });
        if (tx) {
          setSearchResults({ type: "Transaction", data: tx });
          return;
        }
      } else if (!isNaN(Number(searchQuery))) {
        // Likely a block number
        const block = await publicClient.getBlock({ blockNumber: BigInt(searchQuery) });
        if (block) {
          setSearchResults({ type: "Block", data: block });
          return;
        }
      }
      setSearchResults({ type: "Error", data: "No results found" });
    } catch (error) {
      setSearchResults({ type: "Error", data: "Search failed" });
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-10 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-sky-400">FHE Transaction Explorer</h1>
        <p className="text-slate-400">
          Monitor encrypted transactions and AMM operations on the local blockchain
        </p>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle>Search</CardTitle>
          <CardDescription>Search by transaction hash or block number</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-2">
            <Input
              type="text"
              placeholder="Enter transaction hash or block number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-grow"
            />
            <Button onClick={handleSearch}>Search</Button>
          </div>

          {searchResults && (
            <div className="mt-4 p-4 bg-slate-800 rounded-md border border-slate-700">
              <h3 className="text-lg font-semibold text-white mb-2">
                Search Result ({searchResults.type})
              </h3>
              <pre className="text-sm text-slate-300 overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(searchResults.data, (key, value) =>
                  typeof value === 'bigint' ? value.toString() : value, 2
                )}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>

      {/* FHE Transfers */}
      <Card>
        <CardHeader>
          <CardTitle>🔒 FHE Encrypted Transactions</CardTitle>
          <CardDescription>
            All transactions are encrypted using FHE technology for maximum privacy
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-700">
              <thead className="bg-slate-800">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Tx Hash
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Block
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Token
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    From
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    To
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Encrypted Value
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Time
                  </th>
                </tr>
              </thead>
              <tbody className="bg-slate-900 divide-y divide-slate-800">
                {fheTransfers.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                      No FHE transactions found. Start using the AMM to see encrypted transactions here.
                    </td>
                  </tr>
                ) : (
                  fheTransfers.map((tx, index) => (
                    <tr key={tx.transactionHash + index} className="hover:bg-slate-800">
                      <td className="px-4 py-2 whitespace-nowrap text-sky-400 font-mono text-xs">
                        {tx.transactionHash?.slice(0, 10)}...
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-slate-300">
                        {tx.blockNumber?.toString()}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          tx.type === "Token Transfer" 
                            ? "bg-green-800 text-green-200" 
                            : "bg-blue-800 text-blue-200"
                        }`}>
                          {tx.type}
                        </span>
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          tx.token === "wZEC" 
                            ? "bg-purple-800 text-purple-200" 
                            : tx.token === "mERC"
                            ? "bg-orange-800 text-orange-200"
                            : "bg-gray-800 text-gray-200"
                        }`}>
                          {tx.token}
                        </span>
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-slate-300 font-mono text-xs">
                        {tx.from?.slice(0, 10)}...
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-slate-300 font-mono text-xs">
                        {tx.to?.slice(0, 10)}...
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-emerald-300 font-mono text-xs">
                        🔒 Private ({tx.evalue?.slice(0, 10)}...)
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-slate-400 text-xs">
                        {new Date(Number(tx.timestamp) * 1000).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="text-center text-sm text-slate-500">
        <p>🔒 All transaction amounts and details are encrypted using FHE technology</p>
        <p>Only the transaction participants can decrypt and view the actual values</p>
      </div>
    </div>
  );
};

export default FheExplorer;
