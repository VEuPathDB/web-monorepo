import { Publication, PublicationType } from '@veupathdb/vdi-client';
import { isEmpty } from 'lodash';
import React, {
  ReactElement,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  ifDefined,
  isNonBlank,
  JsonPathBuilder,
} from '../../../../utils';
import { BiConsumer, Predicate } from '../../../../utils/types';
import {
  CitationLookupResult,
  lookupCitation,
  resemblesPublicationId,
} from '../../../services/citation-lookup';
import { DocumentObjectIdentifiers } from '../../../services/citation-lookup/doi-query';
import { PubMedIDs } from '../../../services/citation-lookup/pmid-query';
import { LabelInputPair, TextInputProps } from '../../form-common';
import { CitationLine } from './CitationLine';
import { CitationLookupStatus, StatusTuple } from './utils';

const DEBOUNCE_DELAY_MILLIS = 666;

export interface PublicationRowProps {
  readonly index: number;

  readonly publication: Publication;
  readonly setPublication: BiConsumer<Publication, number>;

  readonly isRequired: boolean;
  readonly isDisabled: boolean;
  readonly isSingular: boolean;
  readonly isDuplicate: boolean;

  readonly jsonPath: JsonPathBuilder;
}

export function PublicationRow(props: PublicationRowProps): ReactElement {
  const lookupStatus = useRef<number>(0);
  const [citationStatus, setCitationStatus] = useState<StatusTuple>([
    null,
    null,
  ]);
  const { publication, setPublication } = props;

  useEffect(
    () =>
      setCitationStatus([
        ifDefined(props.publication.citation, (citation) => ({
          status: 'success',
          citation,
        })) ?? null,
        null,
      ]),
    [props.publication.citation]
  );

  const updatePublication = useCallback(
    (pub: Publication, res: CitationLookupStatus) => {
      setPublication(
        (() => {
          switch (res?.status) {
            case 'success':
              return applyCitation(pub, res.citation);
            case 'cancelled':
              return applyCitation(pub, publication.citation);
            default:
              return applyCitation(pub, undefined);
          }
        })(),
        props.index
      );
    },
    [publication, setPublication, props.index]
  );

  const runLookup = useCallback(
    (pub: Publication) => {
      const timestamp = Date.now();
      lookupStatus.current = timestamp;

      lookupCitation(pub.identifier!, pub.type!)
        .then((res) => {
          // disregard slow response, new search has been run
          if (lookupStatus.current > timestamp) {
            return;
          }

          if (res.status === 'cancelled') {
            setCitationStatus((it) => [it[0], null]);
          } else {
            setCitationStatus([res, null]);
          }

          updatePublication(pub, res);
        })
        .catch((err) => {
          // disregard slow response, new search has been run
          if (lookupStatus.current > timestamp) {
            return;
          }

          const res: CitationLookupResult = {
            status: 'error',
            error: err instanceof Error ? err : new Error(String(err)),
          };

          setCitationStatus([res, null]);
          updatePublication(pub, res);
        });
    },
    [setCitationStatus, updatePublication]
  );

  const onInput = useCallback(
    (id: string, type: PublicationType) => {
      const newPub = {
        ...publication,
        identifier: id,
        type: id.length > 0 ? type : undefined,
        citation: undefined,
      };

      setPublication(newPub, props.index);

      if (!isNonBlank(id)) {
        setCitationStatus([null, null]);
        debounce(() => {});
      }

      if (!resemblesPublicationId(id, type)) {
        return;
      }

      setCitationStatus((it) => [it[0], { status: 'loading' }]);
      debounce(runLookup, newPub);
    },
    [publication, setPublication, runLookup, props.index]
  );

  return (
    <>
      <li className="publication-row">
        <div className="flex-row">
          <PublicationInput
            {...props}
            fieldType="pmid"
            isInvalid={props.isDuplicate}
            onInput={onInput}
          />

          <span className="join">OR</span>

          <PublicationInput
            {...props}
            fieldType="doi"
            isInvalid={props.isDuplicate}
            onInput={onInput}
          />

          <LabelInputPair
            label="Primary publication"
            fieldName={props.jsonPath.appendToString<Publication>('isPrimary')}
            type="checkbox"
            disabled={props.isDisabled || props.isSingular}
            checked={props.publication.isPrimary}
            onChange={(v) =>
              props.setPublication(
                { ...props.publication, isPrimary: v },
                props.index
              )
            }
          />
        </div>

        <CitationLine status={citationStatus} />
      </li>
    </>
  );
}

interface PublicationInputProps {
  readonly index: number;
  readonly publication: Publication;
  readonly fieldType: PublicationType;
  readonly isRequired: boolean;
  readonly isDisabled: boolean;
  readonly isInvalid: boolean;
  readonly onInput: BiConsumer<string, PublicationType>;
}

const newPubInputTest =
  (type: PublicationType): Predicate<TextInputProps> =>
  ({ value, required, disabled }: TextInputProps): boolean =>
    disabled === true ||
    (!required && isEmpty(value)) ||
    (type === 'pmid'
      ? PubMedIDs.resemblesPMID
      : DocumentObjectIdentifiers.resemblesDOI)(value!);

const TEST_PMID = newPubInputTest('pmid');
const TEST_DOI = newPubInputTest('doi');

function PublicationInput(props: PublicationInputProps): ReactElement {
  const hasType = isNonBlank(props.publication.type);
  const pubTypeIsFieldType = props.publication.type === props.fieldType;
  const validator = props.fieldType === 'pmid' ? TEST_PMID : TEST_DOI;

  return (
    <LabelInputPair
      type="text"
      label={props.fieldType.toUpperCase()}
      fieldName={`pub-${props.index}-${props.fieldType}`}
      required={props.isRequired && (!hasType || pubTypeIsFieldType)}
      value={pubTypeIsFieldType ? props.publication.identifier : undefined}
      onChange={(v) => props.onInput(v, props.fieldType)}
      className={props.isInvalid && pubTypeIsFieldType ? 'invalid' : undefined}
      labelClass={hasType && !pubTypeIsFieldType ? 'disabled' : undefined}
      validator={pubTypeIsFieldType || !hasType ? validator : undefined}
      disabled={
        props.isDisabled ||
        (isNonBlank(props.publication.identifier) && !pubTypeIsFieldType)
      }
    />
  );
}

function applyCitation(
  publication: Publication,
  citation: string | undefined
): Publication {
  return isNonBlank(publication.identifier)
    ? { ...publication, citation }
    : { identifier: '', isPrimary: publication.isPrimary };
}

let publicationDebounceTimer = -1;
export function debounce<T extends (...args: any[]) => void>(
  fn: T,
  ...args: Parameters<T>
) {
  if (publicationDebounceTimer > 0)
    window.clearTimeout(publicationDebounceTimer);

  publicationDebounceTimer = window.setTimeout(
    fn,
    DEBOUNCE_DELAY_MILLIS,
    ...args
  );
}
