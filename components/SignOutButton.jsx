"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function SignOutButton({ className = "", showIcon = true }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await authClient.signOut();
    } finally {
      router.replace("/sign-in");
      router.refresh();
    }
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={busy}
      className={[
        "inline-flex min-h-[44px] items-center gap-1.5 text-[12px] font-medium text-muted transition-colors hover:text-ink disabled:opacity-50",
        className,
      ].join(" ")}
    >
      {showIcon ? <LogOut size={14} /> : null}
      {busy ? "Signing out…" : "Sign out"}
    </button>
  );
}
