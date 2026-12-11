import { using } from '../../../utils';
import { TableRow } from './TableRow';

export const filterRows = (
  searchText: string,
  rows: ReadonlyArray<TableRow>
): Array<TableRow> =>
  using(searchText.toLowerCase(), (filter) =>
    rows.filter((row) => rowMatchesFilter(row, filter))
  );

const rowMatchesFilter = (row: TableRow, filter: string): boolean =>
  contains(row.name, filter) ||
  contains(row.summary, filter) ||
  contains(row.datasetId, filter) ||
  contains(row.type.category, filter) ||
  contains(row.ownerName, filter) ||
  contains(row.sharedWith, filter) ||
  row.installTargets.some((it) => contains(it, filter)) ||
  contains(row.type.name, filter) ||
  contains(row.created, filter);

const contains = (haystack: string, needle: string) =>
  haystack.toLowerCase().indexOf(needle) > -1;
