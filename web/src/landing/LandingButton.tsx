import { type ComponentPropsWithoutRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export const landingEase = [0.22, 1, 0.36, 1] as const;
export const landingFocus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';
export const landingButton = 'inline-flex min-h-12 items-center justify-center rounded-md border px-5 text-sm font-medium';
export const landingPrimary = 'border-primary bg-primary font-semibold text-primary-foreground hover:bg-primary-hover';
export const landingSecondary = 'border-border-strong bg-surface-subtle text-foreground hover:bg-surface';

type LandingButtonProps = ComponentPropsWithoutRef<typeof motion.button> & { primary?: boolean };

export function LandingButton({ primary, className = '', ...props }: LandingButtonProps) {
  const reducedMotion = useReducedMotion();
  const feedback = reducedMotion || props.disabled || props['aria-disabled']
    ? {}
    : {
        whileHover: { scale: 1.01 },
        whileTap: { scale: 0.99 },
        transition: { duration: 0.25, ease: landingEase },
      };

  return (
    <motion.button
      type="button"
      className={`${landingButton} ${primary ? landingPrimary : landingSecondary} ${landingFocus} ${className}`}
      {...feedback}
      {...props}
    />
  );
}
