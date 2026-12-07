"use client";
import { useState } from "react";
import { authApi } from "@/services/api";
export default function GoogleSignInButton({ className, children }) {
  const [error, setError] = useState("");
  async function start() {
    try { const { url } = await authApi.google(); window.location.href = url; }
    catch (caught) { setError(caught.message); }
  }
  return <><button type="button" className={className} onClick={start}>{children}</button>{error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}</>;
}
