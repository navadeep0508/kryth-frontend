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
  align = 'left',
  className = '',
  aside,
}: SectionHeadingProps) {
  const centered = align === 'center';
  return (
    <div
      className={`flex flex-col ${
        centered ? 'items-center text-center' : 'lg:flex-row lg:items-end lg:justify-between'
      } gap-6 ${className}`}
    >
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#596170]">{label}</p>
        <h2 className="mt-2 font-display text-3xl font-medium leading-[1.14] tracking-[-0.025em] text-[#111827] text-balance sm:text-4xl">
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-base leading-[1.6] text-[#454D5F] text-pretty">{description}</p>
        )}
      </div>
      {aside && <div className={centered ? 'mt-2' : 'shrink-0'}>{aside}</div>}
    </div>
  );
}
