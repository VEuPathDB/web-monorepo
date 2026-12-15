import React, { ComponentType, useMemo } from 'react';
import {
  AttributeValue,
  TableField,
  TableValue,
} from '@veupathdb/wdk-client/lib/Utils/WdkModel';

type Row = Record<string, AttributeValue>;

interface Props {
  value: TableValue;
  table: TableField;
  DefaultComponent: ComponentType<Record<string, unknown>>;
  [key: string]: unknown;
}

// The WDK table is key-value: one row per (dataset, variable), with the dataset
// columns repeated on every row. These columns describe a single variable and
// are shown in the child row rather than the parent row.
const VARIABLE_COLUMNS = ['variable_display_name', 'value'];
const HIDDEN_COLUMNS = ['project_id'];

function text(v: AttributeValue | undefined): string {
  if (v == null) return '';
  return typeof v === 'string' ? v : v.displayText ?? '';
}

/**
 * Parent rows: one per dataset. Expanding a row lists that dataset's
 * variables and their values for this gene.
 */
export function UserDatasetsPhenotypeTable(props: Props) {
  const { value, table, DefaultComponent } = props;

  const datasetRows = useMemo(() => {
    const seen = new Set<string>();
    return value.filter((row) => {
      const id = text(row.dataset_id);
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }, [value]);

  const tableWithoutVariableColumns = useMemo(
    () => ({
      ...table,
      attributes: table.attributes.map((attr) =>
        [...VARIABLE_COLUMNS, ...HIDDEN_COLUMNS].includes(attr.name)
          ? { ...attr, isDisplayable: false }
          : attr
      ),
    }),
    [table]
  );

  // Memoized so the component identity is stable and expanded rows don't remount.
  const ChildRow = useMemo(
    () =>
      function PhenotypeVariablesChildRow(childProps: { rowData: Row }) {
        const datasetId = text(childProps.rowData.dataset_id);
        const variables = value.filter(
          (row) => text(row.dataset_id) === datasetId
        );
        return (
          <table className="wdk-DataTable">
            <thead>
              <tr>
                <th>Variable</th>
                <th>Value</th>
              </tr>
            </thead>
            <tbody>
              {variables.map((row, i) => (
                <tr key={i}>
                  <td>{text(row.variable_display_name)}</td>
                  <td>{text(row.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      },
    [value]
  );

  return (
    <DefaultComponent
      {...props}
      value={datasetRows}
      table={tableWithoutVariableColumns}
      childRow={ChildRow}
    />
  );
}
