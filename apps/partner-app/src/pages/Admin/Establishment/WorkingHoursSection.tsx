import { useState, type FormEvent } from 'react';
import type { Company, Language, WorkingHours } from '../../../types';
import type { MvpText } from '../../../i18n';
import { weekdayNames } from '../../../utils/format';
import { formatWorkingHours } from '../../../utils/panel';

type WorkingHoursSectionProps = {
  m: MvpText;
  language: Language;
  company: Company;
  onSave: (hours: WorkingHours) => void;
};

/** Working hours: Full time, or selected days with one time range, KSA time (MWA-679, BE MWA-721). */
export default function WorkingHoursSection({ m, language, company, onSave }: WorkingHoursSectionProps) {
  const current = company.workingHours;
  const [mode, setMode] = useState<WorkingHours['mode'] | null>(current ? current.mode : null);
  const [days, setDays] = useState<number[]>(current?.mode === 'SCHEDULED' ? current.days : [0, 1, 2, 3, 4]);
  const [from, setFrom] = useState(current?.mode === 'SCHEDULED' ? current.from : '08:00');
  const [to, setTo] = useState(current?.mode === 'SCHEDULED' ? current.to : '16:00');
  const [errors, setErrors] = useState<{ mode?: boolean; days?: boolean; time?: boolean }>({});
  const names = weekdayNames(language);

  function toggleDay(day: number) {
    setDays((selected) => (selected.includes(day) ? selected.filter((d) => d !== day) : [...selected, day].sort()));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!mode) {
      setErrors({ mode: true });
      return;
    }
    if (mode === 'FULL_TIME') {
      setErrors({});
      onSave({ mode: 'FULL_TIME' });
      return;
    }
    const found: { mode?: boolean; days?: boolean; time?: boolean } = {};
    if (days.length === 0) found.days = true;
    if (!from || !to || from >= to) found.time = true;
    setErrors(found);
    if (found.days || found.time) return;
    onSave({ mode: 'SCHEDULED', days, from, to });
  }

  return (
    <section className="panel">
      <h2 className="panel-title">{m.workingHours}</h2>
      {current ? (
        <p className="muted">{m.currentSetting(formatWorkingHours(current, language, m.fullTime))}</p>
      ) : (
        <p className="inline-info" role="status">
          {m.workingHoursNotSetInfo}
        </p>
      )}

      <form className="hours-form" onSubmit={handleSubmit} noValidate>
        <fieldset
          className={`radio-group${errors.mode ? ' form-field--error' : ''}`}
          aria-describedby={errors.mode ? 'mode-error' : undefined}
        >
          <legend className="form-label">{m.workingHoursMode}</legend>
          <label className="radio">
            <input type="radio" name="hours-mode" checked={mode === 'FULL_TIME'} onChange={() => {
              setMode('FULL_TIME');
              setErrors({});
            }} />
            {m.modeFullTime}
          </label>
          <label className="radio">
            <input type="radio" name="hours-mode" checked={mode === 'SCHEDULED'} onChange={() => setMode('SCHEDULED')} />
            {m.modeScheduled}
          </label>
          {errors.mode && (
            <p id="mode-error" className="form-error-text">
              {m.errWorkingHoursMode}
            </p>
          )}
        </fieldset>

        {mode === 'SCHEDULED' && (
          <>
            <fieldset className={`day-picker${errors.days ? ' form-field--error' : ''}`} aria-describedby={errors.days ? 'days-error' : undefined}>
              <legend className="form-label">{m.days}</legend>
              <div className="day-chips">
                {names.map((name, day) => (
                  <label key={day} className={`day-chip${days.includes(day) ? ' day-chip--on' : ''}`}>
                    <input type="checkbox" checked={days.includes(day)} onChange={() => toggleDay(day)} />
                    {name}
                  </label>
                ))}
              </div>
              {errors.days && (
                <p id="days-error" className="form-error-text">
                  {m.errDays}
                </p>
              )}
            </fieldset>

            <div className={`time-range${errors.time ? ' form-field--error' : ''}`}>
              <div className="form-field">
                <label className="form-label" htmlFor="hours-from">
                  {m.from}
                </label>
                <input
                  id="hours-from"
                  className="text-input"
                  type="time"
                  dir="ltr"
                  value={from}
                  aria-invalid={Boolean(errors.time)}
                  aria-describedby={errors.time ? 'time-error' : undefined}
                  onChange={(event) => setFrom(event.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="hours-to">
                  {m.to}
                </label>
                <input
                  id="hours-to"
                  className="text-input"
                  type="time"
                  dir="ltr"
                  value={to}
                  aria-invalid={Boolean(errors.time)}
                  aria-describedby={errors.time ? 'time-error' : undefined}
                  onChange={(event) => setTo(event.target.value)}
                />
              </div>
            </div>
            {errors.time && (
              <p id="time-error" className="form-error-text">
                {m.errTimeRange}
              </p>
            )}
          </>
        )}

        <p className="form-hint">{m.ksaTime}</p>

        <div className="form-actions">
          <button type="submit" className="button button--primary" disabled={!mode}>
            {m.save}
          </button>
        </div>
      </form>
    </section>
  );
}
