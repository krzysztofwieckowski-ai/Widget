import type { Company, Consultant } from "../../../types";
import type { MvpText } from "../../../i18n";
import { CheckCircleIcon, CloseIcon } from "../../../components/icons";

type WidgetReadinessProps = {
  m: MvpText;
  company: Company;
  consultants: Consultant[];
  onGoTo: (tab: "hours" | "partners") => void;
};

/** Active Partner = set a password from the invitation and is not deactivated (MWA-712 status "Active"). */
export const activePartnersCount = (
  company: Company,
  consultants: Consultant[],
) =>
  consultants.filter(
    (c) => c.companyId === company.id && c.passwordSet && !c.deactivated,
  ).length;

export const isWidgetReady = (company: Company, consultants: Consultant[]) =>
  company.active &&
  company.workingHours !== null &&
  activePartnersCount(company, consultants) > 0;

/**
 * Widget readiness (decision 29.12, option C): the Admin is not forced to fill everything in when adding the
 * establishment, but sees what is missing. Until both items are done, the widget shows
 * "This service is currently unavailable" (BE: new reason in MWA-720 / MWA-721).
 */
export default function WidgetReadiness({
  m,
  company,
  consultants,
  onGoTo,
}: WidgetReadinessProps) {
  const hoursSet = company.workingHours !== null;
  const activePartners = activePartnersCount(company, consultants);
  const ready = isWidgetReady(company, consultants);

  const items = [
    {
      key: "hours",
      ok: hoursSet,
      text: hoursSet ? m.readinessHoursSet : m.readinessHoursMissing,
      action: hoursSet ? null : { label: m.goSetHours, tab: "hours" as const },
    },
    {
      key: "partner",
      ok: activePartners > 0,
      text:
        activePartners > 0
          ? m.readinessPartnerOk(activePartners)
          : m.readinessPartnerMissing,
      hint: activePartners > 0 ? undefined : m.readinessPartnerHint,
      action:
        activePartners > 0
          ? null
          : { label: m.goToPartners, tab: "partners" as const },
    },
  ];

  return (
    <div className={`readiness readiness--${ready ? "ready" : "not-ready"}`}>
      <div className="readiness-head">
        <h3 className="details-group-title">{m.widgetReadiness}</h3>
        <span className={`pill ${ready ? "pill--green" : "pill--amber"}`}>
          <span className="pill-dot" aria-hidden="true" />
          {ready ? m.widgetReady : m.widgetNotReady}
        </span>
      </div>
      <ul className="readiness-list">
        {items.map((item) => {
          const action = item.action;
          return (
            <li
              key={item.key}
              className={`readiness-item${item.ok ? " is-ok" : " is-missing"}`}
            >
              <span className="readiness-icon" aria-hidden="true">
                {item.ok ? <CheckCircleIcon /> : <CloseIcon />}
              </span>
              <span className="readiness-text">
                <span className="visually-hidden">
                  {item.ok ? m.readinessDone : m.readinessMissing}:{" "}
                </span>
                {item.text}
                {item.hint && (
                  <span className="readiness-hint">{item.hint}</span>
                )}
              </span>
              {action && (
                <button
                  type="button"
                  className="button button--ghost button--small"
                  onClick={() => onGoTo(action.tab)}
                >
                  {action.label}
                </button>
              )}
            </li>
          );
        })}
        {!company.active && (
          <li className="readiness-item is-missing">
            <span className="readiness-icon" aria-hidden="true">
              <CloseIcon />
            </span>
            <span className="readiness-text">
              <span className="visually-hidden">{m.readinessMissing}: </span>
              {m.readinessDeactivated}
            </span>
          </li>
        )}
      </ul>
      <p className="readiness-info">
        {ready ? m.widgetReadyInfo : m.widgetNotReadyInfo}
      </p>
    </div>
  );
}
