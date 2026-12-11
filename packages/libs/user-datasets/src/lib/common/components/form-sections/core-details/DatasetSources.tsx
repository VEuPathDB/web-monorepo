import {
  DatasetSource,
  emptySource,
  PartialDatasetPostDetails,
  Visibilities,
} from '@veupathdb/vdi-client';
import { isEmpty } from 'lodash';
import React, { useCallback } from 'react';
import { useFormContext } from '../../../../Common/Forms/DatasetFormContext';
import { BiConsumer, Consumer, JsonPathBuilder } from '../../../../util';
import { replaceElement, testNonBlank } from '../../../../public';
import {
  AddRowButton,
  InputBlock,
  LabelInputPair,
  TextInputProps,
  YesNoToggle,
} from '../../form-common';

export interface DatasetSourcesProps {
  readonly jsonPath: JsonPathBuilder;
}

export function DatasetSources(props: DatasetSourcesProps): React.ReactElement {
  const jsonPath =
    props.jsonPath.append<PartialDatasetPostDetails>('datasetSources');

  const {
    metadata: { datasetSources: sources, metadataContentFlags, visibility },
    updateMetadata,
  } = useFormContext();

  const isPublic = visibility === Visibilities.Public;
  const enabled = metadataContentFlags?.hasDatasetSources;

  const setSources = useCallback<Consumer<ReadonlyArray<DatasetSource>>>(
    (sources) => updateMetadata({ datasetSources: sources }),
    [updateMetadata]
  );

  const setSource = useCallback<BiConsumer<DatasetSource, number>>(
    (source, index) => setSources(replaceElement(sources, index, source)),
    [sources, setSources]
  );

  const setEnabled = useCallback<Consumer<boolean>>(
    (enabled) =>
      updateMetadata({
        metadataContentFlags: {
          ...metadataContentFlags,
          hasDatasetSources: enabled,
        },
      }),
    [updateMetadata, metadataContentFlags]
  );

  if (typeof enabled === 'undefined' && !isEmpty(sources)) {
    setEnabled(true);
  }

  const disabledClass = enabled ? '' : ' disabled-fields';

  const safeSources = isEmpty(sources) ? [emptySource()] : sources!;

  const inputRows = safeSources.map((src, i) => {
    // Add the index of the current array element to the JSON path.
    const jPath = jsonPath.append(i);

    return (
      <DataSource
        key={jPath.toString()}
        index={i}
        jsonPath={jPath}
        enabled={enabled === true}
        source={src}
        setSource={setSource}
      />
    );
  });

  return (
    <InputBlock header="Dataset Source">
      <div className={'field-grid' + disabledClass}>
        <label
          className={'not-disabled' + (isPublic ? ' required' : '')}
          id="dataset-sources-toggle"
        >
          Available from External Source?
        </label>
        <YesNoToggle
          value={enabled}
          setValue={setEnabled}
          fieldName="enable-dataset-srouces"
          className="not-disabled"
          required={isPublic}
          disableRequiredStyling={true}
          helpText={
            'Whether this dataset is also available from an external source' +
            ' (e.g., a public repository, journal-hosted supplementary' +
            ' materials, project website, or institutional archive) outside of' +
            ' this platform.'
          }
        />

        <span className="multi-input-label">External Source Information</span>
        <ol className="multi-input non-bold-labels">{inputRows}</ol>

        <AddRowButton
          className="column-2"
          onClick={() => setSources([...safeSources, emptySource()])}
          disabled={!enabled}
        >
          + Additional External Source
        </AddRowButton>
      </div>
    </InputBlock>
  );
}

interface DataSourceProps {
  readonly index: number;
  readonly jsonPath: JsonPathBuilder;

  readonly enabled: boolean;

  readonly source: DatasetSource;
  readonly setSource: BiConsumer<DatasetSource, number>;
}

const testUrl = ({ value, required, disabled }: TextInputProps): boolean => {
  if (disabled || (!required && isEmpty(value))) return true;

  return /^(https?|ftp):\/\/(\w+\.)+\w+.*$/.test(value!);
};

function DataSource({
  index,
  jsonPath,
  enabled,
  source,
  setSource,
}: DataSourceProps): React.ReactElement {
  // Fields are required for the first entry, and for any other entries that
  // contain any truthy values
  const required =
    enabled &&
    (index === 0 || !(isEmpty(source.url) && isEmpty(source.version)));

  return (
    <li className="field-grid">
      <LabelInputPair
        label="Source URL"
        type="url"
        fieldName={jsonPath.appendToString<DatasetSource>('url')}
        value={source.url}
        onChange={(v) => setSource({ ...source, url: v }, index)}
        disabled={!enabled}
        required={required}
        placeholder="https://data.source.org/path"
        validator={testUrl}
        helpText={
          'The full URL where the dataset is hosted or was obtained. URLs must' +
          ' include a protocol prefix such as "https://", "ftp://", etc..'
        }
      />

      <LabelInputPair
        type="text"
        label="Source Version"
        fieldName={jsonPath.appendToString<DatasetSource>('version')}
        value={source.version}
        onChange={(v) => setSource({ ...source, version: v }, index)}
        disabled={!enabled}
        required={required}
        validator={testNonBlank}
        helpText={
          'The version number or publication date from the site where the' +
          ' data was obtained. If neither is available, the data download' +
          ' date is recommended.'
        }
      />
    </li>
  );
}
