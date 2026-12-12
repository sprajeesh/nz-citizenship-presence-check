import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { DateFieldContainer } from './DateFieldContainer';

describe('DateFieldContainer', () => {
  it('shows an ISO value as DD/MM/YYYY under its label', () => {
    render(<DateFieldContainer label="Left" value="2022-03-12" onChange={() => {}} />);
    expect(screen.getByLabelText('Left')).toHaveValue('12/03/2022');
  });

  it('reports ISO as the user types a New Zealand date', () => {
    const onChange = vi.fn();
    render(<DateFieldContainer label="Left" value="" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Left'), { target: { value: '02/01/2023' } });
    expect(onChange).toHaveBeenCalledWith('2023-01-02');
  });

  it('still accepts ISO and written dates', () => {
    const onChange = vi.fn();
    render(<DateFieldContainer label="Left" value="" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Left'), { target: { value: '2023-01-02' } });
    expect(onChange).toHaveBeenLastCalledWith('2023-01-02');
    fireEvent.change(screen.getByLabelText('Left'), { target: { value: '5 Feb 2023' } });
    expect(onChange).toHaveBeenLastCalledWith('2023-02-05');
  });

  it('reports the picker choice and shows it as typed text', () => {
    function Harness() {
      const [v, setV] = useState('');
      return <DateFieldContainer label="Left" value={v} onChange={setV} />;
    }
    const { container } = render(<Harness />);
    fireEvent.change(container.querySelector('input[type="date"]')!, {
      target: { value: '2024-06-30' },
    });
    expect(screen.getByLabelText('Left')).toHaveValue('30/06/2024');
  });

  it('explains unreadable text after leaving the field and keeps what was typed', () => {
    const onChange = vi.fn();
    render(<DateFieldContainer label="Left" value="" onChange={onChange} />);
    const input = screen.getByLabelText('Left');
    fireEvent.change(input, { target: { value: '31/02/2023' } });
    expect(screen.queryByText(/Enter a real date/)).toBeNull(); // not while typing
    fireEvent.blur(input);
    expect(input).toHaveAccessibleDescription(/Enter a real date as DD\/MM\/YYYY/);
    expect(input).toBeInvalid();
    expect(input).toHaveValue('31/02/2023');
  });

  it('has a calendar button', () => {
    render(<DateFieldContainer label="Left" value="" onChange={() => {}} />);
    expect(screen.getByRole('button', { name: /left from a calendar/ })).toBeInTheDocument();
  });

  it('keeps the label available to screen readers when visually hidden', () => {
    render(<DateFieldContainer label="Left" value="" onChange={() => {}} hideLabel />);
    expect(screen.getByLabelText('Left')).toBeInTheDocument();
  });

  it('describes errors', () => {
    render(<DateFieldContainer label="Left" value="" onChange={() => {}} error="Required" />);
    expect(screen.getByLabelText('Left')).toHaveAccessibleDescription(/Required/);
  });

  it('can be marked invalid without a message', () => {
    render(<DateFieldContainer label="Left" value="" onChange={() => {}} invalid />);
    expect(screen.getByLabelText('Left')).toBeInvalid();
  });

  it('opens the native picker from the calendar button', () => {
    const showPicker = vi.fn();
    const { container } = render(<DateFieldContainer label="Left" value="" onChange={() => {}} />);
    container.querySelector<HTMLInputElement>('input[type="date"]')!.showPicker = showPicker;
    fireEvent.click(screen.getByRole('button', { name: /left from a calendar/ }));
    expect(showPicker).toHaveBeenCalledOnce();
  });

  it('falls back to the visible text field when there is no picker', () => {
    const { container } = render(<DateFieldContainer label="Left" value="" onChange={() => {}} />);
    container.querySelector<HTMLInputElement>('input[type="date"]')!.showPicker = () => {
      throw new Error('not allowed');
    };
    fireEvent.click(screen.getByRole('button', { name: /left from a calendar/ }));
    expect(screen.getByLabelText('Left')).toHaveFocus();
  });

  it('can put back the last valid date when abandoned with unreadable text', () => {
    function Harness() {
      const [v, setV] = useState('2019-04-05');
      return <DateFieldContainer label="Start" value={v} onChange={setV} revertOnInvalid />;
    }
    render(<Harness />);
    const input = screen.getByLabelText('Start');
    fireEvent.change(input, { target: { value: '05/04/20' } });
    fireEvent.blur(input);
    expect(input).toHaveValue('05/04/2019');
  });

  it('follows an outside change while the field is mounted', () => {
    const { rerender } = render(
      <DateFieldContainer label="Left" value="2022-03-12" onChange={() => {}} />,
    );
    rerender(<DateFieldContainer label="Left" value="2023-01-02" onChange={() => {}} />);
    expect(screen.getByLabelText('Left')).toHaveValue('02/01/2023');
  });
});
