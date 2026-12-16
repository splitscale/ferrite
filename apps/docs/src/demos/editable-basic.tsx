'use client';

import { Editable, EditableInput, EditablePreview } from '@splitscale/ferrite';

export function EditableBasic() {
  return (
    <Editable defaultValue="Q3 churn analysis" placeholder="Untitled notebook">
      <EditablePreview />
      <EditableInput />
    </Editable>
  );
}
