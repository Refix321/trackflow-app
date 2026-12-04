"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Lock } from "lucide-react";
import { useLocale } from "@/components/providers/LocaleProvider";
import { PRO_PRICE_USD, type UpgradeReason } from "@/lib/plans";

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reason: UpgradeReason | null;
  onUpgrade: () => void;
  upgrading?: boolean;
}

const REASON_KEYS: Record<
  UpgradeReason,
  "reasonProject" | "reasonTask" | "reasonTemplate" | "reasonExport" | "reasonSummary"
> = {
  project: "reasonProject",
  task: "reasonTask",
  template: "reasonTemplate",
  export: "reasonExport",
  summary: "reasonSummary",
};

export function UpgradeModal({
  open,
  onOpenChange,
  reason,
  onUpgrade,
  upgrading = false,
}: UpgradeModalProps) {
  const { t } = useLocale();

  const comparison = [
    {
      label: t.pricing.freeFeatures.projects,
      free: t.pricing.freeTitle,
      pro: t.pricing.proFeatures.projects,
    },
    {
      label: t.pricing.freeFeatures.tasks,
      free: t.pricing.freeTitle,
      pro: t.pricing.proFeatures.tasks,
    },
    {
      label: t.pricing.freeFeatures.templates,
      free: t.pricing.freeTitle,
      pro: t.pricing.proFeatures.templates,
    },
    {
      label: t.pricing.freeFeatures.export,
      free: "—",
      pro: t.pricing.proFeatures.export,
    },
    {
      label: t.pricing.freeFeatures.summary,
      free: "—",
      pro: t.pricing.proFeatures.summary,
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" dir="auto">
        <DialogHeader>
          <DialogTitle className="text-xl">{t.upgrade.title}</DialogTitle>
          <DialogDescription>
            {t.upgrade.subtitle}
            {reason ? (
              <span className="mt-2 flex items-center gap-2 rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
                <Lock className="h-4 w-4 shrink-0" />
                {t.upgrade[REASON_KEYS[reason]]}
              </span>
            ) : null}
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-lg border">
          <div className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-b bg-muted/50 px-3 py-2 text-xs font-medium text-muted-foreground">
            <span>{t.upgrade.feature}</span>
            <span>{t.upgrade.freePlan}</span>
            <span className="text-primary">{t.upgrade.proPlan}</span>
          </div>
          {comparison.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-b px-3 py-2 text-sm last:border-b-0"
            >
              <span>{row.label}</span>
              <span className="text-muted-foreground">{row.free}</span>
              <span className="flex items-center gap-1 text-primary">
                <Check className="h-3.5 w-3.5" />
                <span className="max-w-[11rem] text-start">{row.pro}</span>
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between rounded-lg bg-primary/5 px-3 py-2">
          <span className="text-sm text-muted-foreground">
            {t.upgrade.proPlan}
          </span>
          <Badge>
            ${PRO_PRICE_USD} {t.pricing.perMonth} {t.pricing.usd}
          </Badge>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {t.upgrade.maybeLater}
          </Button>
          <Button onClick={onUpgrade} disabled={upgrading}>
            {upgrading ? t.common.loading : t.upgrade.upgradeCta}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
