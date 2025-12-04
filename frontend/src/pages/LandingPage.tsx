"use client";

import { useState } from "react";
import { Link } from "react-router-dom";
import { GL } from "../components/gl";
import { Pill } from "../components/pill";
import { Button } from "../components/ui/button";

function Hero() {
  const [hovering, setHovering] = useState(false);
  return (
    <div className="flex flex-col h-svh justify-between">
      <GL hovering={hovering} />

      <div className="pb-16 mt-auto text-center relative">
        <Pill className="mb-6">PRIVACY FIRST</Pill>
        <h1 className="text-5xl sm:text-6xl md:text-7xl font-sentient">
          Trade in the <br />
          <i className="font-light">shadows</i>
        </h1>
        <p className="font-mono text-sm sm:text-base text-foreground/60 text-balance mt-8 max-w-[520px] mx-auto">
          DarkZOR - The first privacy-focused darkpool AMM built on Fhenix with fully encrypted FHE calculations
        </p>

        <Link className="contents max-sm:hidden" to="/app">
          <Button
            className="mt-14"
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
          >
            [Launch App]
          </Button>
        </Link>
        <Link className="contents sm:hidden" to="/app">
          <Button
            size="sm"
            className="mt-14"
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
          >
            [Launch App]
          </Button>
        </Link>
      </div>
    </div>
  );
}

function DarkpoolSection() {
  return (
    <section id="about" className="py-24 md:py-32 container">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <Pill className="mb-6">MARKET PROTECTION</Pill>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-sentient mb-8">
            The <i className="font-light">Darkpool</i> Advantage
          </h2>
          <p className="font-mono text-lg text-foreground/60 text-balance max-w-3xl mx-auto">
            Large trades by whales and institutional players create massive market disruptions. 
            DarkZOR's darkpool architecture protects both traders and the broader market ecosystem.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          <div className="lg:col-span-2 space-y-8">
            <div className="border border-border/30 p-8 bg-background/50 backdrop-blur-sm [clip-path:polygon(16px_0,calc(100%_-_16px)_0,100%_16px,100%_calc(100%_-_16px),calc(100%_-_16px)_100%,16px_100%,0_calc(100%_-_16px),0_16px)]">
              <h3 className="font-sentient text-2xl mb-4 text-primary">Whale Impact Problem</h3>
              <p className="font-mono text-sm text-foreground/70 leading-relaxed mb-4">
                When whales execute large trades on traditional AMMs, they cause significant price slippage 
                that ripples through the entire market. A single $10M trade can move prices by 5-15%, 
                triggering liquidations and creating unfair advantages for those who can front-run these movements.
              </p>
              <div className="grid sm:grid-cols-2 gap-4 mt-6">
                <div className="bg-red-500/10 border border-red-500/20 p-4 rounded">
                  <div className="font-mono text-xs text-red-400 uppercase mb-2">Traditional AMM</div>
                  <div className="font-mono text-sm text-foreground/80">
                    • Visible order book<br/>
                    • Price impact: 5-15%<br/>
                    • MEV extraction: $50M+ daily<br/>
                    • Front-running attacks
                  </div>
                </div>
                <div className="bg-primary/10 border border-primary/20 p-4 rounded">
                  <div className="font-mono text-xs text-primary uppercase mb-2">DarkZOR</div>
                  <div className="font-mono text-sm text-foreground/80">
                    • Hidden transactions<br/>
                    • Price impact: &lt;1%<br/>
                    • MEV protection: 100%<br/>
                    • Fair execution guaranteed
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-border/30 p-8 bg-background/50 backdrop-blur-sm [clip-path:polygon(16px_0,calc(100%_-_16px)_0,100%_16px,100%_calc(100%_-_16px),calc(100%_-_16px)_100%,16px_100%,0_calc(100%_-_16px),0_16px)]">
              <h3 className="font-sentient text-2xl mb-4 text-primary">MEV Extraction Crisis</h3>
              <p className="font-mono text-sm text-foreground/70 leading-relaxed">
                Maximal Extractable Value (MEV) bots scan the mempool for profitable opportunities, 
                extracting over $50 million daily from regular traders through sandwich attacks, 
                front-running, and back-running. This creates an unfair trading environment where 
                sophisticated actors profit at the expense of retail users.
              </p>
            </div>
          </div>

          <div className="space-y-8">
            <div className="border border-border/30 p-6 bg-background/50 backdrop-blur-sm [clip-path:polygon(12px_0,calc(100%_-_12px)_0,100%_12px,100%_calc(100%_-_12px),calc(100%_-_12px)_100%,12px_100%,0_calc(100%_-_12px),0_12px)]">
              <div className="text-center mb-4">
                <div className="text-3xl font-sentient text-primary mb-2">$50M+</div>
                <div className="font-mono text-xs text-foreground/60 uppercase">Daily MEV Extraction</div>
              </div>
            </div>

            <div className="border border-border/30 p-6 bg-background/50 backdrop-blur-sm [clip-path:polygon(12px_0,calc(100%_-_12px)_0,100%_12px,100%_calc(100%_-_12px),calc(100%_-_12px)_100%,12px_100%,0_calc(100%_-_12px),0_12px)]">
              <div className="text-center mb-4">
                <div className="text-3xl font-sentient text-primary mb-2">15%</div>
                <div className="font-mono text-xs text-foreground/60 uppercase">Average Price Impact</div>
              </div>
            </div>

            <div className="border border-border/30 p-6 bg-background/50 backdrop-blur-sm [clip-path:polygon(12px_0,calc(100%_-_12px)_0,100%_12px,100%_calc(100%_-_12px),calc(100%_-_12px)_100%,12px_100%,0_calc(100%_-_12px),0_12px)]">
              <div className="text-center mb-4">
                <div className="text-3xl font-sentient text-primary mb-2">0%</div>
                <div className="font-mono text-xs text-foreground/60 uppercase">MEV on DarkZOR</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FHESection() {
  return (
    <section id="privacy" className="py-24 md:py-32 container">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <Pill className="mb-6">FULLY HOMOMORPHIC ENCRYPTION</Pill>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-sentient mb-8">
            Why <i className="font-light">FHE</i>?
          </h2>
          <p className="font-mono text-lg text-foreground/60 text-balance max-w-2xl mx-auto">
            Traditional AMMs expose all transaction data on-chain, creating opportunities for MEV and front-running. 
            DarkZOR changes the game with Fully Homomorphic Encryption.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 md:gap-12">
          <div className="space-y-8">
            <div className="border border-border/30 p-6 md:p-8 bg-background/50 backdrop-blur-sm [clip-path:polygon(12px_0,calc(100%_-_12px)_0,100%_12px,100%_calc(100%_-_12px),calc(100%_-_12px)_100%,12px_100%,0_calc(100%_-_12px),0_12px)]">
              <div className="flex items-center mb-4">
                <div className="size-3 rounded-full bg-primary mr-3 shadow-glow shadow-primary/50" />
                <h3 className="font-mono text-lg text-primary uppercase">Encrypted Calculations</h3>
              </div>
              <p className="font-mono text-sm text-foreground/70 leading-relaxed">
                All swap calculations happen on encrypted data using FHE. Trade amounts, balances, and prices 
                remain completely private while maintaining mathematical correctness.
              </p>
            </div>

            <div className="border border-border/30 p-6 md:p-8 bg-background/50 backdrop-blur-sm [clip-path:polygon(12px_0,calc(100%_-_12px)_0,100%_12px,100%_calc(100%_-_12px),calc(100%_-_12px)_100%,12px_100%,0_calc(100%_-_12px),0_12px)]">
              <div className="flex items-center mb-4">
                <div className="size-3 rounded-full bg-primary mr-3 shadow-glow shadow-primary/50" />
                <h3 className="font-mono text-lg text-primary uppercase">Zero Knowledge Proofs</h3>
              </div>
              <p className="font-mono text-sm text-foreground/70 leading-relaxed">
                Validators can verify transaction validity without seeing the actual values. 
                This ensures network security while preserving complete transaction privacy.
              </p>
            </div>
          </div>

          <div className="space-y-8">
            <div className="border border-border/30 p-6 md:p-8 bg-background/50 backdrop-blur-sm [clip-path:polygon(12px_0,calc(100%_-_12px)_0,100%_12px,100%_calc(100%_-_12px),calc(100%_-_12px)_100%,12px_100%,0_calc(100%_-_12px),0_12px)]">
              <div className="flex items-center mb-4">
                <div className="size-3 rounded-full bg-primary mr-3 shadow-glow shadow-primary/50" />
                <h3 className="font-mono text-lg text-primary uppercase">MEV Protection</h3>
              </div>
              <p className="font-mono text-sm text-foreground/70 leading-relaxed">
                Since transaction details are encrypted, MEV bots cannot extract value through 
                front-running, sandwich attacks, or other exploitative strategies.
              </p>
            </div>

            <div className="border border-border/30 p-6 md:p-8 bg-background/50 backdrop-blur-sm [clip-path:polygon(12px_0,calc(100%_-_12px)_0,100%_12px,100%_calc(100%_-_12px),calc(100%_-_12px)_100%,12px_100%,0_calc(100%_-_12px),0_12px)]">
              <div className="flex items-center mb-4">
                <div className="size-3 rounded-full bg-primary mr-3 shadow-glow shadow-primary/50" />
                <h3 className="font-mono text-lg text-primary uppercase">True Decentralization</h3>
              </div>
              <p className="font-mono text-sm text-foreground/70 leading-relaxed">
                No trusted third parties or centralized components. The entire system operates 
                on-chain with cryptographic guarantees of privacy and correctness.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section id="features" className="py-24 md:py-32 container">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <Pill className="mb-6">CORE FEATURES</Pill>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-sentient mb-8">
            Built for <i className="font-light">Privacy</i>
          </h2>
          <p className="font-mono text-lg text-foreground/60 text-balance max-w-2xl mx-auto">
            DarkZOR combines cutting-edge cryptography with intuitive design to deliver 
            the most advanced privacy-preserving trading experience.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="border border-border/30 p-6 md:p-8 bg-background/50 backdrop-blur-sm [clip-path:polygon(16px_0,calc(100%_-_16px)_0,100%_16px,100%_calc(100%_-_16px),calc(100%_-_16px)_100%,16px_100%,0_calc(100%_-_16px),0_16px)]">
            <div className="mb-6">
              <div className="size-12 border border-primary/30 bg-primary/10 flex items-center justify-center mb-4 [clip-path:polygon(4px_0,calc(100%_-_4px)_0,100%_4px,100%_calc(100%_-_4px),calc(100%_-_4px)_100%,4px_100%,0_calc(100%_-_4px),0_4px)]">
                <div className="size-3 rounded-full bg-primary shadow-glow shadow-primary/50" />
              </div>
              <h3 className="font-mono text-lg text-primary uppercase mb-3">FHERC20 Tokens</h3>
            </div>
            <p className="font-mono text-sm text-foreground/70 leading-relaxed">
              Native support for fully homomorphic encrypted ERC20 tokens with encrypted balances. 
              Trade wZEC, mERC, and other privacy tokens with mathematical guarantees.
            </p>
          </div>

          <div className="border border-border/30 p-6 md:p-8 bg-background/50 backdrop-blur-sm [clip-path:polygon(16px_0,calc(100%_-_16px)_0,100%_16px,100%_calc(100%_-_16px),calc(100%_-_16px)_100%,16px_100%,0_calc(100%_-_16px),0_16px)]">
            <div className="mb-6">
              <div className="size-12 border border-primary/30 bg-primary/10 flex items-center justify-center mb-4 [clip-path:polygon(4px_0,calc(100%_-_4px)_0,100%_4px,100%_calc(100%_-_4px),calc(100%_-_4px)_100%,4px_100%,0_calc(100%_-_4px),0_4px)]">
                <div className="size-3 rounded-full bg-primary shadow-glow shadow-primary/50" />
              </div>
              <h3 className="font-mono text-lg text-primary uppercase mb-3">Indicator Balances</h3>
            </div>
            <p className="font-mono text-sm text-foreground/70 leading-relaxed">
              Privacy-preserving UI displays approximate balances (0.0000-0.9999) without revealing 
              exact amounts, maintaining usability while protecting sensitive information.
            </p>
          </div>

          <div className="border border-border/30 p-6 md:p-8 bg-background/50 backdrop-blur-sm [clip-path:polygon(16px_0,calc(100%_-_16px)_0,100%_16px,100%_calc(100%_-_16px),calc(100%_-_16px)_100%,16px_100%,0_calc(100%_-_16px),0_16px)]">
            <div className="mb-6">
              <div className="size-12 border border-primary/30 bg-primary/10 flex items-center justify-center mb-4 [clip-path:polygon(4px_0,calc(100%_-_4px)_0,100%_4px,100%_calc(100%_-_4px),calc(100%_-_4px)_100%,4px_100%,0_calc(100%_-_4px),0_4px)]">
                <div className="size-3 rounded-full bg-primary shadow-glow shadow-primary/50" />
              </div>
              <h3 className="font-mono text-lg text-primary uppercase mb-3">Open Source</h3>
            </div>
            <p className="font-mono text-sm text-foreground/70 leading-relaxed">
              Fully open-source implementation with transparent smart contracts. 
              Community-driven development with regular security audits and peer review.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <>
      <Hero />
      <DarkpoolSection />
      <FHESection />
      <FeaturesSection />
    </>
  );
}
