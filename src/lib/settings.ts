import { useEffect, useState } from "react";

const ECOM_KEY = "prado_ecom_enabled";
const EVENT = "ecom-changed";

export function isEcommerceEnabled() {
  try {
    const v = localStorage.getItem(ECOM_KEY);
    return v === null ? true : v === "true";
  } catch {
    return true;
  }
}

export function setEcommerceEnabled(enabled: boolean) {
  localStorage.setItem(ECOM_KEY, String(enabled));
  window.dispatchEvent(new Event(EVENT));
}

export function useEcommerce() {
  const [enabled, setEnabled] = useState(isEcommerceEnabled);
  useEffect(() => {
    const handler = () => setEnabled(isEcommerceEnabled());
    window.addEventListener(EVENT, handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener(EVENT, handler);
      window.removeEventListener("storage", handler);
    };
  }, []);
  return enabled;
}
