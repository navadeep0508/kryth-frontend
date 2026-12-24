import type { ReactNode } from 'react';

interface SectionHeadingProps {
  label: string;
  title: ReactNode;
  description?: ReactNode;
  align?: 'left' | 'center';
  className?: string;
  aside?: ReactNode;
}

export function SectionHeading({
  label,
  title,
  description,
  align = 'center',
  className = '',
  aside,
}: SectionHeadingProps) {
  const centered = align === 'center';
  return (
    <div
      className={`flex flex-col ${
        centered ? 'items-center text-center' : 'lg:flex-row lg:items-end lg:justify-between'
      } gap-7 ${className}`}
    >
      <div className={centered ? 'mx-auto max-w-3xl' : 'max-w-2xl'}>
        <p className="font-mono text-xs text-[#5D677A]">{label}</p>
        <h2 className="mt-3 font-display text-3xl font-medium leading-[1.06] tracking-[-0.03em] text-[#0D1118] text-balance sm:text-[46px]">
          {title}
        </h2>
        {description && (
          <p
            className={`mt-4 text-base leading-[1.65] text-[#464F60] text-pretty sm:text-[18px] ${
              centered ? 'mx-auto max-w-2xl' : ''
            }`}
          >
            {description}
          </p>
        )}
      </div>
      {aside && <div className={centered ? 'mt-1' : 'shrink-0'}>{aside}</div>}
    </div>
  );
}
