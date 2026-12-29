import type { Company, Consultant } from '../../../types';
import type { MvpText } from '../../../i18n';
import { buildEmbedScript } from '../../../utils/embedScript';
import CopyButton from '../../../components/CopyButton/CopyButton';
import WidgetReadiness from './WidgetReadiness';

type WidgetSectionProps = {
  m: MvpText;
  company: Company;
  consultants: Consultant[];
  onGoTo: (tab: 'hours' | 'partners') => void;
  onAnnounce: (message: string) => void;
};

/** Widget installation: widget key, embed script, copy buttons (new FE ticket #2, BE MWA-720). */
export default function WidgetSection({ m, company, consultants, onGoTo, onAnnounce }: WidgetSectionProps) {
  const script = buildEmbedScript(company);

  return (
    <section className="panel">
      <h2 className="panel-title">{m.widgetInstallation}</h2>
      <p className="muted">{m.widgetSendOutside}</p>

      <WidgetReadiness m={m} company={company} consultants={consultants} onGoTo={onGoTo} />

      <div className="code-block-group">
        <div className="code-block-head">
          <h3 className="details-group-title">{m.widgetKey}</h3>
          <CopyButton
            text={company.key}
            label={m.copy}
            accessibleLabel={`${m.copy} – ${m.widgetKey}`}
            copiedLabel={m.copied}
            copiedMessage={m.copiedKey}
            failedMessage={m.copyFailed}
            onAnnounce={onAnnounce}
          />
        </div>
        <code className="code-block code-block--inline" dir="ltr">
          {company.key}
        </code>
      </div>

      <div className="code-block-group">
        <div className="code-block-head">
          <h3 className="details-group-title">{m.embedScript}</h3>
          <CopyButton
            text={script}
            label={m.copy}
            accessibleLabel={`${m.copy} – ${m.embedScript}`}
            copiedLabel={m.copied}
            copiedMessage={m.copiedScript}
            failedMessage={m.copyFailed}
            onAnnounce={onAnnounce}
          />
        </div>
        <pre className="code-block" dir="ltr">
          {script}
        </pre>
      </div>

      <p className="form-hint">{m.widgetInstructionsTbc}</p>
    </section>
  );
}
