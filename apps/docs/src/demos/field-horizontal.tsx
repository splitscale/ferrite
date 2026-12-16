'use client';

import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSeparator, FieldSet, Switch } from '@splitscale/ferrite';

export function FieldHorizontal() {
  return (
    <FieldSet className="w-80">
      <FieldLegend>Alerts</FieldLegend>
      <FieldGroup>
        <Field orientation="horizontal">
          <FieldLabel htmlFor="alert-failed">Failed runs</FieldLabel>
          <Switch id="alert-failed" defaultChecked />
        </Field>
        <FieldSeparator>or</FieldSeparator>
        <Field orientation="horizontal">
          <FieldLabel htmlFor="alert-slow">Slow queries</FieldLabel>
          <Switch id="alert-slow" />
        </Field>
      </FieldGroup>
    </FieldSet>
  );
}
