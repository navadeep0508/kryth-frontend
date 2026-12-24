import type { ImgHTMLAttributes } from 'react';

/**
 * Official KRYTH emblem.
 * Decorative by default: pair with a visible "KRYTH" label nearby.
 */
export function KrythLogo({
  className = 'h-5 w-5',
  alt = '',
  width = 20,
  height = 20,
  ...props
}: Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'>) {
  return (
    <img
      src="/brand/kryth-logo.png"
      alt={alt}
      width={width}
      height={height}
      draggable={false}
      className={`select-none object-contain ${className}`}
      {...props}
    />
  );
}
