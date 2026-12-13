import { MesaSortObject } from '@veupathdb/coreui/lib/components/Mesa/types';
import Lodash from 'lodash';
import { Func, Optional } from '../../../utils/types';
import { TableRow } from './TableRow';

export const sortRows = (
  sort: Optional<MesaSortObject<keyof TableRow>>,
  rows: ReadonlyArray<TableRow>
): Array<TableRow> => {
  if (!sort) {
    return [...rows];
  }

  const sorted = Lodash.sortBy(rows, getColumnSortValueMapper(sort.columnKey));

  return sort.direction === 'asc' ? sorted : Lodash.reverse(sorted);
};

const getColumnSortValueMapper = (
  key: keyof TableRow
): Func<TableRow, TableRow[typeof key]> => {
  switch (key) {
    case 'type':
      return ({ type }) => type.category.toLowerCase();

    case 'installTargets':
      return ({ installTargets }) => installTargets[0].toLowerCase();

    case 'sharedWith':
      return ({ sharedWith }): string =>
        sharedWith.length > 0 ? sharedWith : '\uFFFF';

    default:
      return (row) => {
        const it = row[key];

        if (it === null || it === undefined || it === '') {
          return '\uFFFF';
        }

        switch (typeof it) {
          case 'string':
            return it;
          case 'number':
            return it;
          default:
            return String(it);
        }
      };
  }
};
