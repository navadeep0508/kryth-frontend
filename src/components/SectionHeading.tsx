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
      } gap-8 ${className}`}
    >
      <div className="max-w-2xl">
        <p className="font-mono text-xs text-[#5C6678]">{label}</p>
        <h2 className="mt-3 font-display text-3xl font-medium leading-[1.08] tracking-[-0.03em] text-[#0F131A] text-balance sm:text-[42px]">
          {title}
        </h2>
        {description && (
          <p className="mt-4 text-base leading-[1.65] text-[#475061] text-pretty sm:text-[17px]">
            {description}
          </p>
        )}
      </div>
      {aside && <div className={centered ? 'mt-2' : 'shrink-0'}>{aside}</div>}
    </div>
  );
}
