'use client';

import { useRef, useState } from 'react';
import { DateField } from '@/components/DateField/DateField';
import { fromInputText, toInputText } from '@/lib/dateInput';

export type DateFieldContainerProps = {
  label: string;
  /** ISO `YYYY-MM-DD`, or empty. */
  value: string;
  /** Called with ISO, or empty when the text is blank or not (yet) a valid date. */
  onChange: (iso: string) => void;
  error?: string;
  invalid?: boolean;
  hideLabel?: boolean;
  hint?: string;
  describedByExtra?: string;
  /** On blur, put back the last valid date if the text cannot be read. */
  revertOnInvalid?: boolean;
  required?: boolean;
  /** Reports whether the box holds any text, even text that is not (yet) a valid date. */
  onHasTextChange?: (hasText: boolean) => void;
};

const FORMAT_ERROR = 'Enter a real date as DD/MM/YYYY, for example 12/03/2022.';

/** Owns the typed text, parsing, picker and revert behaviour for a date; always reports ISO. */
export function DateFieldContainer({
  value,
  onChange,
  error,
  invalid,
  revertOnInvalid,
  onHasTextChange,
  ...rest
}: DateFieldContainerProps) {
  const pickerRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLInputElement>(null);
  const lastValid = useRef(value);
  if (value) lastValid.current = value;
  const [text, setText] = useState(() => toInputText(value));
  const [seen, setSeen] = useState(value);
  const [touched, setTouched] = useState(false);

  // Follow outside changes (example data, picker, editing another trip) but never overwrite
  // half-typed text that currently maps to the same value.
  if (value !== seen) {
    setSeen(value);
    if ((fromInputText(text) ?? '') !== value) setText(toInputText(value));
  }

  const unreadable = text.trim() !== '' && fromInputText(text) === null;
  const formatError =
    unreadable && (touched || Boolean(error || invalid)) ? FORMAT_ERROR : undefined;
  const shownError = formatError ?? error;

  function openPicker() {
    const el = pickerRef.current;
    if (!el) return;
    // The picker input is invisible, so fall back to the visible text field, never to it.
    try {
      if (typeof el.showPicker === 'function') el.showPicker();
      else textRef.current?.focus();
    } catch {
      textRef.current?.focus();
    }
  }

  return (
    <DateField
      {...rest}
      text={text}
      onTextChange={(next) => {
        setText(next);
        onHasTextChange?.(next.trim() !== '');
        const iso = fromInputText(next) ?? '';
        if (iso !== value) onChange(iso);
      }}
      onBlur={() => {
        setTouched(true);
        if (revertOnInvalid && unreadable && lastValid.current) {
          setText(toInputText(lastValid.current));
          if (lastValid.current !== value) onChange(lastValid.current);
        }
      }}
      pickerValue={value}
      onPickerChange={onChange}
      onOpenPicker={openPicker}
      textRef={textRef}
      pickerRef={pickerRef}
      error={shownError}
      invalid={invalid}
    />
  );
}
