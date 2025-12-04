import { useState, useEffect } from "react";
import { toast } from "sonner";
import { ArrowDownUp, Globe, RefreshCw, ExternalLink, Clock, CheckCircle, XCircle } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";

interface Token {
  id: string;
  symbol: string;
  blockchain: string;
  decimals: number;
  contractAddress?: string;
  minWithdrawAmount: string;
}

interface Chain {
  id: string;
  name: string;
  symbol: string;
  rpcUrl: string;
  explorerUrl: string;
}

interface SwapQuote {
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  amountOut: string;
  quoteHash: string;
  expirationTime: string;
  estimatedGas: string;
  priceImpact: string;
}

interface SwapStatus {
  success: boolean;
  status: string;
  transactionHash?: string;
  error?: string;
}

const BACKEND_URL = 'http://localhost:3001';

const CrossChainSwap = () => {
  // State management
  const [tokens, setTokens] = useState<Token[]>([]);
  const [chains, setChains] = useState<Chain[]>([]);
  const [selectedTokenIn, setSelectedTokenIn] = useState<string>('');
  const [selectedTokenOut, setSelectedTokenOut] = useState<string>('');
  const [amountIn, setAmountIn] = useState<string>('');
  const [quote, setQuote] = useState<SwapQuote | null>(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [isExecutingSwap, setIsExecutingSwap] = useState(false);
  const [swapHistory, setSwapHistory] = useState<any[]>([]);
  const [monitoringIntents, setMonitoringIntents] = useState<Set<string>>(new Set());

  // Load initial data
  useEffect(() => {
    loadTokens();
    loadChains();
  }, []);

  // Auto-refresh quote when inputs change
  useEffect(() => {
    if (selectedTokenIn && selectedTokenOut && amountIn && parseFloat(amountIn) > 0) {
      const timeoutId = setTimeout(() => {
        getQuote();
      }, 1000); // Debounce for 1 second

      return () => clearTimeout(timeoutId);
    } else {
      setQuote(null);
    }
  }, [selectedTokenIn, selectedTokenOut, amountIn]);

  const loadTokens = async () => {
    try {
      console.log('Loading tokens from:', `${BACKEND_URL}/api/tokens`);
      const response = await fetch(`${BACKEND_URL}/api/tokens`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('Tokens response:', data);
      
      if (data.success) {
        setTokens(data.tokens);
        console.log('Tokens loaded successfully:', data.tokens.length);
        
        // Set default tokens if available
        if (data.tokens.length >= 2) {
          setSelectedTokenIn(data.tokens[0].id);
          setSelectedTokenOut(data.tokens[1].id);
        }
      } else {
        throw new Error('API returned success: false');
      }
    } catch (error) {
      console.error('Failed to load tokens:', error);
      toast.error(`Failed to load supported tokens: ${error.message}`);
    }
  };

  const loadChains = async () => {
    try {
      console.log('Loading chains from:', `${BACKEND_URL}/api/chains`);
      const response = await fetch(`${BACKEND_URL}/api/chains`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('Chains response:', data);
      
      if (data.success) {
        setChains(data.chains);
        console.log('Chains loaded successfully:', data.chains.length);
      } else {
        throw new Error('API returned success: false');
      }
    } catch (error) {
      console.error('Failed to load chains:', error);
      toast.error(`Failed to load supported chains: ${error.message}`);
    }
  };

  const getQuote = async () => {
    if (!selectedTokenIn || !selectedTokenOut || !amountIn) return;

    setIsLoadingQuote(true);
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/quote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tokenIn: selectedTokenIn,
          tokenOut: selectedTokenOut,
          amountIn: amountIn
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setQuote(data.quote);
      } else {
        toast.error(`Quote failed: ${data.error}`);
        setQuote(null);
      }
    } catch (error) {
      console.error('Quote request failed:', error);
      toast.error('Failed to get swap quote');
      setQuote(null);
    } finally {
      setIsLoadingQuote(false);
    }
  };

  const executeSwap = async () => {
    if (!quote || !selectedTokenIn || !selectedTokenOut || !amountIn) {
      toast.error('Missing swap parameters');
      return;
    }

    setIsExecutingSwap(true);

    try {
      const minAmountOut = quote.amountOut;

      const response = await fetch(`${BACKEND_URL}/api/swap`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tokenIn: selectedTokenIn,
          tokenOut: selectedTokenOut,
          amountIn: amountIn,
          minAmountOut: minAmountOut
        })
      });

      const data = await response.json();
      
      if (data.success) {
        const swapData = data.swap;
        
        toast.success(`🌐 Cross-chain swap initiated! Intent: ${swapData.intentHash.slice(0, 8)}...`);
        
        // Add to history
        const historyEntry = {
          id: swapData.intentHash,
          timestamp: new Date().toISOString(),
          tokenIn: getTokenSymbol(selectedTokenIn),
          tokenOut: getTokenSymbol(selectedTokenOut),
          amountIn: amountIn,
          amountOut: formatAmount(swapData.quote.amountOut, getTokenDecimals(selectedTokenOut)),
          status: swapData.settlement.success ? 'completed' : 'pending',
          intentHash: swapData.intentHash,
          transactionHash: swapData.transactionHash
        };
        
        setSwapHistory(prev => [historyEntry, ...prev]);
        
        // Start monitoring if not settled
        if (!swapData.settlement.success) {
          startMonitoring(swapData.intentHash);
        }
        
        // Reset form
        setAmountIn('');
        setQuote(null);
        
      } else {
        toast.error(`Swap failed: ${data.error}`);
      }
    } catch (error) {
      console.error('Swap execution failed:', error);
      toast.error('Failed to execute cross-chain swap');
    } finally {
      setIsExecutingSwap(false);
    }
  };

  const startMonitoring = (intentHash: string) => {
    if (monitoringIntents.has(intentHash)) return;
    
    setMonitoringIntents(prev => new Set(prev).add(intentHash));
    
    const checkStatus = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/swap-status`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ intentHash })
        });

        const data = await response.json();
        
        if (data.success && data.status) {
          const status = data.status;
          
          // Update history
          setSwapHistory(prev => 
            prev.map(entry => 
              entry.id === intentHash 
                ? { 
                    ...entry, 
                    status: status.success ? 'completed' : 
                           status.status === 'FAILED' ? 'failed' : 'pending',
                    transactionHash: status.transactionHash || entry.transactionHash
                  }
                : entry
            )
          );
          
          if (status.success) {
            toast.success(`🎉 Swap completed! Tx: ${status.transactionHash?.slice(0, 8)}...`);
            setMonitoringIntents(prev => {
              const newSet = new Set(prev);
              newSet.delete(intentHash);
              return newSet;
            });
            return;
          }
          
          if (status.status === 'FAILED' || status.status === 'TIMEOUT') {
            toast.error(`❌ Swap failed: ${status.error || status.status}`);
            setMonitoringIntents(prev => {
              const newSet = new Set(prev);
              newSet.delete(intentHash);
              return newSet;
            });
            return;
          }
          
          // Continue monitoring
          setTimeout(checkStatus, 5000);
        }
      } catch (error) {
        console.error('Status check failed:', error);
        setTimeout(checkStatus, 10000); // Retry after longer delay
      }
    };
    
    // Start checking after 3 seconds
    setTimeout(checkStatus, 3000);
  };

  const swapTokens = () => {
    const tempTokenIn = selectedTokenIn;
    setSelectedTokenIn(selectedTokenOut);
    setSelectedTokenOut(tempTokenIn);
    setAmountIn('');
    setQuote(null);
  };

  const getTokenSymbol = (tokenId: string) => {
    return tokens.find(t => t.id === tokenId)?.symbol || tokenId;
  };

  const getTokenDecimals = (tokenId: string) => {
    return tokens.find(t => t.id === tokenId)?.decimals || 18;
  };

  const getTokenBlockchain = (tokenId: string) => {
    return tokens.find(t => t.id === tokenId)?.blockchain || 'unknown';
  };

  const formatAmount = (amount: string, decimals: number) => {
    const num = parseFloat(amount) / Math.pow(10, decimals);
    return num.toFixed(6);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-10 space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-sky-400 flex items-center justify-center gap-2">
          <Globe className="h-8 w-8" />
          Cross-Chain Swap
        </h1>
        <p className="text-slate-400">
          Swap tokens across different blockchains using NEAR Intents
        </p>
      </div>

      <Tabs defaultValue="swap" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="swap">Swap</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="swap">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowDownUp className="h-5 w-5" />
                Cross-Chain Token Swap
              </CardTitle>
              <CardDescription>
                Swap tokens between different blockchains privately and securely
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Token Selection */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">From</label>
                  <div className="flex gap-2">
                    <select
                      value={selectedTokenIn}
                      onChange={(e) => setSelectedTokenIn(e.target.value)}
                      className="w-32 p-2 bg-slate-800 border border-slate-600 rounded-md text-white"
                    >
                      {tokens.map((token) => (
                        <option key={token.id} value={token.id}>
                          {token.symbol}
                        </option>
                      ))}
                    </select>
                    <Input
                      type="number"
                      placeholder="0.0"
                      value={amountIn}
                      onChange={(e) => setAmountIn(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                  {selectedTokenIn && (
                    <p className="text-xs text-slate-500">
                      Chain: {getTokenBlockchain(selectedTokenIn)}
                    </p>
                  )}
                </div>

                <div className="flex justify-center">
                  <Button variant="ghost" size="icon" onClick={swapTokens}>
                    <ArrowDownUp className="h-4 w-4" />
                  </Button>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">To</label>
                  <div className="flex gap-2">
                    <select
                      value={selectedTokenOut}
                      onChange={(e) => setSelectedTokenOut(e.target.value)}
                      className="w-32 p-2 bg-slate-800 border border-slate-600 rounded-md text-white"
                    >
                      {tokens.map((token) => (
                        <option key={token.id} value={token.id}>
                          {token.symbol}
                        </option>
                      ))}
                    </select>
                    <Input
                      type="text"
                      placeholder="0.0"
                      value={quote ? quote.amountOut : ''}
                      disabled
                      className="flex-1"
                    />
                  </div>
                  {selectedTokenOut && (
                    <p className="text-xs text-slate-500">
                      Chain: {getTokenBlockchain(selectedTokenOut)}
                    </p>
                  )}
                </div>
              </div>

              {/* Quote Information */}
              {isLoadingQuote && (
                <div className="flex items-center justify-center p-4 bg-slate-800 rounded-md">
                  <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                  <span>Getting quote...</span>
                </div>
              )}

              {quote && (
                <div className="p-4 bg-slate-800 rounded-md space-y-2">
                  <h3 className="font-semibold">Quote Details</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-400">Exchange Rate:</span>
                      <p>1 {getTokenSymbol(selectedTokenIn)} = {
                        (parseFloat(quote.amountOut) / parseFloat(quote.amountIn)).toFixed(8)
                      } {getTokenSymbol(selectedTokenOut)}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Price Impact:</span>
                      <p>{quote.priceImpact}%</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Estimated Gas:</span>
                      <p>{quote.estimatedGas}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Expires:</span>
                      <p>{new Date(quote.expirationTime).toLocaleTimeString()}</p>
                    </div>
                  </div>
                </div>
              )}


              {/* Swap Button */}
              <Button
                onClick={executeSwap}
                disabled={!quote || isExecutingSwap || isLoadingQuote}
                className="w-full"
                size="lg"
              >
                {isExecutingSwap ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                    Executing Swap...
                  </>
                ) : (
                  <>
                    <Globe className="h-4 w-4 mr-2" />
                    Execute Cross-Chain Swap
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Swap History</CardTitle>
              <CardDescription>
                Track your cross-chain swap transactions
              </CardDescription>
            </CardHeader>
            <CardContent>
              {swapHistory.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  No swaps yet. Execute your first cross-chain swap to see history here.
                </div>
              ) : (
                <div className="space-y-4">
                  {swapHistory.map((swap) => (
                    <div key={swap.id} className="p-4 bg-slate-800 rounded-md">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {getStatusIcon(swap.status)}
                          <div>
                            <p className="font-medium">
                              {swap.amountIn} {swap.tokenIn} → {swap.amountOut} {swap.tokenOut}
                            </p>
                            <p className="text-sm text-slate-400">
                              {new Date(swap.timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {swap.transactionHash && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                // This would open the transaction in explorer
                                toast.info(`Tx: ${swap.transactionHash}`);
                              }}
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          )}
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            swap.status === 'completed' ? 'bg-green-800 text-green-200' :
                            swap.status === 'failed' ? 'bg-red-800 text-red-200' :
                            'bg-yellow-800 text-yellow-200'
                          }`}>
                            {swap.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="text-center text-sm text-slate-500">
        <p>🌐 Powered by NEAR Intents for secure cross-chain swaps</p>
        <p>🔒 All transactions are processed through decentralized solvers</p>
      </div>
    </div>
  );
};

export default CrossChainSwap;
