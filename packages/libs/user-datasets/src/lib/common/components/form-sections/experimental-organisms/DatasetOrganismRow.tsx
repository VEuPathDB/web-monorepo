import { Organism } from '@veupathdb/vdi-client';
import React, { ReactElement, useMemo } from 'react';
import { BiConsumer, Consumer, isNonBlank, JsonPathBuilder, Tuple } from '../../../../utils';
import { newTextLengthTest } from '../../../../utils/input-tests';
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
}: Props): ReactElement => {
  const hasContent = isNonBlank(organism.species) || isNonBlank(organism.strain);

  const [setSpecies, setStrain] = useMemo<Tuple<Consumer<string>, Consumer<string>>>(
    () => [
      species => setOrganism({ ...organism, species }, index),
      strain => setOrganism({ ...organism, strain }, index),
    ],
    [organism, setOrganism, index]
  );

  return (
    <li className="non-bold-labels organism-row">
      <span className="multi-input-label">Organism {index + 1}</span>

      <div className="column-2 field-grid organism-row">
        <LabelInputPair
          label="Species"
          type="text"
          fieldName={jsonPath.appendToString<Organism>('species')}
          onChange={setSpecies}
          value={organism.species}
          required={required || hasContent}
          validator={TEST_ORG_TEXT}
          disabled={disabled}
        />

        <LabelInputPair
          label="Strain"
          type="text"
          fieldName={jsonPath.appendToString<Organism>('strain')}
          onChange={setStrain}
          value={organism.strain}
          required={required || hasContent}
          validator={TEST_ORG_TEXT}
          disabled={disabled}
        />
      </div>
    </li>
  );
};
