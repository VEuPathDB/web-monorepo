import React from 'react';
import { useHistory, useRouteMatch } from 'react-router-dom';
import { UpdateButton } from '../../../../../common/components/UpdateButton';

export const EditDatasetButton = (): React.ReactElement => {
  const { path } = useRouteMatch();
  const history = useHistory();

  return (
    <UpdateButton
      buttonText="Edit my dataset"
      onPress={() => history.push({ pathname: path + '/edit' })}
    />
  );
};
