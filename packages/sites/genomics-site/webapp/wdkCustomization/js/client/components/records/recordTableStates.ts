import {
  DEFAULT_TABLE_STATE,
  TableState,
} from '@veupathdb/wdk-client/lib/StoreModules/RecordStoreModule';

/**
 * Record tables whose rows should all start collapsed, rather than having
 * WDK's default of the first row expanded.
 */
const tablesWithNoRowsExpandedByDefault = new Set(['ExpressionGraphs']);

const NO_ROWS_EXPANDED_TABLE_STATE: TableState = {
  ...DEFAULT_TABLE_STATE,
  expandedRows: [],
};

/**
 * The table state to use for a record table that has none stored yet
 * (i.e., the user hasn't interacted with it).
 */
export function getDefaultTableState(tableName: string): TableState {
  return tablesWithNoRowsExpandedByDefault.has(tableName)
    ? NO_ROWS_EXPANDED_TABLE_STATE
    : DEFAULT_TABLE_STATE;
}
