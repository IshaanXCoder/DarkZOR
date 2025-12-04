"use client";

import { Link, useLocation } from "react-router-dom";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { WalletConnect } from "./wallet-connect";
import { useEffect, useState } from "react";

export const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Show different navigation based on current route
  const isLandingPage = location.pathname === '/';

  return (
    <div className={`fixed z-50 pt-8 md:pt-14 top-0 left-0 w-full transition-all duration-300 ${
      isScrolled ? 'bg-black/90 backdrop-blur-md pt-4 md:pt-6' : ''
    }`}>
      <header className="flex items-center justify-between container">
        <Link to="/">
          <Logo className="w-[100px] md:w-[120px]" />
        </Link>
        
        {isLandingPage ? (
          <>
            <nav className="flex max-lg:hidden absolute left-1/2 -translate-x-1/2 items-center justify-center gap-x-10">
              {["About", "Features", "Privacy", "Docs"].map((item) => (
                <a
                  className="uppercase inline-block font-mono text-foreground/60 hover:text-foreground/100 duration-150 transition-colors ease-out"
                  href={`#${item.toLowerCase()}`}
                  key={item}
                >
                  {item}
                </a>
              ))}
            </nav>
            <Link className="uppercase max-lg:hidden transition-colors ease-out duration-150 font-mono text-primary hover:text-primary/80" to="/app">
              Launch App
            </Link>
          </>
        ) : (
          <>
            <nav className="flex max-lg:hidden absolute left-1/2 -translate-x-1/2 items-center justify-center gap-x-10">
              <Link 
                to="/" 
                className="uppercase inline-block font-mono text-foreground/60 hover:text-foreground/100 duration-150 transition-colors ease-out"
              >
                Home
              </Link>
              <Link 
                to="/app" 
                className={`uppercase inline-block font-mono duration-150 transition-colors ease-out ${
                  location.pathname === "/app" ? "text-primary" : "text-foreground/60 hover:text-foreground/100"
                }`}
              >
                AMM
              </Link>
              <Link 
                to="/crosschain" 
                className={`uppercase inline-block font-mono duration-150 transition-colors ease-out ${
                  location.pathname === "/crosschain" ? "text-primary" : "text-foreground/60 hover:text-foreground/100"
                }`}
              >
                Cross-Chain
              </Link>
              <Link 
                to="/explorer" 
                className={`uppercase inline-block font-mono duration-150 transition-colors ease-out ${
                  location.pathname === "/explorer" ? "text-primary" : "text-foreground/60 hover:text-foreground/100"
                }`}
              >
                Explorer
              </Link>
            </nav>
            <div className="max-lg:hidden">
              <WalletConnect />
            </div>
          </>
        )}
        
        <MobileMenu />
      </header>
    </div>
  );
};
