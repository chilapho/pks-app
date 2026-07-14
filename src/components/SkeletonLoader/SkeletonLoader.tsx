import './SkeletonLoader.css';

type SkeletonBlockVariant = 'header' | 'card' | 'grid';

interface SkeletonBlock {
  variant: SkeletonBlockVariant;
}

interface SkeletonLoaderProps {
  blocks?: SkeletonBlock[];
  className?: string;
}

const variantClass: Record<SkeletonBlockVariant, string> = {
  header: 'skeleton-block-header',
  card: 'skeleton-block-card',
  grid: 'skeleton-block-grid',
};

const DEFAULT_BLOCKS: SkeletonBlock[] = [
  { variant: 'header' },
  { variant: 'card' },
  { variant: 'card' },
  { variant: 'grid' },
];

export function SkeletonLoader({ blocks = DEFAULT_BLOCKS, className = '' }: SkeletonLoaderProps) {
  return (
    <div className={`skeleton-loader-wrapper ${className}`.trim()}>
      {blocks.map((block, i) => (
        <div
          key={i}
          className={`skeleton-block ${variantClass[block.variant]}`}
        />
      ))}
    </div>
  );
}
