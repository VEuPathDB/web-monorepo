import { useWorkspaceSelector } from '../../common/hooks';
import { RequestStatus } from '../../utils';

export const useSubmitStatus = () =>
  useWorkspaceSelector((it) => it.updateForm?.formSubmission?.status) ??
  RequestStatus.NotStarted;

export const useSubmitState = () =>
  useWorkspaceSelector((it) => it.updateForm?.formSubmission);
