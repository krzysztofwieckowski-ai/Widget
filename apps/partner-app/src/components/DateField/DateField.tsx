import { useEffect, useRef, useState } from 'react';
import type { MvpText } from '../../i18n';
import { CalendarIcon } from '../icons';

type DateFieldProps = {
  m: MvpText;
  id: string;
  /** ISO date (YYYY-MM-DD) or an empty string. */
  value: string;
  onChange: (isoDate: string) => void;
  invalid?: boolean;
  describedBy?: string;
};

const toDisplay = (iso: string) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : '');

function toIso(text: string) {
  const match = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const [, d, mo, y] = match;
  const date = new Date(Number(y), Number(mo) - 1, Number(d));
  if (date.getFullYear() !== Number(y) || date.getMonth() !== Number(mo) - 1 || date.getDate() !== Number(d)) return null;
  return `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

/**
 * Date field shown as DD.MM.YYYY in every language and browser (decision 29.12), with a calendar button.
 * The text can be typed; the calendar button opens the browser's own date picker, so the calendar stays
 * keyboard- and screen-reader-friendly. The value passed in and out is always an ISO date.
 */
export default function DateField({ m, id, value, onChange, invalid, describedBy }: DateFieldProps) {
  const [text, setText] = useState(toDisplay(value));
  const [formatError, setFormatError] = useState(false);
  const pickerRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setText(toDisplay(value));
    setFormatError(false);
  }, [value]);

  function openPicker() {
    const picker = pickerRef.current;
    if (!picker) return;
    try {
      picker.showPicker();
    } catch {
      picker.focus();
    }
  }

  const errorId = `${id}-format-error`;
  const described = [describedBy, formatError ? errorId : undefined, `${id}-hint`].filter(Boolean).join(' ');

  return (
    <>
      <div className={`date-field${invalid || formatError ? ' date-field--error' : ''}`}>
        <input
          id={id}
          className="text-input date-field-input"
          type="text"
          inputMode="numeric"
          dir="ltr"
          placeholder="DD.MM.YYYY"
          value={text}
          aria-invalid={invalid || formatError}
          aria-describedby={described}
          onChange={(event) => {
            setText(event.target.value);
            const iso = toIso(event.target.value);
            if (iso) {
              setFormatError(false);
              onChange(iso);
            }
          }}
          onBlur={() => setFormatError(text.trim() !== '' && toIso(text) === null)}
        />
        <span id={`${id}-hint`} className="visually-hidden">
          {m.dateFormatHint}
        </span>
        <button type="button" className="date-field-button" aria-label={m.chooseDate} onClick={openPicker}>
          <CalendarIcon />
        </button>
        <input
          ref={pickerRef}
          className="date-field-picker"
          type="date"
          tabIndex={-1}
          aria-hidden="true"
          value={value}
          onChange={(event) => {
            if (event.target.value) onChange(event.target.value);
          }}
        />
      </div>
      {formatError && (
        <p id={errorId} className="form-error-text">
          {m.errDateFormat}
        </p>
      )}
    </>
  );
}
