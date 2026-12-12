import { Printer, Trash2 } from 'lucide-react';
import { Button } from '@/components/Button/Button';

export type ResultsHeaderProps = { onPrint: () => void; onReset: () => void };

/** Heading for the results area plus the actions that apply to the generated summary. */
export function ResultsHeader({ onPrint, onReset }: ResultsHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-xl font-semibold leading-7">Results</h2>
        <p className="text-sm text-muted">Based on the dates you have entered.</p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button variant="primary" icon={<Printer size={16} />} onClick={onPrint}>
          Print summary
        </Button>
        <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-border sm:block" />
        <Button variant="danger" icon={<Trash2 size={16} />} onClick={onReset}>
          Reset and clear data
        </Button>
      </div>
    </div>
  );
}
