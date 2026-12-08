export const popupBackdropMotion = (closing) => `${closing ? "animate-[admin-backdrop-out_.2s_ease-in_both]" : "animate-[admin-backdrop-in_.22s_cubic-bezier(.22,1,.36,1)_both]"} motion-reduce:![animation-duration:1ms]`;

export const popupPanelMotion = (closing) => `${closing ? "animate-[admin-panel-out_.2s_ease-in_both]" : "animate-[admin-panel-in_.22s_cubic-bezier(.22,1,.36,1)_both]"} motion-reduce:![animation-duration:1ms]`;

export const dropdownExitDuration = 150;

export const dropdownMotion = (open) => `transition-opacity duration-150 starting:opacity-0 motion-reduce:transition-none ${open ? "ease-out opacity-100" : "pointer-events-none ease-in opacity-0"}`;
