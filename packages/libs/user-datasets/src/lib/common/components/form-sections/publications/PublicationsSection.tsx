import {
  emptyPublication,
  PartialDatasetPostDetails,
  Publication,
  Visibilities,
} from '@veupathdb/vdi-client';
import React, { ReactElement, useCallback, useEffect } from 'react';
import { useFormContext } from '../../../../Common/Forms/DatasetFormContext';
import {
  BiConsumer,
  Consumer,
  isNonBlank,
  isNonEmpty,
  JsonPathBuilder,
} from '../../../../util';
import { replaceElement } from '../../../../public';
import { AddRowButton, InputBlock, OptionalSection } from '../../form-common';
import { PublicationRow } from './PublicationRow';
import { fixPrimaries } from './utils';
import './PublicationsSection.scss';

export type PublicationsSectionProps = {
  readonly jsonPath: JsonPathBuilder;
};

export const PublicationsSection = (
  props: PublicationsSectionProps
): ReactElement => {
  const jsonPath =
    props.jsonPath.append<PartialDatasetPostDetails>('publications');

  const {
    metadata: { publications, metadataContentFlags, visibility },
    updateMetadata,
  } = useFormContext();

  const isPublic = visibility === Visibilities.Public;
  const isEnabled = metadataContentFlags?.hasPublications;

  const setPublications = useCallback<Consumer<ReadonlyArray<Publication>>>(
    (publications) => updateMetadata({ publications }),
    [updateMetadata]
  );

  const setPublication = useCallback<BiConsumer<Publication, number>>(
    (publication, index) =>
      setPublications(
        fixPrimaries(replaceElement(publications, index, publication), index)
      ),
    [setPublications, publications]
  );

  const havePubs = isNonEmpty(publications);

  const setEnabled = useCallback<Consumer<boolean>>(
    (enabled) =>
      updateMetadata({
        metadataContentFlags: {
          ...metadataContentFlags,
          hasPublications: enabled,
        },
      }),
    [updateMetadata, metadataContentFlags]
  );

  useEffect(() => {
    if (isEnabled === undefined && havePubs) {
      setEnabled(true);
    }
  }, [isEnabled, havePubs, setEnabled]);

  const safePubs: ReadonlyArray<Publication> = havePubs
    ? publications
    : [emptyPublication(true)];

  const calcRequired = (pub: Publication, i: number) =>
    (isEnabled ?? false) &&
    (pub.isPrimary || (i === 0 && safePubs.length === 1));

  const seenIdentifiers = new Set<string>();

  return (
    <InputBlock header="Publications">
      <OptionalSection
        toggle={{
          label: 'Associated Publication Available?',
          enabled: isEnabled ?? null,
          setEnabled: setEnabled,
          fieldName: 'enable-publications',
          required: isPublic,
          helpText:
            'Whether the data underlying this dataset have been' +
            ' described in a published manuscript, journal article, or' +
            ' preprint.',
        }}
        className="field-grid"
      >
        <ol className="span-2 multi-input">
          {safePubs.map((pub, index) => {
            let isDuplicate = false;

            if (isNonBlank(pub.identifier)) {
              if (seenIdentifiers.has(pub.identifier)) {
                isDuplicate = true;
              } else {
                seenIdentifiers.add(pub.identifier);
              }
            }

            return (
              <PublicationRow
                key={`pub-${index}`}
                index={index}
                publication={pub}
                setPublication={setPublication}
                isRequired={calcRequired(pub, index)}
                isSingular={safePubs.length === 1}
                isDisabled={!isEnabled}
                jsonPath={jsonPath.append(index)}
                isDuplicate={isDuplicate}
              />
            );
          })}
        </ol>

        <AddRowButton
          disabled={!isEnabled}
          onClick={() => setPublications([...safePubs, emptyPublication()])}
          className="column-2 publication-appender"
        >
          + Additional publication
        </AddRowButton>
      </OptionalSection>
    </InputBlock>
  );
};
