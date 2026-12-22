import * as io from 'io-ts';
import { stringArray } from '../../common/utility-types';
import { serverError } from '../container-core/server-error';
import { simpleError } from '../container-core/simple-errors';

const datasetOrganism = io.type({
  species: io.string,
  strain: io.string,
});

// !! WARNING !! WARNING !! WARNING !! WARNING !! WARNING !! WARNING !!
//
// This type is intentionally separated from everything else in the VDI io-ts
// API definitions!
//
// This type represents the raw `vdi-metadata.json` file contents that are
// stored by the backend.  Overlap with the REST API types is incidental.  The
// REST API types bend and change to fit the needs of the UI and the whims of
// stakeholders.  This root metadata structure is intentionally much more
// difficult and therefor much slower to change.
const datasetMetadata = io.intersection([
  io.type({
    type: io.type({
      name: io.string,
      version: io.string,
    }),
    installTargets: stringArray,

    // !! WARNING !!
    //
    // The 'controlled' visibility value in the dataset get responses IS NOT
    // PART OF THIS ENUM!  'Controlled' is a derived value that is only
    // meaningful to the web client and has no backend impact.  On the backend
    // 'controlled' datasets have the visibility value 'protected'.
    visibility: io.union([
      io.literal('private'),
      io.literal('protected'),
      io.literal('public'),
    ]),

    owner: io.number,
    name: io.string,
    summary: io.string,
    origin: io.string,
    created: io.string,
    daysForApproval: io.number,
  }),
  io.partial({
    description: io.string,
    sourceUrl: io.string,
    dependencies: io.readonlyArray(
      io.type({
        resourceIdentifier: io.string,
        resourceVersion: io.string,
        resourceDisplayName: io.string,
      })
    ),
    publications: io.readonlyArray(
      io.intersection([
        io.type({
          identifier: io.string,
          type: io.union([io.literal('pmid'), io.literal('doi')]),
          citation: io.string,
        }),
        io.partial({
          isPrimary: io.boolean,
        }),
      ]),
    ),
    contacts: io.readonlyArray(
      io.intersection([
        io.type({
          firstName: io.string,
          lastName: io.string,
          isPrimary: io.boolean,
        }),
        io.partial({
          middleName: io.string,
          email: io.string,
          affiliation: io.string,
          country: io.string,
        }),
      ])
    ),
    shortAttribution: io.string,
    projectName: io.string,
    programName: io.string,
    linkedDatasets: io.readonlyArray(
      io.type({
        datasetUri: io.string,
        sharesRecords: io.boolean,
      })
    ),
    experimentalOrganisms: io.readonlyArray(datasetOrganism),
    hostOrganism: datasetOrganism,
    datasetCharacteristics: io.partial({
      studyDesign: io.string,
      studyType: io.string,
      countries: stringArray,
      years: io.type({
        start: io.number,
        end: io.number,
      }),
      studySpecies: stringArray,
      outcomes: stringArray,
      associatedFactors: stringArray,
      participantAges: io.string,
      sampleTypes: stringArray,
    }),
    externalIdentifiers: io.partial({
      dois: io.readonlyArray(
        io.intersection([
          io.type({ doi: io.string }),
          io.partial({ description: io.string }),
        ])
      ),
      hyperlinks: io.readonlyArray(
        io.intersection([
          io.type({ url: io.string }),
          io.partial({ description: io.string }),
        ])
      ),
      bioprojectIds: io.readonlyArray(
        io.intersection([
          io.type({ id: io.string }),
          io.partial({ description: io.string }),
        ])
      ),
    }),
    funding: io.readonlyArray(
      io.type({
        agency: io.string,
        awardNumber: io.string,
      })
    ),
    revisionHistory: io.type({
      originalId: io.string,
      revisions: io.readonlyArray(
        io.type({
          action: io.union([
            io.literal('revise'),
            io.literal('extend'),
            io.literal('create'),
          ]),
          timestamp: io.string,
          revisionId: io.string,
          revisionNote: io.string,
        })
      ),
    }),
    dataDisclaimer: io.string,
    datasetSources: io.readonlyArray(
      io.type({
        url: io.string,
        version: io.string,
      })
    ),
    metadataContentFlags: io.partial({
      hasDatasetCharacteristics: io.union([io.null, io.boolean]),
      hasDatasetSources: io.union([io.null, io.boolean]),
      hasDataDisclaimer: io.union([io.null, io.boolean]),
      hasPublications: io.union([io.null, io.boolean]),
      hasOrganismData: io.union([io.null, io.boolean]),
    }),
  }),
]);

export const getMetadataResponse = io.union([
  simpleError,
  serverError,
  datasetMetadata,
]);
export type DatasetMetadata = io.TypeOf<typeof datasetMetadata>;
export type GetDatasetMetadataResponse = io.TypeOf<typeof getMetadataResponse>;
