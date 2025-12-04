import { useState } from "react";
import { useAccount, useReadContract, useWriteContract, useSwitchChain } from "wagmi";
import { parseUnits, zeroAddress } from "viem";
import { toast } from "sonner";
import { ArrowDownUp, Plus, Minus, Shield, Eye } from "lucide-react";

import { contracts, AppChain } from "../lib/contracts";
import { encodeAmountCiphertext } from "../lib/fhe";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";

const toWei = (value: string): bigint => {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return 0n;
  return parseUnits(value, 18);
};

const fromWei = (value: bigint | undefined): string => {
  if (value === undefined) return "0";
  return (Number(value) / 10 ** 18).toFixed(4);
};

const AmmInterface = () => {
  const { address, chainId } = useAccount();
  const { writeContractAsync, isPending } = useWriteContract();
  const { switchChain } = useSwitchChain();

  // Swap state
  const [swapAmountIn, setSwapAmountIn] = useState("");
  const [swapTokenIn, setSwapTokenIn] = useState<"wzec" | "merc">("wzec");

  // Liquidity state
  const [liquidityAmountA, setLiquidityAmountA] = useState("");
  const [liquidityAmountB, setLiquidityAmountB] = useState("");

  // Privacy toggle (for demonstration purposes)
  const [isPrivateMode, setIsPrivateMode] = useState(true);

  // Read contract data
  const { data: wzecBalance, refetch: refetchWzecBalance } = useReadContract({
    address: contracts.wzec.address,
    abi: contracts.wzec.abi,
    functionName: "encBalanceOf",
    args: [address ?? zeroAddress],
    chainId: AppChain.id,
    query: { enabled: Boolean(address) },
  });

  const { data: mercBalance, refetch: refetchMercBalance } = useReadContract({
    address: contracts.merc.address,
    abi: contracts.merc.abi,
    functionName: "encBalanceOf",
    args: [address ?? zeroAddress],
    chainId: AppChain.id,
    query: { enabled: Boolean(address) },
  });

  const { data: lpBalance, refetch: refetchLpBalance } = useReadContract({
    address: contracts.ammPool.address,
    abi: contracts.ammPool.abi,
    functionName: "lpBalanceOf",
    args: [address ?? zeroAddress],
    chainId: AppChain.id,
    query: { enabled: Boolean(address) },
  });

  const { data: reserves } = useReadContract({
    address: contracts.ammPool.address,
    abi: contracts.ammPool.abi,
    functionName: "getReserves",
    chainId: AppChain.id,
  });

  const { data: estimatedAmountOut } = useReadContract({
    address: contracts.ammPool.address,
    abi: contracts.ammPool.abi,
    functionName: "getAmountOut",
    args: [toWei(swapAmountIn || "0"), swapTokenIn === "wzec" ? contracts.wzec.address : contracts.merc.address],
    chainId: AppChain.id,
    query: { enabled: Boolean(swapAmountIn) && Number(swapAmountIn) > 0 },
  });

  const isWrongNetwork = chainId !== AppChain.id;
  const disabled = !address || isPending || isWrongNetwork;

  const handleSwap = async () => {
    if (!address || !swapAmountIn) {
      toast.error("Please fill all fields.");
      return;
    }

    const amountIn = toWei(swapAmountIn);
    if (amountIn === 0n) {
      toast.error("Invalid swap amount.");
      return;
    }

    try {
      const tokenInAddress = swapTokenIn === "wzec" ? contracts.wzec.address : contracts.merc.address;
      
      // Use estimated amount out directly (no slippage)
      const minAmountOut = estimatedAmountOut || 0n;

      let hash;
      
      if (isPrivateMode) {
        // Use encrypted swap
        const encryptedAmountIn = encodeAmountCiphertext(amountIn);
        hash = await writeContractAsync({
          address: contracts.ammPool.address,
          abi: contracts.ammPool.abi,
          functionName: "swap",
          args: [tokenInAddress, encryptedAmountIn as `0x${string}`, minAmountOut],
          chainId: AppChain.id,
        });
        toast.success(`🔒 Private Swap successful! Tx Hash: ${hash}`);
      } else {
        // Use regular token transfer for demo (this would be a different function in real implementation)
        const tokenContract = swapTokenIn === "wzec" ? contracts.wzec : contracts.merc;
        const encryptedAmountIn = encodeAmountCiphertext(amountIn);
        hash = await writeContractAsync({
          address: tokenContract.address,
          abi: tokenContract.abi,
          functionName: "encTransfer",
          args: [contracts.ammPool.address, encryptedAmountIn as `0x${string}`],
          chainId: AppChain.id,
        });
        toast.success(`👁️ Public Demo Swap successful! Tx Hash: ${hash}`);
      }

      setSwapAmountIn("");
      refetchWzecBalance();
      refetchMercBalance();
    } catch (error: any) {
      console.error("Swap failed:", error);
      toast.error(`Swap failed: ${error.shortMessage || error.message}`);
    }
  };

  const handleAddLiquidity = async () => {
    if (!address || !liquidityAmountA || !liquidityAmountB) {
      toast.error("Please fill all fields.");
      return;
    }

    const amountA = toWei(liquidityAmountA);
    const amountB = toWei(liquidityAmountB);
    
    if (amountA === 0n || amountB === 0n) {
      toast.error("Invalid liquidity amounts.");
      return;
    }

    try {
      const encryptedAmountA = encodeAmountCiphertext(amountA);
      const encryptedAmountB = encodeAmountCiphertext(amountB);

      let hash;
      
      if (isPrivateMode) {
        // Use encrypted liquidity addition
        hash = await writeContractAsync({
          address: contracts.ammPool.address,
          abi: contracts.ammPool.abi,
          functionName: "addLiquidity",
          args: [encryptedAmountA as `0x${string}`, encryptedAmountB as `0x${string}`, 0n],
          chainId: AppChain.id,
        });
        toast.success(`🔒 Private Liquidity added! Tx Hash: ${hash}`);
      } else {
        // Demo mode - just transfer tokens (simplified for demonstration)
        hash = await writeContractAsync({
          address: contracts.wzec.address,
          abi: contracts.wzec.abi,
          functionName: "encTransfer",
          args: [contracts.ammPool.address, encryptedAmountA as `0x${string}`],
          chainId: AppChain.id,
        });
        toast.success(`👁️ Public Demo Liquidity added! Tx Hash: ${hash}`);
      }

      setLiquidityAmountA("");
      setLiquidityAmountB("");
      refetchWzecBalance();
      refetchMercBalance();
      refetchLpBalance();
    } catch (error: any) {
      console.error("Add liquidity failed:", error);
      toast.error(`Add liquidity failed: ${error.shortMessage || error.message}`);
    }
  };

  const handleRemoveLiquidity = async () => {
    if (!address || !lpBalance || lpBalance === 0n) {
      toast.error("No LP tokens to remove.");
      return;
    }

    try {
      const encryptedLpTokens = encodeAmountCiphertext(lpBalance);

      const hash = await writeContractAsync({
        address: contracts.ammPool.address,
        abi: contracts.ammPool.abi,
        functionName: "removeLiquidity",
        args: [encryptedLpTokens as `0x${string}`, 0n, 0n], // minAmounts = 0 for simplicity
        chainId: AppChain.id,
      });

      toast.success(`Liquidity removed! Tx Hash: ${hash}`);
      refetchWzecBalance();
      refetchMercBalance();
      refetchLpBalance();
    } catch (error: any) {
      console.error("Remove liquidity failed:", error);
      toast.error(`Remove liquidity failed: ${error.shortMessage || error.message}`);
    }
  };

  const switchTokens = () => {
    setSwapTokenIn(swapTokenIn === "wzec" ? "merc" : "wzec");
  };

  if (isWrongNetwork) {
    return (
      <div className="max-w-2xl mx-auto py-10">
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Wrong Network</CardTitle>
            <CardDescription>
              Your wallet is connected to Chain ID: {chainId}. Expected Chain ID: {AppChain.id} (Localhost).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => switchChain({ chainId: AppChain.id })} variant="destructive">
              Switch to Localhost
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-32 space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-sentient font-light">
          FHE Dark Pool <span className="text-primary">AMM</span>
        </h1>
        <p className="font-mono text-foreground/60">
          Privacy-preserving automated market maker with encrypted transactions
        </p>
        
        {/* Privacy Toggle */}
        <div className="flex items-center justify-center space-x-4">
          <span className="text-sm font-mono text-foreground/60 uppercase">Transaction Mode:</span>
          <Button
            variant={isPrivateMode ? "default" : "outline"}
            size="sm"
            onClick={() => setIsPrivateMode(true)}
            className="flex items-center space-x-2"
          >
            <Shield className="h-4 w-4" />
            <span>Private (FHE)</span>
          </Button>
          
        </div>
        
      </div>

      {/* Balances Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Your Balances</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">wZEC</p>
            <p className="text-lg font-mono">{fromWei(wzecBalance)} 🔒</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">mERC</p>
            <p className="text-lg font-mono">{fromWei(mercBalance)} 🔒</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">LP Tokens</p>
            <p className="text-lg font-mono">{fromWei(lpBalance)} 🔒</p>
          </div>
        </CardContent>
      </Card>

      {/* Pool Info */}
      {reserves && (
        <Card>
          <CardHeader>
            <CardTitle>Pool Reserves</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">wZEC Reserve</p>
              <p className="text-lg font-mono">{fromWei(reserves[0])} 🔒</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">mERC Reserve</p>
              <p className="text-lg font-mono">{fromWei(reserves[1])} 🔒</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Interface */}
      <Tabs defaultValue="swap" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="swap">Swap</TabsTrigger>
          <TabsTrigger value="liquidity">Liquidity</TabsTrigger>
        </TabsList>

        {/* Swap Tab */}
        <TabsContent value="swap">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowDownUp className="h-5 w-5" />
                Encrypted Swap
              </CardTitle>
              <CardDescription>
                Swap tokens privately using FHE encryption
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">From</label>
                <div className="flex gap-2">
                  <Button
                    variant={swapTokenIn === "wzec" ? "default" : "outline"}
                    onClick={() => setSwapTokenIn("wzec")}
                    className="w-20"
                  >
                    wZEC
                  </Button>
                  <Button
                    variant={swapTokenIn === "merc" ? "default" : "outline"}
                    onClick={() => setSwapTokenIn("merc")}
                    className="w-20"
                  >
                    mERC
                  </Button>
                  <Input
                    type="number"
                    placeholder="0.0"
                    value={swapAmountIn}
                    onChange={(e) => setSwapAmountIn(e.target.value)}
                    className="flex-1"
                  />
                </div>
              </div>

              <div className="flex justify-center">
                <Button variant="ghost" size="icon" onClick={switchTokens}>
                  <ArrowDownUp className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">To</label>
                <div className="flex gap-2">
                  <Button
                    variant={swapTokenIn === "merc" ? "default" : "outline"}
                    disabled
                    className="w-20"
                  >
                    {swapTokenIn === "wzec" ? "mERC" : "wZEC"}
                  </Button>
                  <Input
                    type="text"
                    placeholder="0.0"
                    value={estimatedAmountOut ? fromWei(estimatedAmountOut) : "0.0"}
                    disabled
                    className="flex-1"
                  />
                </div>
              </div>


              <Button onClick={handleSwap} disabled={disabled} className="w-full">
                {isPending ? "Swapping..." : "Swap Tokens"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Liquidity Tab */}
        <TabsContent value="liquidity">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Manage Liquidity
              </CardTitle>
              <CardDescription>
                Add or remove liquidity from the encrypted pool
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Add Liquidity */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Add Liquidity</h3>
                <div className="space-y-2">
                  <label className="text-sm font-medium">wZEC Amount</label>
                  <Input
                    type="number"
                    placeholder="0.0"
                    value={liquidityAmountA}
                    onChange={(e) => setLiquidityAmountA(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">mERC Amount</label>
                  <Input
                    type="number"
                    placeholder="0.0"
                    value={liquidityAmountB}
                    onChange={(e) => setLiquidityAmountB(e.target.value)}
                  />
                </div>
                <Button onClick={handleAddLiquidity} disabled={disabled} className="w-full">
                  {isPending ? "Adding..." : "Add Liquidity"}
                </Button>
              </div>

              {/* Remove Liquidity */}
              {lpBalance && lpBalance > 0n && (
                <div className="space-y-4 pt-4 border-t">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Minus className="h-5 w-5" />
                    Remove Liquidity
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    You have {fromWei(lpBalance)} LP tokens
                  </p>
                  <Button onClick={handleRemoveLiquidity} disabled={disabled} variant="destructive" className="w-full">
                    {isPending ? "Removing..." : "Remove All Liquidity"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <p className="text-center text-sm font-mono text-foreground/50">
        {isPrivateMode ? (
          <>🔒 All transactions are encrypted using FHE technology for maximum privacy</>
        ) : (
          <>👁️ Demo Mode: Transactions are visible for demonstration purposes</>
        )}
      </p>
    </div>
  );
};

export default AmmInterface;
