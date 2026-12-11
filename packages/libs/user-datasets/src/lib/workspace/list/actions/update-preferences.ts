import { updateUserPreference } from '@veupathdb/wdk-client/lib/Actions/UserActions';
import { FILTER_BY_PROJECT_PREF } from '../../../public/project-filter';

export const updateProjectFilter = (filterByProject: boolean) =>
  updateUserPreference(
    'global',
    FILTER_BY_PROJECT_PREF,
    JSON.stringify(filterByProject)
  );
