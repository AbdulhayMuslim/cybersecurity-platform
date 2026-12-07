"use client";

import { useSyncExternalStore } from "react";
import { Toaster } from "sonner";


const toasterStyles = [
  `[&_[data-sonner-toast][data-styled="true"]]:[isolation:isolate]`,
  `[&_[data-sonner-toast][data-styled="true"]]:[overflow:visible]!`,
  `[&_[data-sonner-toast][data-styled="true"]]:[backdrop-filter:blur(38px)_saturate(190%)_contrast(105%)]`,
  `[&_[data-sonner-toast][data-styled="true"]]:[-webkit-backdrop-filter:blur(38px)_saturate(190%)_contrast(105%)]`,
  `[&_[data-sonner-toast][data-styled="true"]::before]:[display:none]`,
  `[&_[data-sonner-toast][data-styled="true"]::after]:[display:none]`,
  `[&_[data-sonner-toast][data-styled="true"]_[data-close-button]]:[z-index:3]`,
  `[&_[data-sonner-toast][data-styled="true"]]:[border-color:rgb(255_255_255_/_.9)]!`,
  `[&_[data-sonner-toast][data-styled="true"]]:[background:radial-gradient(circle_at_12%_0%,rgb(255_255_255_/_.92),transparent_42%),linear-gradient(135deg,rgb(255_255_255_/_.82),rgb(241_245_249_/_.72)_52%,rgb(255_255_255_/_.78))]!`,
  `[&_[data-sonner-toast][data-styled="true"]]:[color:#172033]!`,
  `[&_[data-sonner-toast][data-styled="true"]]:[box-shadow:0_22px_55px_rgb(51_65_85_/_.2),0_7px_18px_rgb(148_163_184_/_.16),inset_0_1px_0_rgb(255_255_255_/_.92),inset_1px_0_0_rgb(255_255_255_/_.68),inset_0_-1px_0_rgb(148_163_184_/_.2)]!`,
  `[&_[data-sonner-toast][data-styled="true"]]:[backdrop-filter:blur(32px)_saturate(185%)_contrast(108%)]!`,
  `[&_[data-sonner-toast][data-styled="true"][data-type="success"]]:[background:radial-gradient(circle_at_12%_0%,rgb(255_255_255_/_.94),transparent_42%),linear-gradient(135deg,rgb(236_253_245_/_.84),rgb(255_255_255_/_.76)_58%,rgb(209_250_229_/_.72))]!`,
  `dark:[&_[data-sonner-toast][data-styled="true"]]:[border-color:rgb(101_119_148_/_.82)]!`,
  `dark:[&_[data-sonner-toast][data-styled="true"]]:[background:linear-gradient(145deg,rgb(41_54_75_/_.82),rgb(23_29_41_/_.76))]!`,
  `dark:[&_[data-sonner-toast][data-styled="true"]]:[color:#f3f6fc]!`,
  `dark:[&_[data-sonner-toast][data-styled="true"]]:[box-shadow:0_24px_64px_rgb(0_0_0_/_.56),inset_0_1px_0_rgb(255_255_255_/_.14)]!`,
  `dark:[&_[data-sonner-toast][data-styled="true"]]:[backdrop-filter:blur(32px)_saturate(165%)_contrast(108%)]!`,
  `dark:[&_[data-sonner-toast][data-styled="true"][data-type="success"]]:[background:linear-gradient(145deg,rgb(25_83_67_/_.82),rgb(23_29_41_/_.76))]!`,
  `dark:[&_[data-sonner-toast]_[data-description]]:[color:#c2cada]!`,
].join(" ");

export default function DashboardToaster() {
  const theme = useSyncExternalStore((callback) => { window.addEventListener("themechange", callback); return () => window.removeEventListener("themechange", callback); }, () => document.documentElement.classList.contains("dark") ? "dark" : "light", () => "light");
  return <Toaster className={toasterStyles} theme={theme} position="top-right" dir="ltr" offset={{ top: "5rem", right: "1rem" }} mobileOffset={{ top: "4.75rem", right: ".75rem" }} richColors closeButton expand={false} visibleToasts={5} duration={4000} toastOptions={{ style: { borderRadius: "12px" } }} />;
}
