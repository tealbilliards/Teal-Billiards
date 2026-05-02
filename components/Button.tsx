import { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "danger" | "ghost";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "text-white disabled:opacity-50",
  secondary:
    "bg-transparent border border-[#0B5B55] text-[#0B5B55] hover:bg-[#0B5B55]/10 disabled:opacity-50",
  danger:
    "bg-[#C8443C] text-white hover:bg-[#b03c35] disabled:opacity-50",
  ghost:
    "bg-transparent text-[#6C746F] hover:bg-[#E2DDD2] disabled:opacity-50",
};

const variantStyles: Record<Variant, React.CSSProperties> = {
  primary:   { backgroundColor: "#0B5B55" },
  secondary: {},
  danger:    {},
  ghost:     {},
};

const sizeClasses: Record<Size, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-5 py-2.5 text-sm",
};

export default function Button({
  variant = "primary",
  size = "md",
  className = "",
  style,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled}
      style={{ ...variantStyles[variant], ...style }}
      className={`inline-flex items-center justify-center font-semibold rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
