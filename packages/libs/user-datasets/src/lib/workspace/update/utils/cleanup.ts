import { PartialDatasetPostDetails } from '@veupathdb/vdi-client';
import { isGenomicsProjectId } from '@veupathdb/wdk-client/lib/Utils/ProjectConstants';
import { cleanDatasetDetails, pruneSimpleRecords } from '../../../Service/Datasets/payload-cleanup';
import { ifDefined, Mutable } from '../../../utils';
import { projectId } from '../../../window-context';

export const cleanUpdate = (
  updated: PartialDatasetPostDetails
): PartialDatasetPostDetails => {
  const mutableSubmission: Mutable<PartialDatasetPostDetails> = { ...updated };

  if (!updated.metadataContentFlags?.hasDatasetSources)
    mutableSubmission.datasetSources = undefined;

  if (!updated.metadataContentFlags?.hasDataDisclaimer)
    mutableSubmission.dataDisclaimer = undefined;

  if (!updated.metadataContentFlags?.hasPublications)
    mutableSubmission.publications = undefined;

  if (!updated.metadataContentFlags?.hasOrganismData) {
    if (!isGenomicsProjectId(projectId)) {
      mutableSubmission.experimentalOrganisms = undefined;
    } else {
      mutableSubmission.experimentalOrganisms = ifDefined(
        mutableSubmission.experimentalOrganisms,
        pruneSimpleRecords
      );

      if (mutableSubmission.experimentalOrganisms)
        mutableSubmission.metadataContentFlags = {
          ...(mutableSubmission.metadataContentFlags ?? {}),
          hasOrganismData: true,
        };
    }
  }

  if (!updated.metadataContentFlags?.hasDatasetCharacteristics)
    mutableSubmission.datasetCharacteristics = undefined;

  return cleanDatasetDetails(mutableSubmission);
};
