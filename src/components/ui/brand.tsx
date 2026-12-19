import { cn } from '@/lib/utils';

interface BrandWordmarkProps {
  tone?: 'dark' | 'light';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function BrandWordmark({ tone = 'dark', className, size = 'md' }: BrandWordmarkProps) {
  const isLight = tone === 'light';
  const iconSize = size === 'sm' ? 'h-6 w-6' : size === 'lg' ? 'h-8 w-8' : 'h-7 w-7';
  const textSize =
    size === 'sm' ? 'text-[20px]' : size === 'lg' ? 'text-[28px]' : 'text-[23px]';

  return (
    <span className={cn('inline-flex items-center gap-2 select-none', className)}>
      <svg
        viewBox="0 0 32 28"
        fill="none"
        aria-hidden="true"
        className={cn(iconSize, 'shrink-0')}
      >
        <path
          d="M7.5 19.5C7.5 14.806 11.306 11 16 11C20.694 11 24.5 14.806 24.5 19.5"
          fill={isLight ? '#9BD8BA' : '#008964'}
          fillOpacity={isLight ? 0.24 : 0.16}
        />
        <path
          d="M10 19.5C10 16.186 12.686 13.5 16 13.5C19.314 13.5 22 16.186 22 19.5"
          stroke={isLight ? '#9BD8BA' : '#073F32'}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M16 5.5V8.5M8.8 8.6L10.8 10.6M23.2 8.6L21.2 10.6M5.2 15.5L7.9 16.2M26.8 15.5L24.1 16.2"
          stroke={isLight ? '#E9DFC2' : '#008964'}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M3.5 22.2C8.2 22.2 10.4 19 16 19C21.6 19 23.8 22.2 28.5 22.2"
          stroke={isLight ? '#F8F7F2' : '#073F32'}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={cn(
          'font-display leading-none tracking-[-0.02em]',
          textSize,
          isLight ? 'text-canvas' : 'text-ink'
        )}
      >
        GoldenHour
      </span>
    </span>
  );
}
