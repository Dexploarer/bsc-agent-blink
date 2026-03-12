"use client";

import Link from "next/link";
import { ConnectKitButton } from "connectkit";

export function Navbar() {
  return (
    <nav className="w-full px-6 py-4 flex justify-between items-center border-b border-gray-800">
      <Link href="/" className="flex items-center gap-2">
        <span className="text-xl font-bold text-white">BSC Agent Blink</span>
      </Link>

      <div className="flex items-center gap-4">
        <Link
          href="https://github.com/Dexploarer/bsc-agent-blink"
          target="_blank"
          className="text-sm text-gray-400 hover:text-white transition-colors"
        >
          GitHub
        </Link>
        <Link
          href="https://docs.dialect.to"
          target="_blank"
          className="text-sm text-gray-400 hover:text-white transition-colors"
        >
          Docs
        </Link>
        <ConnectKitButton />
      </div>
    </nav>
  );
}
