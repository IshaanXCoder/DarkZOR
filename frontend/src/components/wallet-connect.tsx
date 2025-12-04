import { ConnectButton } from "@rainbow-me/rainbowkit";
import { px } from "./utils";

export const WalletConnect = () => {
  return (
    <ConnectButton.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openChainModal,
        openConnectModal,
        authenticationStatus,
        mounted,
      }) => {
        // Note: If your app doesn't use authentication, you
        // can remove all 'authenticationStatus' checks
        const ready = mounted && authenticationStatus !== 'loading';
        const connected =
          ready &&
          account &&
          chain &&
          (!authenticationStatus ||
            authenticationStatus === 'authenticated');

        const polyRoundness = 12;
        const hypotenuse = polyRoundness * 2;
        const hypotenuseHalf = polyRoundness / 2 - 1.5;

        return (
          <div
            {...(!ready && {
              'aria-hidden': true,
              'style': {
                opacity: 0,
                pointerEvents: 'none',
                userSelect: 'none',
              },
            })}
          >
            {(() => {
              if (!connected) {
                return (
                  <button
                    onClick={openConnectModal}
                    type="button"
                    style={{
                      "--poly-roundness": px(polyRoundness),
                    } as React.CSSProperties}
                    className="relative inline-flex items-center justify-center gap-2 px-4 py-2 h-12 font-mono text-sm uppercase border border-primary bg-background text-primary hover:bg-primary/10 transition-all duration-300 [clip-path:polygon(var(--poly-roundness)_0,calc(100%_-_var(--poly-roundness))_0,100%_var(--poly-roundness),100%_calc(100%_-_var(--poly-roundness)),calc(100%_-_var(--poly-roundness))_100%,var(--poly-roundness)_100%,0_calc(100%_-_var(--poly-roundness)),0_var(--poly-roundness))] cursor-pointer"
                  >
                    <span 
                      style={{ "--h": px(hypotenuse), "--hh": px(hypotenuseHalf) } as React.CSSProperties} 
                      className="absolute inline-block w-[var(--h)] top-[var(--hh)] left-[var(--hh)] h-[1px] -rotate-45 origin-top -translate-x-1/2 bg-primary" 
                    />
                    <span 
                      style={{ "--h": px(hypotenuse), "--hh": px(hypotenuseHalf) } as React.CSSProperties} 
                      className="absolute w-[var(--h)] bottom-[var(--hh)] right-[var(--hh)] h-[1px] -rotate-45 translate-x-1/2 bg-primary" 
                    />
                    
                    <span className="inline-block size-2 rounded-full bg-primary mr-2 shadow-glow shadow-primary/50" />
                    Connect Wallet
                  </button>
                );
              }

              if (chain.unsupported) {
                return (
                  <button
                    onClick={openChainModal}
                    type="button"
                    style={{
                      "--poly-roundness": px(polyRoundness),
                    } as React.CSSProperties}
                    className="relative inline-flex items-center justify-center gap-2 px-4 py-2 h-12 font-mono text-sm uppercase border border-red-500 bg-background text-red-500 hover:bg-red-500/10 transition-all duration-300 [clip-path:polygon(var(--poly-roundness)_0,calc(100%_-_var(--poly-roundness))_0,100%_var(--poly-roundness),100%_calc(100%_-_var(--poly-roundness)),calc(100%_-_var(--poly-roundness))_100%,var(--poly-roundness)_100%,0_calc(100%_-_var(--poly-roundness)),0_var(--poly-roundness))] cursor-pointer"
                  >
                    <span 
                      style={{ "--h": px(hypotenuse), "--hh": px(hypotenuseHalf) } as React.CSSProperties} 
                      className="absolute inline-block w-[var(--h)] top-[var(--hh)] left-[var(--hh)] h-[1px] -rotate-45 origin-top -translate-x-1/2 bg-red-500" 
                    />
                    <span 
                      style={{ "--h": px(hypotenuse), "--hh": px(hypotenuseHalf) } as React.CSSProperties} 
                      className="absolute w-[var(--h)] bottom-[var(--hh)] right-[var(--hh)] h-[1px] -rotate-45 translate-x-1/2 bg-red-500" 
                    />
                    
                    <span className="inline-block size-2 rounded-full bg-red-500 mr-2" />
                    Wrong network
                  </button>
                );
              }

              return (
                <div className="flex gap-2">
                  <button
                    onClick={openChainModal}
                    style={{
                      "--poly-roundness": px(polyRoundness),
                    } as React.CSSProperties}
                    className="relative inline-flex items-center justify-center gap-2 px-3 py-2 h-12 font-mono text-xs uppercase border border-border/50 bg-background/80 text-foreground/80 hover:bg-accent transition-all duration-300 [clip-path:polygon(var(--poly-roundness)_0,calc(100%_-_var(--poly-roundness))_0,100%_var(--poly-roundness),100%_calc(100%_-_var(--poly-roundness)),calc(100%_-_var(--poly-roundness))_100%,var(--poly-roundness)_100%,0_calc(100%_-_var(--poly-roundness)),0_var(--poly-roundness))] cursor-pointer"
                    type="button"
                  >
                    <span 
                      style={{ "--h": px(hypotenuse), "--hh": px(hypotenuseHalf) } as React.CSSProperties} 
                      className="absolute inline-block w-[var(--h)] top-[var(--hh)] left-[var(--hh)] h-[1px] -rotate-45 origin-top -translate-x-1/2 bg-border" 
                    />
                    <span 
                      style={{ "--h": px(hypotenuse), "--hh": px(hypotenuseHalf) } as React.CSSProperties} 
                      className="absolute w-[var(--h)] bottom-[var(--hh)] right-[var(--hh)] h-[1px] -rotate-45 translate-x-1/2 bg-border" 
                    />
                    
                    {chain.hasIcon && (
                      <div
                        style={{
                          background: chain.iconBackground,
                          width: 12,
                          height: 12,
                          borderRadius: 999,
                          overflow: 'hidden',
                          marginRight: 4,
                        }}
                      >
                        {chain.iconUrl && (
                          <img
                            alt={chain.name ?? 'Chain icon'}
                            src={chain.iconUrl}
                            style={{ width: 12, height: 12 }}
                          />
                        )}
                      </div>
                    )}
                    {chain.name}
                  </button>

                  <button
                    onClick={openAccountModal}
                    type="button"
                    style={{
                      "--poly-roundness": px(polyRoundness),
                    } as React.CSSProperties}
                    className="relative inline-flex items-center justify-center gap-2 px-4 py-2 h-12 font-mono text-sm uppercase border border-primary bg-background text-primary hover:bg-primary/10 transition-all duration-300 [clip-path:polygon(var(--poly-roundness)_0,calc(100%_-_var(--poly-roundness))_0,100%_var(--poly-roundness),100%_calc(100%_-_var(--poly-roundness)),calc(100%_-_var(--poly-roundness))_100%,var(--poly-roundness)_100%,0_calc(100%_-_var(--poly-roundness)),0_var(--poly-roundness))] cursor-pointer"
                  >
                    <span 
                      style={{ "--h": px(hypotenuse), "--hh": px(hypotenuseHalf) } as React.CSSProperties} 
                      className="absolute inline-block w-[var(--h)] top-[var(--hh)] left-[var(--hh)] h-[1px] -rotate-45 origin-top -translate-x-1/2 bg-primary" 
                    />
                    <span 
                      style={{ "--h": px(hypotenuse), "--hh": px(hypotenuseHalf) } as React.CSSProperties} 
                      className="absolute w-[var(--h)] bottom-[var(--hh)] right-[var(--hh)] h-[1px] -rotate-45 translate-x-1/2 bg-primary" 
                    />
                    
                    <span className="inline-block size-2 rounded-full bg-primary mr-2 shadow-glow shadow-primary/50" />
                    {account.displayName}
                    {account.displayBalance
                      ? ` (${account.displayBalance})`
                      : ''}
                  </button>
                </div>
              );
            })()}
          </div>
        );
      }}
    </ConnectButton.Custom>
  );
};
