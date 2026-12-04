"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { UpgradeModal } from "@/components/UpgradeModal";
import { useLocale } from "@/components/providers/LocaleProvider";
import { useProfile } from "@/components/providers/ProfileProvider";
import type { UpgradeReason } from "@/lib/plans";

interface UpgradeContextValue {
  requestUpgrade: (reason: UpgradeReason) => void;
  startCheckout: () => Promise<void>;
}

const UpgradeContext = createContext<UpgradeContextValue | null>(null);

export function UpgradeProvider({ children }: { children: React.ReactNode }) {
  const { t } = useLocale();
  const { session, refreshProfile } = useProfile();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<UpgradeReason | null>(null);
  const [upgrading, setUpgrading] = useState(false);

  const requestUpgrade = useCallback((nextReason: UpgradeReason) => {
    setReason(nextReason);
    setOpen(true);
  }, []);

  const startCheckout = useCallback(async () => {
    if (!session?.access_token) {
      router.push("/login");
      return;
    }

    setUpgrading(true);
    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({}),
      });

      const payload = (await response.json().catch(() => null)) as {
        url?: string;
        error?: string;
      } | null;

      if (!response.ok || !payload?.url) {
        if (payload?.error === "billing_not_configured") {
          toast.error(t.pricing.checkoutUnavailable);
        } else {
          toast.error(t.pricing.checkoutError);
        }
        return;
      }

      window.location.href = payload.url;
    } catch {
      toast.error(t.pricing.checkoutError);
    } finally {
      setUpgrading(false);
      await refreshProfile();
    }
  }, [refreshProfile, router, session, t]);

  const value = useMemo<UpgradeContextValue>(
    () => ({ requestUpgrade, startCheckout }),
    [requestUpgrade, startCheckout]
  );

  return (
    <UpgradeContext.Provider value={value}>
      {children}
      <UpgradeModal
        open={open}
        onOpenChange={setOpen}
        reason={reason}
        onUpgrade={() => void startCheckout()}
        upgrading={upgrading}
      />
    </UpgradeContext.Provider>
  );
}

export function useUpgrade() {
  const context = useContext(UpgradeContext);
  if (!context) {
    throw new Error("useUpgrade must be used within UpgradeProvider");
  }
  return context;
}
