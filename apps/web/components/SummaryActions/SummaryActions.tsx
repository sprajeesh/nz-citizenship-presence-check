import { Copy, Printer, Trash2 } from 'lucide-react';
import { Button } from '@/components/Button/Button';

export type SummaryActionsProps = {
  onPrint: () => void;
  onCopy: () => void;
  onReset: () => void;
  copied?: boolean;
};

/** Actions on the generated summary. Clearing data is kept apart from the everyday actions. */
export function SummaryActions({ onPrint, onCopy, onReset, copied }: SummaryActionsProps) {
  return (
    <div
      role="group"
      aria-label="Summary actions"
      className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between print:hidden"
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button variant="primary" icon={<Printer size={16} />} onClick={onPrint}>
          Print summary
        </Button>
        <Button variant="secondary" icon={<Copy size={16} />} onClick={onCopy}>
          {copied ? 'Copied' : 'Copy summary'}
        </Button>
      </div>
      <Button variant="danger" icon={<Trash2 size={16} />} onClick={onReset}>
        Reset and clear data
      </Button>
    </div>
  );
}
