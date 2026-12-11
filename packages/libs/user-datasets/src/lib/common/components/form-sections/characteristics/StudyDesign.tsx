import React, { ReactElement } from 'react';
import { StudyDesignOption } from '../../../../Common/Configuration';
import { BiConsumer, Possible } from '../../../../util';
import { FieldHelpText } from '../../form-common';

export type Props = {
  readonly vocab: ReadonlyArray<StudyDesignOption>;
  readonly onChange: BiConsumer<string, string>;
  readonly enabled: boolean;
  readonly required: boolean;
  readonly selection?: string;
};

export const StudyDesign = ({
  vocab,
  onChange,
  enabled,
  required,
  selection,
}: Props): ReactElement => {
  const options = [
    <option key={vocab.length} disabled selected={selection == null}>
      Select a study design
    </option>,

    ...vocab.map(({ design }, i) => (
      <option key={i} value={i} selected={selection === design}>
        {design}
      </option>
    )),
  ];

  const help = vocab.find(({ design }) => design === selection)?.help;

  let className: Possible<string> = undefined;

  if (required) {
    className = selection == null ? 'required invalid' : 'required';
  }

  return (
    <>
      <label
        htmlFor="meta.studyCharacteristics.studyDesign"
        className={className}
      >
        Study Design
      </label>
      <select
        id="meta.studyCharacteristics.studyDesign"
        onChange={(e) => {
          const { design, studyType } =
            vocab[parseInt(e.currentTarget.value ?? '0')];
          onChange(design, studyType);
        }}
        disabled={!enabled}
        required={required}
      >
        {options}
      </select>
      {selection == null ? (
        <FieldHelpText>
          Select a study design to see a short description of it.
        </FieldHelpText>
      ) : (
        help != null && <FieldHelpText>{help}</FieldHelpText>
      )}
    </>
  );
};
