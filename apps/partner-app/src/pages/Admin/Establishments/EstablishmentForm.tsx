import { useState, type FormEvent } from 'react';
import type { Company, EstablishmentInput } from '../../../types';
import type { MvpText } from '../../../i18n';
import FormField from '../../../components/FormField/FormField';
import { PATTERNS } from '../../../utils/panel';

type Errors = Partial<Record<FieldKey, string>>;

type FieldKey =
  | 'name'
  | 'laborOfficeId'
  | 'sequenceNumber'
  | 'website'
  | 'unn'
  | 'region'
  | 'city'
  | 'district'
  | 'street'
  | 'buildingNumber'
  | 'secondaryNumber'
  | 'postalCode'
  | 'firstName'
  | 'lastName'
  | 'phone'
  | 'email';

type Values = Record<FieldKey, string>;

export const EMPTY_VALUES: Values = {
  name: '',
  laborOfficeId: '',
  sequenceNumber: '',
  website: 'https://',
  unn: '',
  region: '',
  city: '',
  district: '',
  street: '',
  buildingNumber: '',
  secondaryNumber: '',
  postalCode: '',
  firstName: '',
  lastName: '',
  phone: '+966',
  email: '',
};

function toValues(company: Company): Values {
  return {
    name: company.name,
    laborOfficeId: company.laborOfficeId,
    sequenceNumber: company.sequenceNumber,
    website: company.website,
    unn: company.unn ?? '',
    region: company.address.region,
    city: company.address.city,
    district: company.address.district,
    street: company.address.street,
    buildingNumber: company.address.buildingNumber,
    secondaryNumber: company.address.secondaryNumber ?? '',
    postalCode: company.address.postalCode,
    firstName: company.responsible.firstName,
    lastName: company.responsible.lastName,
    phone: company.responsible.phone,
    email: company.responsible.email,
  };
}

function toInput(values: Values): EstablishmentInput {
  const v = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()])) as Values;
  return {
    name: v.name,
    laborOfficeId: v.laborOfficeId,
    sequenceNumber: v.sequenceNumber,
    website: v.website,
    unn: v.unn || undefined,
    address: {
      region: v.region,
      city: v.city,
      district: v.district,
      street: v.street,
      buildingNumber: v.buildingNumber,
      secondaryNumber: v.secondaryNumber || undefined,
      postalCode: v.postalCode,
    },
    responsible: { firstName: v.firstName, lastName: v.lastName, phone: v.phone, email: v.email },
  };
}

/** Field rules from MWA-718: required fields, max lengths and formats. */
function validate(values: Values, m: MvpText, companies: Company[], editedId?: string): Errors {
  const v = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()])) as Values;
  const errors: Errors = {};
  const required: FieldKey[] = [
    'name',
    'laborOfficeId',
    'sequenceNumber',
    'website',
    'region',
    'city',
    'district',
    'street',
    'buildingNumber',
    'postalCode',
    'firstName',
    'lastName',
    'phone',
    'email',
  ];
  const maxLength: Partial<Record<FieldKey, number>> = {
    name: 150,
    region: 100,
    city: 100,
    district: 100,
    street: 150,
    buildingNumber: 20,
    secondaryNumber: 20,
    postalCode: 20,
    website: 255,
    email: 255,
  };

  for (const key of Object.keys(v) as FieldKey[]) {
    const max = maxLength[key];
    if (max && v[key].length > max) errors[key] = m.errMaxLength(max);
  }
  if (v.laborOfficeId && !PATTERNS.officeNumber.test(v.laborOfficeId)) errors.laborOfficeId = m.errOfficeNumber;
  if (v.sequenceNumber && !PATTERNS.officeNumber.test(v.sequenceNumber)) errors.sequenceNumber = m.errOfficeNumber;
  if (v.website && v.website !== 'https://' && !PATTERNS.website.test(v.website)) errors.website = m.errWebsite;
  if (v.unn && !PATTERNS.unn.test(v.unn)) errors.unn = m.errUnn;
  if (v.firstName && !PATTERNS.personName.test(v.firstName)) errors.firstName = m.errPersonName;
  if (v.lastName && !PATTERNS.personName.test(v.lastName)) errors.lastName = m.errPersonName;
  if (v.phone && v.phone !== '+966' && !PATTERNS.phone.test(v.phone)) errors.phone = m.errPhone;
  if (v.email && !PATTERNS.email.test(v.email)) errors.email = m.errEmail;

  for (const key of required) {
    const empty = !v[key] || (key === 'website' && v[key] === 'https://') || (key === 'phone' && v[key] === '+966');
    if (empty) errors[key] = m.required;
  }

  const duplicate = companies.some(
    (c) => c.id !== editedId && c.laborOfficeId === v.laborOfficeId && c.sequenceNumber === v.sequenceNumber,
  );
  if (!errors.laborOfficeId && !errors.sequenceNumber && duplicate) {
    errors.laborOfficeId = m.errDuplicatePair;
    errors.sequenceNumber = m.errDuplicatePair;
  }
  return errors;
}

type EstablishmentFormProps = {
  m: MvpText;
  companies: Company[];
  /** Edit mode when given (MWA-688); add mode otherwise (MWA-676). */
  company?: Company;
  onSubmit: (input: EstablishmentInput) => void;
  onCancel: () => void;
};

/** Establishment form with three sections: Establishment, Address, Responsible person (MWA-676, MWA-718). */
export default function EstablishmentForm({ m, companies, company, onSubmit, onCancel }: EstablishmentFormProps) {
  const [values, setValues] = useState<Values>(company ? toValues(company) : EMPTY_VALUES);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const idPrefix = company ? `edit-${company.id}` : 'new-establishment';

  function update(key: FieldKey, value: string) {
    const next = { ...values, [key]: value };
    setValues(next);
    if (submitted) setErrors(validate(next, m, companies, company?.id));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    const found = validate(values, m, companies, company?.id);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`${idPrefix}-${first}`)?.focus();
      return;
    }
    onSubmit(toInput(values));
  }

  function field(key: FieldKey, label: string, options: { optional?: boolean; ltr?: boolean; type?: string; wide?: boolean } = {}) {
    return (
      <div className={options.wide ? 'form-grid-wide' : undefined}>
        <FormField
          id={`${idPrefix}-${key}`}
          label={label}
          error={errors[key]}
          optionalLabel={options.optional ? m.optional : undefined}
        >
          {(props) => (
            <input
              {...props}
              className="text-input"
              type={options.type ?? 'text'}
              dir={options.ltr ? 'ltr' : undefined}
              value={values[key]}
              onChange={(event) => update(key, event.target.value)}
            />
          )}
        </FormField>
      </div>
    );
  }

  return (
    <form className="establishment-form" onSubmit={handleSubmit} noValidate>
      <fieldset className="form-section">
        <legend className="form-section-title">{m.sectionEstablishment}</legend>
        <h3 className="form-subsection-title" id={`${idPrefix}-general`}>
          {m.sectionGeneral}
        </h3>
        <div className="form-grid" role="group" aria-labelledby={`${idPrefix}-general`}>
          {field('name', m.establishmentName, { wide: true })}
          {field('laborOfficeId', m.laborOfficeId, { ltr: true })}
          {field('sequenceNumber', m.sequenceNumber, { ltr: true })}
          {field('website', m.website, { ltr: true, type: 'url' })}
          {field('unn', m.unn, { optional: true, ltr: true })}
        </div>
        <h3 className="form-subsection-title" id={`${idPrefix}-address`}>
          {m.sectionAddress}
        </h3>
        <div className="form-grid" role="group" aria-labelledby={`${idPrefix}-address`}>
          {field('region', m.region)}
          {field('city', m.city)}
          {field('district', m.district)}
          {field('street', m.street)}
          {field('buildingNumber', m.buildingNumber, { ltr: true })}
          {field('secondaryNumber', m.secondaryNumber, { optional: true, ltr: true })}
          {field('postalCode', m.postalCode, { ltr: true })}
        </div>
      </fieldset>

      <fieldset className="form-section">
        <legend className="form-section-title">{m.sectionResponsible}</legend>
        <div className="form-grid">
          {field('firstName', m.firstName)}
          {field('lastName', m.lastName)}
          {field('phone', m.phone, { ltr: true, type: 'tel' })}
          {field('email', m.email, { ltr: true, type: 'email' })}
        </div>
      </fieldset>

      <div className="form-actions">
        <button type="button" className="button button--ghost" onClick={onCancel}>
          {m.cancel}
        </button>
        <button type="submit" className="button button--primary">
          {m.saveEstablishment}
        </button>
      </div>
    </form>
  );
}
