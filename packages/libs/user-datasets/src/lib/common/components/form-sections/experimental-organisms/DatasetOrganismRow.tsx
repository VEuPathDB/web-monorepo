import { Organism } from '@veupathdb/vdi-client';
import React from 'react';
import { BiConsumer, isNonBlank, JsonPathBuilder } from '../../../../util';
import { newTextLengthTest } from '../../../../public';
import { LabelInputPair } from '../../form-common';

const TEST_ORG_TEXT = newTextLengthTest(3, 128);

export type Props = {
  readonly index: number;
  readonly disabled: boolean;
  readonly required: boolean;
  readonly organism: Organism;
  readonly setOrganism: BiConsumer<Organism, number>;
  readonly jsonPath: JsonPathBuilder;
};

export const OrganismDetailsRow = ({
  index,
  disabled,
  required,
  organism,
  setOrganism,
  jsonPath,
}: Props): React.ReactElement => {
  const hasContent =
    isNonBlank(organism.species) || isNonBlank(organism.strain);

  return (
    <li className="non-bold-labels organism-row">
      <span className="multi-input-label">Organism {index + 1}</span>

      <div className="column-2 field-grid organism-row">
        <LabelInputPair
          label="Species"
          type="text"
          fieldName={jsonPath.appendToString<Organism>('species')}
          onChange={(v) => setOrganism({ ...organism, species: v }, index)}
          value={organism.species}
          required={required || hasContent}
          validator={TEST_ORG_TEXT}
          disabled={disabled}
        />

        <LabelInputPair
          label="Strain"
          type="text"
          fieldName={jsonPath.appendToString<Organism>('strain')}
          onChange={(v) => setOrganism({ ...organism, strain: v }, index)}
          value={organism.strain}
          required={required || hasContent}
          validator={TEST_ORG_TEXT}
          disabled={disabled}
        />
      </div>
    </li>
  );
};
