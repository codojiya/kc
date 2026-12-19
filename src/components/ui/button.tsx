import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:pointer-events-none disabled:opacity-50 active:scale-[0.99]',
  {
    variants: {
      variant: {
        primary: 'bg-forest text-canvas hover:bg-forest-deep shadow-soft',
        emerald: 'bg-emerald text-white hover:bg-[#007454] shadow-soft',
        secondary:
          'bg-surface text-ink border border-border hover:bg-sage hover:border-[#C5CCC0]',
        outlineLight:
          'bg-transparent text-canvas border border-mint/45 hover:bg-mint/15',
        ghost: 'text-ink hover:bg-sage/80',
        warning: 'bg-warning-bg text-warning-fg border border-[#E7D49A] hover:bg-[#FCE6A6]',
        danger: 'bg-error-bg text-error-fg border border-[#E4C5BC] hover:bg-[#F0D5CE]',
        link: 'text-forest underline-offset-4 hover:underline rounded-none h-auto px-0',
      },
      size: {
        sm: 'h-9 px-4 text-[13px]',
        md: 'h-11 min-h-[44px] px-5 text-sm',
        lg: 'h-12 min-h-[48px] px-6 text-[15px]',
        icon: 'h-11 w-11 min-h-[44px] min-w-[44px]',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
