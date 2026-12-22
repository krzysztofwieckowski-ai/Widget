import { useState, type FormEvent } from 'react';
import type { Company, Consultant, Language, PartnerAccountStatus } from '../../../types';
import type { MvpText } from '../../../i18n';
import { displayName } from '../../../utils/format';
import { PATTERNS, partnerAccountStatus } from '../../../utils/panel';
import Modal from '../../../components/Modal/Modal';
import FormField from '../../../components/FormField/FormField';
import Pill, { type PillTone } from '../../../components/Pill/Pill';
import { PlusIcon } from '../../../components/icons';

export type PartnerInput = { firstName: string; lastName: string; email: string; phone: string };

type PartnersSectionProps = {
  m: MvpText;
  language: Language;
  company: Company;
  consultants: Consultant[];
  onAdd: (input: PartnerInput) => void;
  onUpdate: (id: string, input: PartnerInput) => void;
  onResend: (id: string) => void;
  onSetDeactivated: (id: string, deactivated: boolean) => void;
};

const STATUS_TONES: Record<PartnerAccountStatus, PillTone> = {
  INVITED: 'blue',
  LINK_EXPIRED: 'amber',
  ACTIVE: 'green',
  DEACTIVATED: 'grey',
};

type Confirm = { kind: 'resend' | 'deactivate' | 'reactivate'; partner: Consultant } | null;

/**
 * Partners of the establishment (new FE ticket #1; BE MWA-712, MWA-646, MWA-715; FE MWA-673, MWA-649).
 * Actions depend on the status: Edit – every Partner, also Deactivated (editing does not reactivate);
 * Resend invitation – Invited and Link expired; Deactivate – Invited, Link expired and Active; Reactivate – Deactivated.
 */
export default function PartnersSection({
  m,
  language,
  company,
  consultants,
  onAdd,
  onUpdate,
  onResend,
  onSetDeactivated,
}: PartnersSectionProps) {
  const partners = consultants.filter((c) => c.companyId === company.id);
  const [form, setForm] = useState<{ partner: Consultant | null } | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);

  function runConfirm() {
    if (!confirm) return;
    if (confirm.kind === 'resend') onResend(confirm.partner.id);
    if (confirm.kind === 'deactivate') onSetDeactivated(confirm.partner.id, true);
    if (confirm.kind === 'reactivate') onSetDeactivated(confirm.partner.id, false);
    setConfirm(null);
  }

  const confirmTexts = confirm && {
    resend: { title: m.resendTitle(displayName(confirm.partner, language)), text: m.resendText, button: m.resend },
    deactivate: {
      title: m.deactivatePartnerTitle(displayName(confirm.partner, language)),
      text: m.deactivatePartnerText,
      button: m.deactivate,
    },
    reactivate: {
      title: m.reactivatePartnerTitle(displayName(confirm.partner, language)),
      text: m.reactivatePartnerText,
      button: m.reactivate,
    },
  }[confirm.kind];

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2 className="panel-title">{m.partners}</h2>
          <p className="muted small">{m.partnerSelfEditPostMvp}</p>
        </div>
        <button type="button" className="button button--primary button--small" onClick={() => setForm({ partner: null })}>
          <PlusIcon />
          {m.addPartner}
        </button>
      </div>

      {partners.length === 0 ? (
        <div className="empty-panel">
          <p>{m.noPartners}</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">{m.firstName}</th>
                <th scope="col">{m.lastName}</th>
                <th scope="col">{m.email}</th>
                <th scope="col">{m.phone}</th>
                <th scope="col">{m.status}</th>
                <th scope="col">
                  <span className="visually-hidden">{m.actions}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {partners.map((partner) => {
                const status = partnerAccountStatus(partner);
                const name = displayName(partner, language);
                return (
                  <tr key={partner.id}>
                    <td>{language === 'ar' && partner.nameAr ? partner.nameAr.split(' ')[0] : partner.firstName}</td>
                    <td>{language === 'ar' && partner.nameAr ? partner.nameAr.split(' ').slice(1).join(' ') : partner.lastName}</td>
                    <td>
                      <span dir="ltr">{partner.email}</span>
                    </td>
                    <td>
                      <span dir="ltr">{partner.phone}</span>
                    </td>
                    <td>
                      <Pill tone={STATUS_TONES[status]}>{m.partnerStatuses[status]}</Pill>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="text-button"
                          aria-label={`${m.edit} – ${name}`}
                          onClick={() => setForm({ partner })}
                        >
                          {m.edit}
                        </button>
                        {(status === 'INVITED' || status === 'LINK_EXPIRED') && (
                          <button
                            type="button"
                            className="text-button"
                            aria-label={`${m.resendInvitation} – ${name}`}
                            onClick={() => setConfirm({ kind: 'resend', partner })}
                          >
                            {m.resendInvitation}
                          </button>
                        )}
                        {status === 'DEACTIVATED' ? (
                          <button
                            type="button"
                            className="text-button"
                            aria-label={`${m.reactivate} – ${name}`}
                            onClick={() => setConfirm({ kind: 'reactivate', partner })}
                          >
                            {m.reactivate}
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="text-button text-button--danger"
                            aria-label={`${m.deactivate} – ${name}`}
                            onClick={() => setConfirm({ kind: 'deactivate', partner })}
                          >
                            {m.deactivate}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {form && (
        <PartnerFormModal
          m={m}
          partner={form.partner}
          consultants={consultants}
          onClose={() => setForm(null)}
          onSubmit={(input) => {
            if (form.partner) onUpdate(form.partner.id, input);
            else onAdd(input);
            setForm(null);
          }}
        />
      )}

      <Modal
        open={confirm !== null}
        title={confirmTexts?.title ?? ''}
        onClose={() => setConfirm(null)}
        closeLabel={m.close}
        actions={
          <>
            <button type="button" className="button button--ghost" onClick={() => setConfirm(null)} autoFocus>
              {m.cancel}
            </button>
            <button
              type="button"
              className={`button ${confirm?.kind === 'deactivate' ? 'button--danger' : 'button--primary'}`}
              onClick={runConfirm}
            >
              {confirmTexts?.button}
            </button>
          </>
        }
      >
        <p>{confirmTexts?.text}</p>
      </Modal>
    </section>
  );
}

type PartnerFormModalProps = {
  m: MvpText;
  partner: Consultant | null;
  consultants: Consultant[];
  onSubmit: (input: PartnerInput) => void;
  onClose: () => void;
};

/** Add Partner (sends the invitation, MWA-673) or edit a Partner (MWA-712). */
function PartnerFormModal({ m, partner, consultants, onSubmit, onClose }: PartnerFormModalProps) {
  const [values, setValues] = useState<PartnerInput>(
    partner
      ? { firstName: partner.firstName, lastName: partner.lastName, email: partner.email, phone: partner.phone }
      : { firstName: '', lastName: '', email: '', phone: '+966' },
  );
  const [errors, setErrors] = useState<Partial<Record<keyof PartnerInput, string>>>({});
  const emailChanged = partner !== null && values.email.trim().toLowerCase() !== partner.email.toLowerCase();

  function validate(v: PartnerInput) {
    const found: Partial<Record<keyof PartnerInput, string>> = {};
    const trimmed = {
      firstName: v.firstName.trim(),
      lastName: v.lastName.trim(),
      email: v.email.trim(),
      phone: v.phone.trim(),
    };
    if (!trimmed.firstName) found.firstName = m.required;
    else if (!PATTERNS.personName.test(trimmed.firstName)) found.firstName = m.errPersonName;
    if (!trimmed.lastName) found.lastName = m.required;
    else if (!PATTERNS.personName.test(trimmed.lastName)) found.lastName = m.errPersonName;
    if (!trimmed.email) found.email = m.required;
    else if (!PATTERNS.email.test(trimmed.email)) found.email = m.errEmail;
    else if (
      trimmed.email.toLowerCase() === 'admin@mowaamah.example.com' ||
      consultants.some((c) => c.id !== partner?.id && c.email.toLowerCase() === trimmed.email.toLowerCase())
    )
      found.email = m.errEmailTaken;
    if (!trimmed.phone || trimmed.phone === '+966') found.phone = m.required;
    else if (!PATTERNS.phone.test(trimmed.phone)) found.phone = m.errPhone;
    return { found, trimmed };
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const { found, trimmed } = validate(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`partner-${first}`)?.focus();
      return;
    }
    onSubmit(trimmed);
  }

  const field = (key: keyof PartnerInput, label: string, type = 'text', ltr = false) => (
    <FormField id={`partner-${key}`} label={label} error={errors[key]}>
      {(props) => (
        <input
          {...props}
          className="text-input"
          type={type}
          dir={ltr ? 'ltr' : undefined}
          value={values[key]}
          onChange={(event) => setValues({ ...values, [key]: event.target.value })}
        />
      )}
    </FormField>
  );

  return (
    <Modal
      open
      title={partner ? `${m.edit} – ${partner.name}` : m.addPartner}
      onClose={onClose}
      closeLabel={m.close}
      actions={
        <>
          <button type="button" className="button button--ghost" onClick={onClose}>
            {m.cancel}
          </button>
          <button type="submit" form="partner-form" className="button button--primary">
            {partner ? m.save : m.sendInvitation}
          </button>
        </>
      }
    >
      <form id="partner-form" className="modal-form" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          {field('firstName', m.firstName)}
          {field('lastName', m.lastName)}
          {field('email', m.email, 'email', true)}
          {field('phone', m.phone, 'tel', true)}
        </div>
        {emailChanged && <p className="inline-warning">{m.emailChangeWarning}</p>}
      </form>
    </Modal>
  );
}
