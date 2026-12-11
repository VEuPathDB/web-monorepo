import React from 'react';

type Value = string | number | Date;

type Props = {
  readonly datetime: Value;
};

export const DateTime = (props: Props) => {
  try {
    const dateObj = new Date(props.datetime);
    const localeString = dateObj.toLocaleString();
    return <div title={localeString}>{localeString}</div>;
  } catch {
    return <div>Unknown</div>;
  }
};
