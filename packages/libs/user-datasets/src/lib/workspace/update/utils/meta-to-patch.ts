import {
  CharacteristicsPatch,
  ExternalIdentifiersPatch,
  OptionalValuePatch,
  PartialDatasetPostDetails,
  PatchDatasetRequest,
} from '@veupathdb/vdi-client';
import { isEmpty, isEqual } from 'lodash';
import { Nullable, ReadonlyRecord } from '../../../utils/types';

type PatchValue =
  | OptionalValuePatch<any>
  | CharacteristicsPatch
  | ExternalIdentifiersPatch;

/**
 * Dataset metadata properties that cannot be modified.  The VDI service will
 * reject requests to patch these properties.
 */
const ImmutableProperties: ReadonlyArray<keyof PartialDatasetPostDetails> = [
  'installTargets', // would require a data reinstall
  'origin', // the original source of the dataset doesn't change
  'dependencies', // would require a data reinstall
];

export const convertMetaToPatch = (
  original: PartialDatasetPostDetails,
  updated: PartialDatasetPostDetails
): Nullable<PatchDatasetRequest> => {
  const patchBody: Record<string, PatchValue> = {};

  for (const key of diffKeys(original, updated)) {
    let patch: PatchValue | null = null;

    // complex types
    // noinspection JSUnreachableSwitchBranches - some branches hidden by io-ts
    switch (key) {
      // simple structs and arrays of simple structs
      case 'contacts':
      case 'datasetSources':
      case 'funding':
      case 'linkedDatasets':
      case 'publications':
      case 'experimentalOrganisms':
      case 'hostOrganism':
        patch = isEqual(original[key], updated[key])
          ? null
          : { value: updated[key] ?? null };
        break;

      // complex properties with dedicated subtypes
      case 'externalIdentifiers':
      case 'datasetCharacteristics':
      case 'metadataContentFlags':
        patch = objectPropertyDiff(original[key], updated[key]);
        break;

      // simple values
      default:
        patch = isEqual(original[key], updated[key])
          ? null
          : { value: updated[key] ?? null };
        break;
    }

    // Don't try and patch immutable properties, in the off chance they make it
    // this far due to copying from api responses.
    if (ImmutableProperties.includes(key)) {
      continue;
    }

    if (patch != null) patchBody[key as string] = patch;
  }

  return isEmpty(patchBody) ? null : patchBody;
};

const objectPropertyDiff = (
  oldVal?: object,
  newVal?: object
): Nullable<ReadonlyRecord<string, OptionalValuePatch<any>>> => {
  const out: Record<string, OptionalValuePatch<any>> = {};

  for (const key of diffKeys(oldVal ?? {}, newVal ?? {})) {
    if (!isEqual(oldVal?.[key], newVal?.[key]))
      out[key] = { value: newVal?.[key] ?? null };
  }

  return isEmpty(out) ? null : out;
};

const diffKeys = <T extends object>(a: T, b: T): Iterable<keyof T> =>
  new Set([...typedKeys(a), ...typedKeys(b)]);

const typedKeys = <T extends object>(obj: T): ReadonlyArray<keyof T> =>
  Object.keys(obj) as Array<keyof T>;
