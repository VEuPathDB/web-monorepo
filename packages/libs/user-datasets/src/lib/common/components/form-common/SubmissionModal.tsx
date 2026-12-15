import { Modal } from '@veupathdb/coreui';
import { Loading } from '@veupathdb/wdk-client/lib/Components';
import { noop } from 'lodash';
import React, { ReactElement } from 'react';

export interface SubmissionModalProps {
  readonly submitting: boolean;
  readonly uploadProgress: number;
}

export const SubmissionModal = ({
  submitting,
  uploadProgress,
}: SubmissionModalProps): ReactElement => (
  <Modal
    visible={submitting}
    toggleVisible={noop}
    styleOverrides={{
      content: {
        size: {
          height: '100%',
          width: '100%',
        },
        padding: {
          right: 10,
          left: 10,
        },
      },
      size: {
        height: 150,
        width: 'auto',
      },
    }}
  >
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '1em',
        fontSize: '1.5em',
        height: '100%',
      }}
    >
      {uploadProgress && uploadProgress < 100 && (
        <>
          <progress id="file" max="100" value={uploadProgress} />
          <label htmlFor="file">Uploading...</label>
        </>
      )}
      {uploadProgress >= 100 && (
        <>
          <Loading style={{ padding: '1em' }} />
          <span>Waiting on server response...</span>
        </>
      )}
    </div>
  </Modal>
);
