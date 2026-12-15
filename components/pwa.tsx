"use client";

import { useEffect } from "react";

// Registra il service worker minimo che rende Cosmo Radar installabile
// come web app sul telefono. Il service worker non mette in cache dati.
export function RegistraServiceWorker() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Se il browser non lo consente, l'app funziona lo stesso da browser.
      });
    }
  }, []);
  return null;
}
