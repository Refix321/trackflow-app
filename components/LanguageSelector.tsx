"use client";

import { useTransition } from "react";
import { Languages } from "lucide-react";
import { toast } from "sonner";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLocale } from "@/components/providers/LocaleProvider";
import { useProfile } from "@/components/providers/ProfileProvider";
import { LOCALES, LOCALE_META } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";

export function LanguageSelector() {
  const { locale, setLocale, t } = useLocale();
  const { profile } = useProfile();
  const [isPending, startTransition] = useTransition();

  function handleChange(next: string) {
    setLocale(next as typeof locale);
    if (!profile) return;

    startTransition(async () => {
      const { error } = await supabase
        .from("users")
        .update({ preferred_language: next })
        .eq("id", profile.id);

      if (error) toast.error(t.auth.genericError);
    });
  }

  return (
    <Select value={locale} onValueChange={handleChange} disabled={isPending}>
      <SelectTrigger className="w-[124px] gap-2" aria-label={t.nav.language}>
        <Languages className="h-4 w-4 shrink-0 text-muted-foreground" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {LOCALES.map((code) => (
          <SelectItem key={code} value={code}>
            {LOCALE_META[code].label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
