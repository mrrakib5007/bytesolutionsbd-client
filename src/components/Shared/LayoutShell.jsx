"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Shared/Navbar";
import Footer from "@/components/Shared/Footer";

/**
 * LayoutShell conditionally renders Navbar and Footer:
 * - Hidden on all /paramount, /control-panel, /admin, and standalone ad landing routes (/wa-sender-pro)
 * - Visible on all public pages and /dashboard
 */
export default function LayoutShell({ children }) {
  const pathname = usePathname();
  const isStandaloneRoute =
    pathname?.startsWith("/paramount") ||
    pathname?.startsWith("/control-panel") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/wa-sender-pro");

  if (isStandaloneRoute) {
    return <main className="flex-1 flex flex-col">{children}</main>;
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
