import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DateField, type DateFieldProps } from './DateField';

const setup = (props: Partial<DateFieldProps> = {}) => {
  const h = {
    onTextChange: vi.fn(),
    onBlur: vi.fn(),
    onPickerChange: vi.fn(),
    onOpenPicker: vi.fn(),
  };
  render(
    <DateField
      label="Left"
      text="12/03/2022"
      pickerValue="2022-03-12"
      textRef={null}
      pickerRef={null}
      {...h}
      {...props}
    />,
  );
  return h;
};

describe('DateField', () => {
  it('shows the text under its label without a redundant format hint', () => {
    setup();
    const input = screen.getByLabelText('Left');
    expect(input).toHaveValue('12/03/2022');
    expect(input).toHaveAttribute('placeholder', 'DD/MM/YYYY');
    expect(input).not.toHaveAccessibleDescription();
  });

  it('hands typing, blur and the calendar button to its handlers', () => {
    const { onTextChange, onBlur, onOpenPicker } = setup();
    fireEvent.change(screen.getByLabelText('Left'), { target: { value: '1' } });
    expect(onTextChange).toHaveBeenCalledWith('1');
    fireEvent.blur(screen.getByLabelText('Left'));
    expect(onBlur).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: /left from a calendar/ }));
    expect(onOpenPicker).toHaveBeenCalledOnce();
  });

  it('reports the native picker choice', () => {
    const { onPickerChange } = setup();
    fireEvent.change(document.querySelector('input[type="date"]')!, {
      target: { value: '2024-06-30' },
    });
    expect(onPickerChange).toHaveBeenCalledWith('2024-06-30');
  });

  it('keeps the label available to screen readers when visually hidden', () => {
    setup({ hideLabel: true });
    expect(screen.getByLabelText('Left')).toBeInTheDocument();
  });

  it('describes errors and marks the field invalid', () => {
    setup({ error: 'Required' });
    expect(screen.getByLabelText('Left')).toHaveAccessibleDescription(/Required/);
    expect(screen.getByLabelText('Left')).toBeInvalid();
  });

  it('can be invalid without its own message, pointing at a form-level one', () => {
    render(
      <>
        <p id="why">Overlaps another trip</p>
        <DateField
          label="Left"
          text=""
          pickerValue=""
          textRef={null}
          pickerRef={null}
          onTextChange={() => {}}
          onBlur={() => {}}
          onPickerChange={() => {}}
          onOpenPicker={() => {}}
          invalid
          describedByExtra="why"
        />
      </>,
    );
    expect(screen.getByLabelText('Left')).toBeInvalid();
    expect(screen.getByLabelText('Left')).toHaveAccessibleDescription(/Overlaps another trip/);
  });

  it('exposes required', () => {
    setup({ required: true });
    expect(screen.getByLabelText('Left')).toHaveAttribute('aria-required', 'true');
  });
});
