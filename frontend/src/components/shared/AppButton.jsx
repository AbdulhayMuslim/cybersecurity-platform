const variants = {
  primary: "bg-brand-primary text-white hover:bg-brand-primary-hover",
  secondary:
    "border border-border bg-background text-foreground hover:border-brand-primary hover:bg-brand-primary/10 hover:text-brand-primary",
  outline:
    "border border-border bg-background text-foreground hover:border-brand-primary hover:text-brand-primary",
  danger: "border border-red-600 bg-red-600 text-white hover:bg-red-700",
  softDanger:
    "border border-red-500/50 bg-red-500/10 text-red-700 hover:border-red-600 hover:bg-red-600 hover:text-white dark:text-red-400",
  modalPrimary: "bg-brand-primary text-white hover:brightness-95",
};

export default function AppButton({ variant, className = "", ...props }) {
  return (
    <button
      {...props}
      className={`transition-[color,background-color,border-color,box-shadow,opacity,transform,translate,filter] duration-300! motion-reduce:transition-none ${variants[variant] || ""} ${className}`}
    />
  );
}
