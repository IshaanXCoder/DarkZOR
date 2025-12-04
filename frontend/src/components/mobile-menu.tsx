"use client";

import { cn } from "../lib/utils";
import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { WalletConnect } from "./wallet-connect";
import { useState } from "react";

interface MobileMenuProps {
  className?: string;
}

export const MobileMenu = ({ className }: MobileMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const isLandingPage = location.pathname === '/';

  const landingMenuItems = [
    { name: "About", href: "#about" },
    { name: "Features", href: "#features" },
    { name: "Privacy", href: "#privacy" },
    { name: "Docs", href: "#docs" },
  ];

  const appMenuItems = [
    { name: "Home", href: "/" },
    { name: "AMM", href: "/app" },
    { name: "Cross-Chain", href: "/crosschain" },
    { name: "Explorer", href: "/explorer" },
  ];

  const menuItems = isLandingPage ? landingMenuItems : appMenuItems;

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  return (
    <Dialog.Root modal={false} open={isOpen} onOpenChange={setIsOpen}>
      <Dialog.Trigger asChild>
        <button
          className={cn(
            "group lg:hidden p-2 text-foreground transition-colors",
            className
          )}
          aria-label="Open menu"
        >
          <Menu className="group-[[data-state=open]]:hidden" size={24} />
          <X className="hidden group-[[data-state=open]]:block" size={24} />
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <div
          data-overlay="true"
          className="fixed z-30 inset-0 bg-black/50 backdrop-blur-sm"
        />

        <Dialog.Content
          onInteractOutside={(e) => {
            if (
              e.target instanceof HTMLElement &&
              e.target.dataset.overlay !== "true"
            ) {
              e.preventDefault();
            }
          }}
          className="fixed top-0 left-0 w-full z-40 py-28 md:py-40"
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>

          <nav className="flex flex-col space-y-6 container mx-auto">
            {menuItems.map((item) => (
              isLandingPage && item.href.startsWith('#') ? (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={handleLinkClick}
                  className="text-xl font-mono uppercase text-foreground/60 transition-colors ease-out duration-150 hover:text-foreground/100 py-2"
                >
                  {item.name}
                </a>
              ) : (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={handleLinkClick}
                  className="text-xl font-mono uppercase text-foreground/60 transition-colors ease-out duration-150 hover:text-foreground/100 py-2"
                >
                  {item.name}
                </Link>
              )
            ))}

            <div className="mt-6 space-y-4">
              {isLandingPage ? (
                <Link
                  to="/app"
                  onClick={handleLinkClick}
                  className="inline-block text-xl font-mono uppercase text-primary transition-colors ease-out duration-150 hover:text-primary/80 py-2"
                >
                  Launch App
                </Link>
              ) : (
                <>
                  <Link
                    to="/"
                    onClick={handleLinkClick}
                    className="inline-block text-xl font-mono uppercase text-primary transition-colors ease-out duration-150 hover:text-primary/80 py-2"
                  >
                    Home
                  </Link>
                  <div className="pt-2">
                    <WalletConnect />
                  </div>
                </>
              )}
            </div>
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
