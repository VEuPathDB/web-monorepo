import { PartialDatasetPostDetails, Visibilities } from '@veupathdb/vdi-client';
import React, { ReactElement, useCallback, useEffect, useMemo } from 'react';
import { useFormContext } from '../../../../Forms/DatasetFormContext';
import { Consumer, isNonBlank, JsonPathBuilder } from '../../../../utils';
import { newTextLengthTest } from '../../../../utils/input-tests';
import { InputBlock, LabelInputPair, OptionalSection } from '../../form-common';

const SECTION_HELP_TEXT =
  'Whether this dataset includes important notes, caveats, or limitations that users should' +
  ' review before interpreting or reusing the data.';

const INPUT_HELP_TEXT =
  'Provide any important caveats or limitations users should consider when interpreting or' +
  ' reusing this dataset, such as missing data, potential biases, changes in data collection, or other factors that' +
  ' may affect analysis. (maximum 1000 characters).';

export interface DatasetUsageProps {
  readonly jsonPath: JsonPathBuilder;
}

export const DatasetUsage = ({ jsonPath }: DatasetUsageProps): ReactElement => {
  const inputLengthTest = useMemo(() => newTextLengthTest(3, 1000), []);

  const {
    metadata: { dataDisclaimer: disclaimer, visibility, metadataContentFlags },
    updateMetadata,
  } = useFormContext();

  const fieldName =
    jsonPath.appendToString<PartialDatasetPostDetails>('dataDisclaimer');
  const isPublic = visibility === Visibilities.Public;
  const hasDisclaimer = metadataContentFlags?.hasDataDisclaimer;

  const setEnabled = useCallback<Consumer<boolean>>(
    (enabled) =>
      updateMetadata({
        metadataContentFlags: {
          ...metadataContentFlags,
          hasDataDisclaimer: enabled,
        },
      }),
    [updateMetadata, metadataContentFlags]
  );

  const setDisclaimer = useCallback<Consumer<string>>(
    (dataDisclaimer) => updateMetadata({ dataDisclaimer }),
    [updateMetadata]
  );

  useEffect(() => {
    if (typeof hasDisclaimer === 'undefined' && isNonBlank(disclaimer)) {
      setEnabled(true);
    }
  }, [hasDisclaimer, disclaimer, setEnabled]);

  return (
    <InputBlock header="Dataset Usage">
      <OptionalSection
        toggle={{
          label: 'Any Reuse Considerations?',
          required: isPublic,
          fieldName: 'enable-disclaimer',
          enabled: hasDisclaimer ?? null,
          setEnabled: setEnabled,
          helpText: SECTION_HELP_TEXT,
        }}
        className="field-grid"
      >
        <LabelInputPair
          type="textarea"
          label="Reuse Considerations"
          fieldName={fieldName}
          required={hasDisclaimer}
          disabled={!hasDisclaimer}
          value={disclaimer}
          onChange={setDisclaimer}
          helpText={INPUT_HELP_TEXT}
          validator={inputLengthTest}
        />
      </OptionalSection>
    </InputBlock>
  );
};
