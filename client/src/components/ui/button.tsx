/**
 * shadcn/ui Button Component
 * Supports variants (default, outline, ghost, link) and sizes (default, sm, lg, icon).
 */
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-rose text-white hover:bg-rose/90 hover:scale-105 hover:shadow-[0_4px_20px_rgba(244,143,177,0.5)]",
        outline:
          "border border-rose text-rose bg-transparent hover:bg-blush/20 hover:scale-105 hover:shadow-[0_4px_20px_rgba(244,143,177,0.4)]",
        hero:
          "border-2 border-white text-white bg-transparent hover:scale-105 hover:shadow-[0_4px_20px_rgba(244,143,177,0.6)]",
        ghost: "hover:bg-blush/30 text-gray-700",
        link: "text-rose underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-9 px-3 text-xs",
        lg: "h-12 px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
