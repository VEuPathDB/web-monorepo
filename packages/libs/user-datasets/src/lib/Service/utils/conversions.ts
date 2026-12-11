import {
  DatasetDetails,
  PartialDatasetPostDetails,
} from '@veupathdb/vdi-client';

/**
 * "Convert" the response object to by pruning out derived fields returned by
 * VDI that are not parts of the dataset's metadata.
 */
export const convertDetailsToMeta = (meta: DatasetDetails) =>
  // deep copy
  JSON.parse(
    JSON.stringify({
      name: meta.name,
      summary: meta.summary,
      dependencies: meta.dependencies,
      description: meta.description,
      publications: meta.publications,
      visibility: meta.visibility,
      contacts: meta.contacts,
      projectName: meta.projectName,
      programName: meta.programName,
      linkedDatasets: meta.linkedDatasets,
      experimentalOrganisms: meta.experimentalOrganisms,
      hostOrganism: meta.hostOrganism,
      datasetCharacteristics: meta.datasetCharacteristics,
      externalIdentifiers: meta.externalIdentifiers,
      funding: meta.funding,
      shortAttribution: meta.shortAttribution,
      daysForApproval: meta.daysForApproval,
      dataDisclaimer: meta.dataDisclaimer,
      datasetSources: meta.datasetSources,
      metadataContentFlags: meta.metadataContentFlags,
    } as PartialDatasetPostDetails)
  ) as PartialDatasetPostDetails;
