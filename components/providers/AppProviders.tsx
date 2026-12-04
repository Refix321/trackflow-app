"use client";

import { LocaleProvider, useLocale } from "@/components/providers/LocaleProvider";
import { ProfileProvider } from "@/components/providers/ProfileProvider";
import { DataProvider } from "@/components/providers/DataProvider";
import { UpgradeProvider } from "@/components/providers/UpgradeProvider";

function ProfileLanguageBridge({ children }: { children: React.ReactNode }) {
  const { setLocale } = useLocale();

  return (
    <ProfileProvider onProfileLanguage={setLocale}>{children}</ProfileProvider>
  );
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <LocaleProvider>
      <ProfileLanguageBridge>
        <DataProvider>
          <UpgradeProvider>{children}</UpgradeProvider>
        </DataProvider>
      </ProfileLanguageBridge>
    </LocaleProvider>
  );
}
