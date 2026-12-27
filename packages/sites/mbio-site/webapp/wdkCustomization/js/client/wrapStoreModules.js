import { compose, curryN, identity, update } from 'lodash/fp';

import { useUserDatasetsWorkspace } from '@veupathdb/web-common/lib/config';

import { wrapStoreModules as addUserDatasetStoreModules } from '@veupathdb/user-datasets/lib/StoreModules';

/** Compose reducer functions from right to left */
const composeReducers =
  (...reducers) =>
  (state, action) =>
    reducers.reduceRight((state, reducer) => reducer(state, action), state);

const composeReducerWith = curryN(2, composeReducers);

export default compose(
  useUserDatasetsWorkspace ? addUserDatasetStoreModules : identity,
  update(
    'studies.reduce',
    composeReducerWith(applyCustomDisplayNameToStudySearches)
  )
);

function applyCustomDisplayNameToStudySearches(studies) {
  return {
    ...studies,
    entities:
      studies.entities &&
      studies.entities.map((study) => ({
        ...study,
        searches: study.searches.map((search) => ({
          ...search,
          displayName: search.icon.toLowerCase().includes('details')
            ? 'Sample Details'
            : 'Taxon Abundance',
        })),
      })),
  };
}
