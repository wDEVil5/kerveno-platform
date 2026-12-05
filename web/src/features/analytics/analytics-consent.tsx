"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const GTM_ID = "GTM-PB2GTFD9";
const PREFERENCE_KEY = "kerveno-analytics-consent-v1";
const OPEN_PREFERENCES_EVENT = "kerveno:open-analytics-preferences";

function loadGoogleTagManager() {
  if (document.querySelector(`script[data-kerveno-gtm="${GTM_ID}"]`)) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function (...args: unknown[]) {
    window.dataLayer.push(args);
  };
  window.gtag("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.gtag("consent", "update", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  script.dataset.kervenoGtm = GTM_ID;
  document.head.appendChild(script);
}

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

export function AnalyticsConsent() {
  const [choice, setChoice] = useState<"accepted" | "rejected" | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(PREFERENCE_KEY);
    if (saved === "accepted" || saved === "rejected") setChoice(saved);
    setReady(true);

    const openPreferences = () => setChoice(null);
    window.addEventListener(OPEN_PREFERENCES_EVENT, openPreferences);
    return () => window.removeEventListener(OPEN_PREFERENCES_EVENT, openPreferences);
  }, []);

  useEffect(() => {
    if (choice === "accepted") loadGoogleTagManager();
  }, [choice]);

  function saveChoice(nextChoice: "accepted" | "rejected") {
    window.localStorage.setItem(PREFERENCE_KEY, nextChoice);
    if (nextChoice === "rejected" && window.dataLayer) {
      window.gtag("consent", "update", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
    }
    setChoice(nextChoice);
  }

  if (!ready || choice !== null) return null;

  return (
    <aside
      aria-label="Preferencias de analítica"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-4xl rounded-kv-lg border border-border bg-surface p-5 shadow-[0_16px_60px_rgba(20,20,35,0.14)] sm:inset-x-6 sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-6"
    >
      <div className="max-w-2xl">
        <h2 className="font-display text-base font-semibold">Tu privacidad importa</h2>
        <p className="mt-1.5 text-sm leading-6 text-muted">
          Usamos Google Analytics para entender cómo se usa Kerveno y mejorar el sitio. Solo se activa si aceptas. Puedes cambiar tu decisión cuando quieras.
          {" "}<Link href="/privacidad#cookies" className="font-medium text-iris underline underline-offset-4">Ver detalles</Link>
        </p>
      </div>
      <div className="mt-4 flex shrink-0 flex-wrap gap-2 sm:mt-0">
        <button
          type="button"
          onClick={() => saveChoice("rejected")}
          className="min-h-11 rounded-full border border-border px-4 text-sm font-medium transition-colors hover:bg-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris"
        >
          Rechazar
        </button>
        <button
          type="button"
          onClick={() => saveChoice("accepted")}
          className="min-h-11 rounded-full bg-graphite px-5 text-sm font-medium text-white transition-colors hover:bg-iris focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris"
        >
          Aceptar analítica
        </button>
      </div>
    </aside>
  );
}

export function AnalyticsPreferencesButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_PREFERENCES_EVENT))}
      className="min-h-11 rounded-sm text-left text-[14px] font-semibold text-iris underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-iris"
    >
      Configurar preferencias de analítica
    </button>
  );
}
