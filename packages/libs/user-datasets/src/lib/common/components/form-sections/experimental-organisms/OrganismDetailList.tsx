import { Organism } from '@veupathdb/vdi-client';
import React from 'react';
import { JsonPathBuilder } from '../../../../utils';
import { BiConsumer } from '../../../../utils/types';
import { OrganismDetailsRow } from './DatasetOrganismRow';

export type Props = {
  readonly jsonPath: JsonPathBuilder;
  readonly organisms: ReadonlyArray<Organism>;
  readonly setOrganism: BiConsumer<Organism, number>;
  readonly disabled: boolean;
  readonly required: boolean;
};

export const OrganismDetailsContent = (props: Props): React.ReactElement => {
  return (
    <ol className="multi-input span-2">
      {props.organisms.map((org, index) => (
        <OrganismDetailsRow
          key={index}
          index={index}
          jsonPath={props.jsonPath.append(index)}
          disabled={props.disabled}
          required={props.required && index === 0}
          organism={org}
          setOrganism={props.setOrganism}
        />
      ))}
    </ol>
  );
};
