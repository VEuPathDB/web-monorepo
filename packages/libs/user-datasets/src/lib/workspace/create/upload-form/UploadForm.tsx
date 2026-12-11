import { Refresh } from '@material-ui/icons';
import Banner, {
  BannerProps,
} from '@veupathdb/coreui/lib/components/banners/Banner';
import React, {
  ReactElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Link, useRouteMatch } from 'react-router-dom';
import {
  SubmittableState,
  UploadButton,
  UploadErrorBanner,
} from '../../../common/components';
import {
  MetadataSection,
  RootDetailsSection,
} from '../../../common/components/form-sections';
import { useFormContext } from '../../../Common/Forms/DatasetFormContext';
import { DatasetFormProps } from '../../../Common/Forms/DatasetFormProps';
import { isDatasetFormValid } from '../../../Common/Forms/form-validation';
import { JsonPathBuilder, RequestStatus } from '../../../util';
import '../../Common/Forms/DatasetForm.scss';
import { useFormState } from '../hooks';

function InfoBanner(): React.ReactElement {
  const { url: baseUrl } = useRouteMatch();

  const bannerConfig: BannerProps = React.useMemo(
    () => ({
      type: 'info',
      message: (
        <>
          Before uploading your dataset, please be sure your{' '}
          <span style={{ fontWeight: 'bold' }}>files are formatted </span>{' '}
          according to the instructions listed in the{' '}
          <Link
            to={{ pathname: `${baseUrl}/help` }}
            style={{ fontWeight: 'bold' }}
          >
            "My datasets help"
          </Link>{' '}
          tab.
        </>
      ),
    }),
    [baseUrl]
  );

  return <Banner banner={bannerConfig} />;
}

export function UploadForm({
  formConfig,
  openMetaImportModal,
  submit,
}: DatasetFormProps): ReactElement {
  const metaPath = JsonPathBuilder.Root.append('details');

  const [formIsValid, setFormIsValid] = useState<boolean>(true);

  const { submitRequest } = useFormState() ?? {};

  // Determine if the upload form should be submittable, and if not, why not.
  // !! This is intentionally not nested ternaries!  The automated code
  // !! formatting in use by some committers makes nested ternaries
  // !! nearly incomprehensible.
  const uploadSubmittable = useMemo(() => {
    if (!formIsValid) return SubmittableState.Invalid;

    if (submitRequest?.status === RequestStatus.Pending)
      return SubmittableState.InProgress;

    return SubmittableState.Submittable;
  }, [formIsValid, submitRequest?.status]);

  const onSubmit = useCallback(() => {
    submit();
    window.scrollTo(0, 0);
  }, [submit]);

  const { metadata, errors: badUploadState } = useFormContext();

  const uploadSection = useRef<HTMLElement>(null);

  useEffect(
    () =>
      setFormIsValid(isDatasetFormValid(metadata, formConfig, uploadSection)),
    [setFormIsValid, metadata, formConfig]
  );

  return (
    <section id="dataset-upload" ref={uploadSection}>
      <header>
        {badUploadState && <UploadErrorBanner errors={badUploadState} />}

        <div className="title-with-button">
          <h2>{formConfig.verbiage.formTitle}</h2>
          <button
            className="btn btn-info"
            onClick={window.location.reload}
            type="button"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5ch',
            }}
          >
            <Refresh style={{ fontSize: '1.2em' }} />
            Reset
          </button>
        </div>
        <p className="section-description-h2">
          <i>Provide a home for your dataset and start exploring.</i>
        </p>

        {formConfig.dataType.name === 'genelist' ? (
          <p>
            <i>
              (Gene lists user datasets can also be generated from a search
              strategy results section: click on the "Send to" menu near the
              "Download" button, and choose the "My Datasets" option to install
              the gene list in My Datasets.)
            </i>
            <br />
            <br />
          </p>
        ) : null}

        <InfoBanner />
      </header>

      <form>
        <RootDetailsSection
          formConfig={formConfig}
          detailsJsonPath={metaPath}
          contentJsonPath={JsonPathBuilder.Root}
          onSubmit={onSubmit}
          submittable={uploadSubmittable}
          showVisibilities={false}
          showDataInputs={true}
        />

        <MetadataSection
          formConfig={formConfig}
          jsonPath={metaPath}
          openMetaImport={openMetaImportModal}
        />

        <UploadButton onClick={onSubmit} submittable={uploadSubmittable} />
      </form>
    </section>
  );
}
