import { intersection, literal, partial, readonlyArray, string, type, TypeOf, union } from 'io-ts';
import { metaContentFlags } from '../../common/content-flags';
import { completeDatasetType } from '../../common/dataset-type';
import { publicationType } from '../../common/publications';
import { shareOffer } from '../../common/sharing';
import { datasetStatusInfo } from '../../common/status-info';
import { partialUser } from '../../common/user-reference';
import { datasetVisibility } from '../../common/visibility';
import { fileIndex } from '../common/files';
import { datasetMetaBase } from '../common/meta-base';
import { serverError } from '../container-core/server-error';
import { simpleError } from '../container-core/simple-errors';

export const RelationTypes = {
  Publication: 'publication',
  ProgramName: 'program-name',
  ProjectName: 'project-name',
} as const;

export type RelationType = typeof RelationTypes[keyof typeof RelationTypes];

const datasetRelation = union([
  type({
    relationType: literal(RelationTypes.Publication),
    identifier: string,
    type: publicationType,
  }),

  type({
    relationType: union([
      literal(RelationTypes.ProgramName),
      literal(RelationTypes.ProjectName),
    ]),
  }),
]);

const relatedDatasetInfo = type({
  datasetId: string,
  type: completeDatasetType,
  name: string,
  summary: string,
  created: string,
  relatedBy: datasetRelation,
});

const datasetRevisionAction = union([
  literal('create'),
  literal('extend'),
  literal('revise'),
]);

const datasetRevision = type({
  action: datasetRevisionAction,
  timestamp: string,
  revisionId: string,
  revisionNote: string,
  fileListUrl: string,
});

const revisionHistory = type({
  originalId: string,
  revisions: readonlyArray(datasetRevision),
});

export type DatasetDetails = TypeOf<typeof datasetDetails>;
const datasetDetails = intersection([
  datasetMetaBase,
  type({
    datasetId: string,
    type: completeDatasetType,
    visibility: datasetVisibility,
    owner: partialUser,
    created: string,
    shortName: string,
    status: datasetStatusInfo,
    files: fileIndex,
    metadataContentFlags: metaContentFlags,
  }),
  partial({
    sourceUrl: string,
    revisionHistory: revisionHistory,
    relatedDatasets: readonlyArray(relatedDatasetInfo),
    shares: readonlyArray(shareOffer),
  }),
]);

export const getDatasetResponse = union([
  simpleError,
  serverError,
  datasetDetails,
]);

export type GetDatasetResponse = TypeOf<typeof getDatasetResponse>;
