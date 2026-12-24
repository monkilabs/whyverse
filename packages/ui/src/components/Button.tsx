import type { ComponentProps } from 'react';

interface ButtonProps extends ComponentProps<'button'> {
  /** `secondary` is for the choice that is not the main one. */
  variant?: 'primary' | 'secondary';
}

/** The site's button. Each site styles `.button` and `.button-quiet` in its own look. */
export function Button({ variant = 'primary', type = 'button', className, ...props }: ButtonProps) {
  const classes = ['button', variant === 'secondary' && 'button-quiet', className].filter(Boolean).join(' ');
  return <button {...props} type={type} className={classes} />;
}
