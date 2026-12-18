import { DatasetId, DatasetType } from '@veupathdb/vdi-client';
import Link from '@veupathdb/wdk-client/lib/Components/Link';
import { Question } from '@veupathdb/wdk-client/lib/Utils/WdkModel';
import { isEmpty, isEqual } from 'lodash';
import React, { ReactElement } from 'react';
import { useSelector } from 'react-redux';
import { Possible } from 'ud-utils/types';
import { diyUserDatasetIdToWdkRecordId } from '../../../../../public';
import { datasetDetailSelector, Selector } from '../../../redux';
import { Attribute } from './Attribute';

export type Props = {
  readonly datasetId: DatasetId;
  readonly questions: Possible<ReadonlyArray<Question>>;
};

const selector: Selector<DatasetType> = state => datasetDetailSelector(state)?.type;

export const AvailableSearches = ({
  datasetId,
  questions,
}: Props): ReactElement => {
  const datasetType = useSelector(selector, isEqual)!;

  return isEmpty(questions)
    ? <></>
    : (
      <Attribute label="Available searches">
        <ul>
          {questions!.map((it) => (
            <AvailableSearch
              key={it.fullName}
              datasetId={datasetId}
              datasetType={datasetType}
              question={it}
            />
          ))}
        </ul>
      </Attribute>
    );
};

// Individual List Item

type AvailableSearchProps = {
  readonly datasetId: DatasetId;
  readonly datasetType: DatasetType;
  readonly question: Question;
};

const AvailableSearch = ({
  datasetId,
  datasetType,
  question: { displayName, outputRecordClassName, paramNames, urlSegment },
}: AvailableSearchProps): ReactElement => {
  let url = `/search/${outputRecordClassName}/${urlSegment}`;

  const ps = paramNames.filter((it) => it.match(/ataset/));

  if (ps.length === 1) {
    url += `?param.${ps[0]}=`;

    url += ps[0] === 'eda_dataset_id'
      ? diyUserDatasetIdToWdkRecordId(datasetId)
      : datasetId;

    if (datasetType.name === 'genelist') {
      url += '&autoRun';
    }
  }

  return (
    <li>
      <Link to={url}>{displayName}</Link>
    </li>
  );
};
