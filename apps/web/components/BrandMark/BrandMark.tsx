import { BRAND_NAME } from '@/lib/brand';
import { formatVersion } from '@/lib/version';

/** The logo mark. Decorative: the product name always appears as text beside it. */
export function BrandMark({ size = 44 }: { size?: number }) {
  return <img src="/logo-mark.svg" alt="" width={size} height={size} className="shrink-0" />;
}

export type BrandNameProps = {
  /** Hide the version from assistive tech (the header repeats it in the footer). */
  hideVersion?: boolean;
};

/** Product name followed by the app version. */
export function BrandName({ hideVersion }: BrandNameProps) {
  return (
    <>
      {BRAND_NAME}
      <sub
        aria-hidden={hideVersion ? 'true' : undefined}
        className="ml-1 text-xs font-normal text-muted"
      >
        {formatVersion()}
      </sub>
    </>
  );
}
