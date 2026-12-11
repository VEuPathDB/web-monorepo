import {
  ExternalIdentifiers,
  PartialCharacteristics,
  PartialDatasetPostDetails,
  Publication,
} from '@veupathdb/vdi-client';
import { Seq } from '@veupathdb/wdk-client/lib/Utils/IterableUtils';
import { isGenomicsProjectId } from '@veupathdb/wdk-client/lib/Utils/ProjectConstants';
import { isEmpty } from 'lodash';
import { extractPublicationId } from '../../common/services/citation-lookup';
import { projectId } from '../../config';
import {
  hasValues,
  ifDefined,
  ifPresent,
  isNonBlank,
  isNonEmpty,
  Mutable,
  Optional,
  Possible,
  requireValue,
  takeIf,
  takeUnless,
} from '../../util';

// region Full Submission Payload

export function cleanDatasetDetails(
  details: PartialDatasetPostDetails
): PartialDatasetPostDetails {
  const isGenomics = isGenomicsProjectId(projectId);

  const mutableDetails: Mutable<PartialDatasetPostDetails> = {
    ...details,

    installTargets: ifDefined(details.installTargets, removeEmpties),
    contacts: ifDefined(details.contacts, pruneSimpleRecords),
    datasetSources: ifDefined(details.datasetSources, pruneSimpleRecords),
    dependencies: ifDefined(details.dependencies, removeEmpties),
    funding: ifDefined(details.funding, removeEmpties),
    linkedDatasets: ifDefined(details.linkedDatasets, removeEmpties),
    publications: ifDefined(details.publications, prunePublications),

    experimentalOrganisms: ifDefined(
      details.experimentalOrganisms,
      pruneSimpleRecords
    ),

    externalIdentifiers: ifDefined(
      details.externalIdentifiers,
      cleanExternalIdentifiers
    ),
    datasetCharacteristics: ifDefined(
      details.datasetCharacteristics,
      cleanDatasetCharacteristics
    ),
  };

  if (!details.metadataContentFlags?.hasDataDisclaimer)
    delete mutableDetails.dataDisclaimer;

  if (!details.metadataContentFlags?.hasDatasetCharacteristics)
    delete mutableDetails.datasetCharacteristics;

  if (!details.metadataContentFlags?.hasDatasetSources)
    delete mutableDetails.datasetSources;

  if (!details.metadataContentFlags?.hasOrganismData) {
    // On genomics sites, this section is always enabled, but the radio option
    // for the section is not explicitly set to "Yes".  Fill in the option for
    // the user if they provided a value.
    if (isGenomics && mutableDetails.experimentalOrganisms != null) {
      mutableDetails.metadataContentFlags = {
        ...(mutableDetails.metadataContentFlags ?? {}),
        hasOrganismData: true,
      };
    } else {
      delete mutableDetails.experimentalOrganisms;
    }
  }

  if (!details.metadataContentFlags?.hasPublications) {
    // On genomics sites, this section is always enabled, but the radio option
    // for the section is not explicitly set to "Yes".  Fill in the option for
    // the user if they provided a value.
    if (isGenomics && mutableDetails.publications != null) {
      mutableDetails.metadataContentFlags = {
        ...(mutableDetails.metadataContentFlags ?? {}),
        hasPublications: true,
      };
    } else {
      delete mutableDetails.publications;
    }
  }

  return mutableDetails;
}

// endregion Full Submission Payload

const cleanDatasetCharacteristics = (
  chars: PartialCharacteristics
): Possible<PartialCharacteristics> =>
  takeIf(
    {
      associatedFactors: removeEmpties(chars.associatedFactors),
      countries: removeEmpties(chars.countries),
      outcomes: removeEmpties(chars.outcomes),
      participantAges: takeUnless(chars.participantAges, isEmpty),
      sampleTypes: removeEmpties(chars.sampleTypes),
      studyDesign: takeUnless(chars.studyDesign, isEmpty),
      studySpecies: removeEmpties(chars.studySpecies),
      studyType: takeUnless(chars.studyType, isEmpty),
      years: ifDefined(chars.years, pruneSimpleRecord),
    },
    hasValues
  );

const cleanExternalIdentifiers = ({
  bioprojectIds,
  dois,
  hyperlinks,
}: ExternalIdentifiers): Possible<ExternalIdentifiers> =>
  takeIf(
    {
      dois: pruneSimpleRecords(dois),
      hyperlinks: pruneSimpleRecords(hyperlinks),
      bioprojectIds: pruneSimpleRecords(bioprojectIds),
    },
    hasValues
  );

const prunePublications = (
  publications: Optional<ReadonlyArray<Publication>>
): Possible<Array<Publication>> =>
  takeUnless(
    ifPresent(publications, (pubs) =>
      Seq.from(pubs).map(cleanPublication).filter(hasValues).toArray()
    ),
    isEmpty
  );

const cleanPublication = ({
  identifier,
  type,
  isPrimary,
  citation,
}: Publication): Possible<Publication> =>
  isNonBlank(identifier) && isNonBlank(citation) && isNonBlank(type)
    ? takeIf(
        {
          type,
          isPrimary,
          identifier: requireValue(extractPublicationId(identifier, type)),
          citation: citation.trim(),
        },
        hasValues
      )
    : undefined;

/**
 * Prunes arrays of simple key/value objects by removing objects that contain no
 * truthy property values.
 *
 * If the resulting array is empty, the array itself is to be 'pruned', and
 * undefined will be returned.
 */
export const pruneSimpleRecords = <T extends object>(
  records: Optional<ReadonlyArray<T>>
): Possible<Array<T>> =>
  takeUnless(
    ifPresent(records, (it) =>
      Seq.from(it).map(pruneSimpleRecord).filter(isNonEmpty).toArray()
    ),
    isEmpty
  );

const removeEmpties = <T extends object | string>(
  values: Optional<ReadonlyArray<T>>
): Possible<Array<T>> =>
  takeUnless(
    ifPresent(values, (arr) => arr.filter(isNonEmpty)),
    isEmpty
  );

const pruneSimpleRecord = <T extends object>(obj: T): Possible<T> =>
  takeIf(
    Object.fromEntries(
      Seq.from(Object.entries(obj)).filter(([, value]) => {
        switch (typeof value) {
          case 'object':
            return Array.isArray(value) ? value.length > 0 : hasValues(value);

          case 'string':
            return isNonBlank(value);

          case 'undefined':
            return false;

          default:
            return true;
        }
      })
    ) as T,
    hasValues
  );

/**
 * Tests if a given object contains truthy values.
 */
const hasTruthyValues = (obj: Record<string, any>): boolean => {
  for (const key of Object.keys(obj)) {
    if (obj[key]) {
      return true;
    }
  }

  return false;
};
