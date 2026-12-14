// components/GlobalHeader.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import CreditsPill from "./CreditsPill";
import { Menu, X } from "lucide-react";
import { useUser } from "@/lib/useUser";

const imageToolLinks = [
  { href: "/image-resizer", label: "Image Resizer", shortLabel: "Resize" },
  { href: "/image-compressor", label: "Image Compressor", shortLabel: "Compress" },
  { href: "/image-upscaler", label: "Image Upscaler", shortLabel: "Upscale" },
];

const toolLinkClass = "inline-flex h-11 items-center whitespace-nowrap text-sm font-semibold text-blue-700 hover:text-blue-900 hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-blue-600";

export default function GlobalHeader() {
  const { user, loading, logout } = useUser();
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b shadow-sm">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* LEFT — Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="size-9 rounded-xl sm:size-11 bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg flex items-center justify-center relative overflow-hidden">
            <div
              className="absolute w-5 h-5 rounded-md border-2 border-white/40"
              style={{ top: "6px", left: "6px" }}
            />
            <div
              className="absolute w-4 h-4 rounded-md bg-white"
              style={{ bottom: "6px", right: "6px" }}
            />
          </div>

          <span className="text-lg font-semibold tracking-tight sm:text-xl">
            <span className="text-gray-700">remove-background</span>
            <span className="bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent font-bold">
              .tech
            </span>
          </span>
        </Link>

        {/* RIGHT — Desktop Links */}
        <nav aria-label="Main navigation" className="hidden items-center gap-4 lg:flex xl:gap-6">
          {imageToolLinks.map(({ href, label }) => (
            <Link key={href} href={href} className={toolLinkClass}>
              {label}
            </Link>
          ))}
          <Link href="/blog" className="text-sm font-medium hover:text-gray-900">
            Guides
          </Link>
          <Link href="/pricing" className="text-sm font-medium hover:text-gray-900">
            Pricing
          </Link>

          {loading ? <span aria-hidden="true" className="h-9 w-32 animate-pulse rounded bg-gray-100" /> : user ? (
            <>
              <CreditsPill />
              <button
                onClick={logout}
                className="px-5 py-2.5 bg-red-600 text-white rounded-full font-medium hover:bg-red-700 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="text-sm font-medium hover:text-gray-900">
                Log in
              </Link>
              <Link
                href="/auth/signup"
                className="px-6 py-2.5 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition"
              >
                Sign Up
              </Link>
            </>
          )}
        </nav>

        {/* RIGHT — Hamburger (mobile only) */}
        <button
          className="shrink-0 rounded-md p-2 lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle Menu"
          aria-expanded={open}
          aria-controls="mobile-navigation"
        >
          {open ? <X size={30} /> : <Menu size={30} />}
        </button>
      </div>

      <nav aria-label="Image tools" className="flex h-11 items-center justify-center gap-6 border-t border-slate-100 px-4 lg:hidden">
        {imageToolLinks.map(({ href, label, shortLabel }) => (
          <Link key={href} href={href} aria-label={label} className={toolLinkClass} onClick={() => setOpen(false)}>
            <span className="sm:hidden">{shortLabel}</span>
            <span className="hidden sm:inline">{label}</span>
          </Link>
        ))}
      </nav>

      {/* MOBILE DROPDOWN MENU */}
      {open && (
        <div id="mobile-navigation" className="max-h-[calc(100dvh-121px)] space-y-4 overflow-y-auto border-t bg-white px-6 py-4 shadow-md lg:hidden">
          <Link href="/blog" className="block text-lg font-medium text-gray-800" onClick={() => setOpen(false)}>
            Guides
          </Link>
          <Link
            href="/pricing"
            className="block text-lg font-medium text-gray-800"
            onClick={() => setOpen(false)}
          >
            Pricing
          </Link>

          {!loading && (user ? (
            <>
              <div className="pt-2">
                <CreditsPill />
              </div>

              <button
                onClick={() => {
                  setOpen(false);
                  logout();
                }}
                className="w-full mt-3 px-6 py-3 bg-red-600 text-white rounded-full font-medium hover:bg-red-700 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="block text-lg font-medium text-gray-800"
                onClick={() => setOpen(false)}
              >
                Log in
              </Link>

              <Link
                href="/auth/signup"
                className="block text-center mt-3 px-6 py-3 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition"
                onClick={() => setOpen(false)}
              >
                Sign Up
              </Link>
            </>
          ))}
        </div>
      )}
    </header>
  );
}
