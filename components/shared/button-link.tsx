import type { ComponentProps } from "react";

const variants = {
  solid: "border-orange bg-orange text-on-orange hover:border-orange-hover hover:bg-orange-hover",
  outline: "border-outline bg-page/50 text-text hover:border-orange",
};

interface ButtonLinkProps extends ComponentProps<"a"> {
  variant?: keyof typeof variants;
}

export default function ButtonLink({ variant = "outline", className = "", ...props }: ButtonLinkProps) {
  return (
    <a
      {...props}
      className={`inline-flex min-h-[52px] items-center justify-center gap-2 rounded-button border-[1.5px] px-[22px] py-[13px] text-body font-bold transition-colors ${variants[variant]} ${className}`}
    />
  );
}
