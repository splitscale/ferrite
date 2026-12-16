'use client';

import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, Input } from '@splitscale/ferrite';

export function FieldBasic() {
  return (
    <FieldGroup className="w-80">
      <Field>
        <FieldLabel htmlFor="field-pipeline">Pipeline name</FieldLabel>
        <Input id="field-pipeline" defaultValue="nightly-etl" />
        <FieldDescription>Shown in run history and alerts.</FieldDescription>
      </Field>
      <Field data-invalid="true">
        <FieldLabel htmlFor="field-region">Region</FieldLabel>
        <Input id="field-region" intent="danger" defaultValue="eu-north" aria-invalid />
        <FieldError>Region is not enabled for this workspace.</FieldError>
      </Field>
    </FieldGroup>
  );
}
