import { PartialSampleYearRange, SampleYearRange } from '@veupathdb/vdi-client';
import { ReactElement, RefObject, useRef } from 'react';
import { JsonPathBuilder } from '../../../../utils';
import { Consumer, Possible } from '../../../../utils/types';
import { LabelInputPair } from '../../form-common';

export type Props = {
  readonly years: Possible<PartialSampleYearRange>;
  readonly setYears: Consumer<PartialSampleYearRange>;
  readonly jsonPath: JsonPathBuilder;
  readonly disabled: boolean;
  readonly required: boolean;
};

export const SampleYears = ({
  years,
  setYears,
  jsonPath,
  disabled,
  required,
}: Props): ReactElement => {
  const safeYears = years ?? {};

  const startField = jsonPath.appendToString<SampleYearRange>('start');
  const endField = jsonPath.appendToString<SampleYearRange>('end');

  const startRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLInputElement>(null);

  const setYear = disabled
    ? () => {}
    : (
        k: keyof SampleYearRange,
        v: string | undefined,
        ref: RefObject<HTMLInputElement>
      ) => {
        ref.current?.classList?.remove('invalid');

        if (!v) {
          const { [k]: ignored, ...trimmed } = safeYears;
          setYears(trimmed);
          return;
        }

        const parsed = parseInt(v);

        if (isNaN(parsed)) {
          const { [k]: ignored, ...trimmed } = safeYears;
          setYears(trimmed);
          return;
        }

        if (parsed < 1500 || parsed > 9999)
          ref.current?.classList?.add('invalid');

        setYears({ ...safeYears, [k]: parsed });
      };

  return (
    <>
      <LabelInputPair
        label="Start Year"
        type="text"
        inputRef={startRef}
        fieldName={startField}
        helpText="Year (YYYY) when data collection was initiated."
        value={safeYears.start?.toString()}
        onChange={(v) => setYear('start', v, startRef)}
        disabled={disabled}
        required={required || !!safeYears.end}
      />

      <LabelInputPair
        label="End Year"
        type="text"
        inputRef={endRef}
        fieldName={endField}
        helpText="Year (YYYY) when data collection was concluded."
        value={safeYears.end?.toString()}
        onChange={(v) => setYear('end', v, endRef)}
        disabled={disabled}
        required={required || !!safeYears.start}
      />
    </>
  );
};
