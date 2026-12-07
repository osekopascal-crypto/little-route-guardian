import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Link, useLocation } from "@tanstack/react-router";
import { ChartNoAxesCombined, Cookie, ShieldCheck, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  needsAnswer,
  onConsentChange,
  readChoice,
  saveChoices,
} from "@/lib/consent";

function hasGlobalPrivacyControl() {
  return (
    typeof navigator !== "undefined" &&
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
  );
}

export function CookieConsentBanner() {
  const { pathname } = useLocation();
  const isPrivacyPage = pathname === "/privacy";
  const panelRef = useRef<HTMLDivElement>(null);
  const [bannerOpen, setBannerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [gpcEnabled, setGpcEnabled] = useState(false);

  useEffect(() => {
    let active = true;

    const refreshConsent = async () => {
      const [shouldAsk, browserSignal] = await Promise.all([
        needsAnswer(["analytics"]),
        Promise.resolve(hasGlobalPrivacyControl()),
      ]);
      if (!active) return;
      setGpcEnabled(browserSignal);
      setAnalyticsEnabled(readChoice("analytics") === "granted");
      setBannerOpen(shouldAsk);
    };

    const unsubscribe = onConsentChange(() => void refreshConsent());
    void refreshConsent();
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!bannerOpen || !isPrivacyPage || !panelRef.current) return;

    const panel = panelRef.current;
    const previousPadding = document.body.style.paddingBottom;
    const updatePadding = () => {
      document.body.style.paddingBottom = `${panel.getBoundingClientRect().height}px`;
    };
    const observer = new ResizeObserver(updatePadding);
    observer.observe(panel);
    updatePadding();

    return () => {
      observer.disconnect();
      document.body.style.paddingBottom = previousPadding;
    };
  }, [bannerOpen, isPrivacyPage]);

  function chooseAnalytics(choice: "granted" | "denied") {
    saveChoices({ analytics: choice });
    setAnalyticsEnabled(choice === "granted" && !gpcEnabled);
    setBannerOpen(false);
    setSettingsOpen(false);
  }

  function openSettings() {
    setAnalyticsEnabled(readChoice("analytics") === "granted");
    setSettingsOpen(true);
  }

  return (
    <>
      <div className="fixed bottom-3 right-3 z-40">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={openSettings}
          className="min-h-10 gap-2 rounded-lg border-border bg-card/95 px-3 shadow-level-2 backdrop-blur"
        >
          <Cookie aria-hidden="true" className="size-4" />
          Cookie settings
        </Button>
      </div>

      {bannerOpen && !isPrivacyPage && (
        <DialogPrimitive.Root open onOpenChange={() => undefined}>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-obsidian/55 backdrop-blur-sm" />
            <DialogPrimitive.Content
              aria-describedby="consent-description"
              onEscapeKeyDown={(event) => event.preventDefault()}
              onPointerDownOutside={(event) => event.preventDefault()}
              onInteractOutside={(event) => event.preventDefault()}
              className="fixed left-1/2 top-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border border-border bg-card p-5 text-card-foreground shadow-level-3 sm:p-7"
            >
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/20 text-foreground">
                  <ShieldCheck className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="type-label text-muted-foreground">Little Route Guardian</p>
                  <DialogPrimitive.Title className="type-h2 mt-1">
                    Your privacy choices
                  </DialogPrimitive.Title>
                </div>
              </div>

              <DialogPrimitive.Description
                id="consent-description"
                className="type-body-sm mt-4 text-muted-foreground"
              >
                Optional clicks and app events stay off for every visitor unless you accept. We
                count visits without identifying you. If you accept, we also measure clicks and
                other actions. This helps us improve the site.
              </DialogPrimitive.Description>

              <p className="type-caption mt-3 text-muted-foreground">
                You can change this choice later using Cookie settings. Read our{" "}
                <Link to="/privacy" className="font-semibold text-foreground underline underline-offset-4">
                  privacy information
                </Link>
                .
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => chooseAnalytics("denied")}
                  className="min-h-11 w-full rounded-lg"
                >
                  Reject all
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => chooseAnalytics("granted")}
                  className="min-h-11 w-full rounded-lg"
                >
                  Accept all
                </Button>
              </div>
              <Button
                type="button"
                variant="ghost"
                onClick={openSettings}
                className="mt-2 min-h-10 w-full rounded-lg text-muted-foreground"
              >
                Cookie settings
              </Button>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
      )}

      {bannerOpen && isPrivacyPage && (
        <div
          ref={panelRef}
          role="region"
          aria-label="Privacy choices"
          className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/95 shadow-level-3 backdrop-blur-xl"
        >
          <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6">
            <p className="type-body-sm text-foreground">
              Optional clicks and app events stay off for every visitor unless you accept. We
              count visits without identifying you. If you accept, we also measure clicks and
              other actions. This helps us improve the site.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => chooseAnalytics("denied")}
                className="min-h-11 w-full rounded-lg"
              >
                Reject all
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => chooseAnalytics("granted")}
                className="min-h-11 w-full rounded-lg"
              >
                Accept all
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={openSettings}
                className="col-span-2 min-h-10 rounded-lg text-muted-foreground"
              >
                Cookie settings
              </Button>
            </div>
          </div>
        </div>
      )}

      <DialogPrimitive.Root open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-obsidian/55 backdrop-blur-sm" />
          <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-[60] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border border-border bg-card p-5 text-card-foreground shadow-level-3 sm:p-7">
            <DialogPrimitive.Close asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close cookie settings"
                title="Close cookie settings"
                className="absolute right-3 top-3 rounded-lg"
              >
                <X aria-hidden="true" />
              </Button>
            </DialogPrimitive.Close>
            <div className="flex items-start gap-3 pr-7">
              <ChartNoAxesCombined className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <DialogPrimitive.Title className="type-h2">Cookie settings</DialogPrimitive.Title>
                <DialogPrimitive.Description className="type-body-sm mt-2 text-muted-foreground">
                  Choose whether optional site measurement can include interactions.
                </DialogPrimitive.Description>
              </div>
            </div>

            {gpcEnabled && (
              <p className="type-caption mt-4 rounded-lg border border-border bg-muted px-3 py-2.5 text-muted-foreground">
                Your browser&apos;s Global Privacy Control signal applies. Optional analytics stays
                off while this signal is active.
              </p>
            )}

            <div className="mt-5 divide-y divide-border rounded-lg border border-border">
              <div className="flex items-start justify-between gap-4 p-4">
                <div>
                  <p className="type-button">Necessary</p>
                  <p className="type-caption mt-1 text-muted-foreground">
                    Required for sign-in and essential site operation.
                  </p>
                </div>
                <span className="type-meta shrink-0 pt-0.5 text-muted-foreground">Always on</span>
              </div>
              <div className="flex items-start justify-between gap-4 p-4">
                <div className="pr-2">
                  <p className="type-button">Analytics, provided by Lovable</p>
                  <p className="type-caption mt-1 text-muted-foreground">
                    Counts visits without identifying you; with your choice, it also measures clicks
                    and app events.
                  </p>
                </div>
                <Switch
                  aria-label="Allow analytics from Lovable"
                  checked={analyticsEnabled && !gpcEnabled}
                  disabled={gpcEnabled}
                  onCheckedChange={setAnalyticsEnabled}
                  className="mt-0.5 shrink-0"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <Link
                to="/privacy"
                onClick={() => setSettingsOpen(false)}
                className="type-caption font-semibold text-foreground underline underline-offset-4"
              >
                Privacy information
              </Link>
              <Button
                type="button"
                onClick={() => chooseAnalytics(analyticsEnabled ? "granted" : "denied")}
                className="min-h-10 rounded-lg"
              >
                Save choices
              </Button>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}