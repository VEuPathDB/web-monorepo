import {
  DatasetId,
  DatasetMetadata,
  isVdiError,
  PartialDatasetPostDetails,
} from '@veupathdb/vdi-client';
import React, {
  JSXElementConstructor,
  ReactElement,
  useCallback,
  useState,
} from 'react';
import { SubmissionModal } from '../../common/components';
import { Consumer, Func, ifDefined, Nullable, RequestStatus } from '../../util';
import { MetadataImportModalController } from '../../workspace/update/MetaImportModal';
import { useWorkspaceContext } from '../../workspace/WorkspaceContext';
import { DatasetFormConfig } from '../config';
import { DatasetFormContext, FormContextProvider } from './DatasetFormContext';
import { DatasetFormProps } from './DatasetFormProps';

export type FormControllerProps<P extends DatasetFormProps = DatasetFormProps> =
  {
    readonly context: DatasetFormContext;
    readonly form: JSXElementConstructor<P>;
    readonly formConfig: DatasetFormConfig;
    readonly propFactory: Func<DatasetFormProps, P>;
    readonly submissionProgress: number;
    readonly submissionStatus: RequestStatus;
  };

export const DatasetFormController = <P extends DatasetFormProps>({
  context,
  form: Form,
  formConfig,
  propFactory,
  submissionProgress,
  submissionStatus,
}: FormControllerProps<P>): ReactElement => {
  const {
    vdi: { client: service },
  } = useWorkspaceContext();

  // region Dataset Selection Modal

  const [isDatasetSelectionVisible, setDatasetSelectionVisible] =
    useState<boolean>(false);

  const fetchDatasetMetadata = useCallback(
    (id: DatasetId) =>
      ifDefined(service, async (vdi) => {
        const res = await vdi.getDatasetMetaFile(id, false);

        if (isVdiError(res)) {
          throw new Error(
            `failed to fetch dataset ${id}: ${res.status} ${res.message ?? ''}`
          );
        }

        context.updateMetadata(applyMetadata(context.metadata ?? {}, res));
      }),
    // the vdi instance itself doesn't matter as long as it exists
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [service != null, context.metadata]
  );

  // endregion Dataset Selection Modal

  const formProps = propFactory({
    formConfig,
    submit: notImplemented,
    openMetaImportModal: () => setDatasetSelectionVisible(true),
  });

  return (
    <div className="stack">
      <FormContextProvider value={context}>
        <Form {...formProps} />
      </FormContextProvider>

      <MetadataImportModalController
        isVisible={isDatasetSelectionVisible}
        hideModal={() => setDatasetSelectionVisible(false)}
        onDatasetSelect={fetchDatasetMetadata}
      />

      <SubmissionModal
        submitting={submissionStatus === RequestStatus.Pending}
        uploadProgress={submissionProgress}
      />
    </div>
  );
};

function notImplemented() {
  throw new Error('form submission not implemented');
}

function setMetadata<K extends keyof PartialDatasetPostDetails>(
  obj: any,
  key: K,
  value: PartialDatasetPostDetails[K]
) {
  obj[key] = value;
}

function applyMetadata(
  formMeta: Nullable<PartialDatasetPostDetails>,
  rawMeta: DatasetMetadata
): PartialDatasetPostDetails {
  const out: Record<string, any> & {
    set?<K extends keyof PartialDatasetPostDetails>(
      key: K,
      value: PartialDatasetPostDetails[K]
    ): void;
  } = { ...(formMeta ?? {}) };

  setMetadata(out, 'description', rawMeta.description);
  setMetadata(out, 'publications', rawMeta.publications);
  setMetadata(out, 'contacts', rawMeta.contacts);
  setMetadata(out, 'shortAttribution', rawMeta.shortAttribution);
  setMetadata(out, 'projectName', rawMeta.projectName);
  setMetadata(out, 'programName', rawMeta.programName);
  setMetadata(out, 'linkedDatasets', rawMeta.linkedDatasets);
  setMetadata(out, 'experimentalOrganisms', rawMeta.experimentalOrganisms);
  setMetadata(out, 'hostOrganism', rawMeta.hostOrganism);
  setMetadata(out, 'datasetCharacteristics', rawMeta.datasetCharacteristics);
  setMetadata(out, 'externalIdentifiers', rawMeta.externalIdentifiers);
  setMetadata(out, 'funding', rawMeta.funding);
  setMetadata(out, 'dataDisclaimer', rawMeta.dataDisclaimer);
  setMetadata(out, 'datasetSources', rawMeta.datasetSources);
  setMetadata(
    out,
    'metadataContentFlags',
    ifDefined(rawMeta.metadataContentFlags, (it) => ({
      hasDatasetCharacteristics: it.hasDatasetCharacteristics ?? undefined,
      hasDatasetSources: it.hasDatasetSources ?? undefined,
      hasDataDisclaimer: it.hasDataDisclaimer ?? undefined,
      hasOrganismData: it.hasOrganismData ?? undefined,
      hasPublications: it.hasPublications ?? undefined,
    }))
  );

  return out as PartialDatasetPostDetails;
}
