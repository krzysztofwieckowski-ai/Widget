import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { Language } from '../../types';
import type { MvpText } from '../../i18n';
import { formatDate, formatMonth, LOCALES, weekdayNames } from '../../utils/format';
import { CalendarIcon, ChevronBackIcon, ChevronForwardIcon } from '../icons';

type DateRangeFieldProps = {
  m: MvpText;
  language: Language;
  id: string;
  /** ISO dates (YYYY-MM-DD). */
  start: string;
  end: string;
  /** Latest date that can be picked (ISO), e.g. today for reports. */
  max?: string;
  onChange: (start: string, end: string) => void;
};

const pad = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (value: string) => new Date(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10)));
const addDays = (value: string, days: number) => {
  const d = parse(value);
  d.setDate(d.getDate() + days);
  return iso(d);
};
const addMonths = (value: string, months: number) => {
  const d = parse(value);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return iso(d);
};
const monthStart = (value: string) => `${value.slice(0, 7)}-01`;

/** Days of one month as a grid, Sunday first (KSA week); null = empty cell. */
function monthGrid(firstOfMonth: string) {
  const first = parse(firstOfMonth);
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells: (string | null)[] = Array.from({ length: first.getDay() }, () => null);
  for (let day = 1; day <= daysInMonth; day++) cells.push(iso(new Date(first.getFullYear(), first.getMonth(), day)));
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}

/**
 * One field for a date range (Slack with Bartosz, 29.12: the panel uses shadcn/ui, whose Calendar
 * supports range selection). The field shows "DD.MM.YYYY – DD.MM.YYYY"; clicking it opens two months.
 * First click = start date, second click = end date, then the calendar closes. Keyboard: arrows move
 * by day/week, Page Up/Down by month, Enter/Space picks, Escape closes without changes.
 */
export default function DateRangeField({ m, language, id, start, end, max, onChange }: DateRangeFieldProps) {
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(start);
  const [to, setTo] = useState<string | null>(end);
  const [hover, setHover] = useState<string | null>(null);
  const [focused, setFocused] = useState(end || start);
  const [view, setView] = useState(monthStart(addMonths(end || start, -1)));
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const hintId = useId();
  const rtl = language === 'ar';

  function openCalendar() {
    setFrom(start);
    setTo(end);
    setHover(null);
    setFocused(end || start);
    setView(monthStart(addMonths(end || start, -1)));
    setOpen(true);
  }

  function close(restoreFocus = true) {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }

  // Close on a click outside.
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) close(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  // Keep the focused day visible and focused.
  useEffect(() => {
    if (!open) return;
    const second = addMonths(view, 1);
    if (focused < view) setView(monthStart(focused));
    else if (focused >= addMonths(second, 1)) setView(monthStart(addMonths(focused, -1)));
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-iso="${focused}"]`)?.focus();
  }, [open, focused, view]);

  const disabled = (day: string) => Boolean(max && day > max);

  function pick(day: string) {
    if (disabled(day)) return;
    if (to !== null || day < from) {
      // First click (or a day before the start): new start date, waiting for the end date.
      setFrom(day);
      setTo(null);
      return;
    }
    setTo(day);
    onChange(from, day);
    close();
  }

  function onGridKey(event: KeyboardEvent) {
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(focused, rtl ? 1 : -1),
      ArrowRight: () => addDays(focused, rtl ? -1 : 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      PageUp: () => addMonths(focused, -1),
      PageDown: () => addMonths(focused, 1),
    };
    if (moves[event.key]) {
      event.preventDefault();
      const next = moves[event.key]();
      setFocused(max && next > max ? max : next);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  }

  const rangeEnd = to ?? (hover && hover >= from ? hover : null);
  const longDate = (day: string) =>
    new Intl.DateTimeFormat(LOCALES[language], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(parse(day));
  // Arabic short weekday names are full words (e.g. الثلاثاء) and do not fit a day column: use one letter there,
  // with the full name for screen readers.
  const days = weekdayNames(language).map((name, day) => ({
    full: new Intl.DateTimeFormat(LOCALES[language], { weekday: 'long' }).format(new Date(2023, 0, 1 + day)),
    shown: language === 'ar' ? new Intl.DateTimeFormat(LOCALES[language], { weekday: 'narrow' }).format(new Date(2023, 0, 1 + day)) : name,
  }));

  return (
    <div className="date-range" ref={rootRef}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className="text-input date-range-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => (open ? close() : openCalendar())}
      >
        <span dir="ltr">{start && end ? `${formatDate(start)} – ${formatDate(end)}` : m.dateFormatHint}</span>
        <CalendarIcon />
      </button>

      {open && (
        <div className="date-range-popover" role="dialog" aria-modal="false" aria-label={m.chooseDateRange} onKeyDown={(e) => e.key === 'Escape' && close()}>
          <div className="date-range-nav">
            <button type="button" className="date-range-nav-button" aria-label={m.previousMonth} onClick={() => setView(addMonths(view, -1))}>
              <ChevronBackIcon />
            </button>
            <button type="button" className="date-range-nav-button" aria-label={m.nextMonth} onClick={() => setView(addMonths(view, 1))}>
              <ChevronForwardIcon />
            </button>
          </div>
          <div className="date-range-months" ref={gridRef} onKeyDown={onGridKey} onMouseLeave={() => setHover(null)}>
            {[view, addMonths(view, 1)].map((month) => (
              <div className="date-range-month" key={month}>
                <p className="date-range-caption" aria-live="polite">
                  {formatMonth(month.slice(0, 7), language)}
                </p>
                <table role="grid" className="date-range-grid" aria-label={formatMonth(month.slice(0, 7), language)}>
                  <thead>
                    <tr>
                      {days.map((name) => (
                        <th key={name.full} scope="col" abbr={name.full} title={name.full}>
                          {name.shown}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {monthGrid(month).map((week, index) => (
                      <tr key={index}>
                        {week.map((day, cell) => {
                          if (!day) return <td key={cell} />;
                          const isStart = day === from;
                          const isEnd = day === rangeEnd;
                          const inRange = Boolean(rangeEnd && day > from && day < rangeEnd);
                          const classes = [
                            'date-range-day',
                            inRange && 'is-in-range',
                            (isStart || isEnd) && 'is-edge',
                            isStart && rangeEnd && rangeEnd !== from && 'is-start',
                            isEnd && rangeEnd !== from && 'is-end',
                            max && day === max && 'is-today',
                          ]
                            .filter(Boolean)
                            .join(' ');
                          return (
                            <td key={cell} aria-selected={isStart || isEnd || inRange}>
                              <button
                                type="button"
                                className={classes}
                                data-iso={day}
                                tabIndex={day === focused ? 0 : -1}
                                disabled={disabled(day)}
                                aria-label={longDate(day)}
                                aria-describedby={hintId}
                                onClick={() => pick(day)}
                                onMouseEnter={() => setHover(day)}
                                onFocus={() => setFocused(day)}
                              >
                                {Number(day.slice(8, 10))}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
          <p id={hintId} className="date-range-hint" aria-live="polite">
            {to === null ? m.selectEndDate : m.selectStartDate}
          </p>
        </div>
      )}
    </div>
  );
}
