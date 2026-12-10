import {
  DEFAULT_TABLE_STATE,
  TableState,
} from '@veupathdb/wdk-client/lib/StoreModules/RecordStoreModule';

const NO_ROWS_EXPANDED_TABLE_STATE: TableState = {
  ...DEFAULT_TABLE_STATE,
  expandedRows: [],
};

const FIRST_ROW_EXPANDED_TABLE_STATE: TableState = {
  ...DEFAULT_TABLE_STATE,
  expandedRows: [0],
};

/**
 * The table state to use for a record table that has none stored yet
 * (i.e., the user hasn't interacted with it).
 *
 * A table with exactly one row starts with that row expanded; any other
 * table (including one whose rows haven't loaded yet) starts with all rows
 * collapsed. This replaces WDK's default of always expanding the first row.
 */
export function getDefaultTableState(rowCount: number | undefined): TableState {
  return rowCount === 1
    ? FIRST_ROW_EXPANDED_TABLE_STATE
    : NO_ROWS_EXPANDED_TABLE_STATE;
}
