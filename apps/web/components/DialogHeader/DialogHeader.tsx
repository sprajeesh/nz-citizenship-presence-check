import type { ReactNode } from 'react';

export type DialogHeaderProps = {
  /** Id the dialog's `labelledBy` points at. */
  titleId: string;
  title: string;
  description?: string;
  /** Id for the description, when the dialog's `describedBy` points at it. */
  descriptionId?: string;
  /** Optional `IconTile` before the title. */
  icon?: ReactNode;
};

/** Title and intro text at the top of every modal. */
export function DialogHeader({
  titleId,
  title,
  description,
  descriptionId,
  icon,
}: DialogHeaderProps) {
  return (
    <div className="flex items-start gap-3">
      {icon}
      <div className="min-w-0">
        <h2 id={titleId} className="text-title">
          {title}
        </h2>
        {description ? (
          <p id={descriptionId} className="text-sm text-muted">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
