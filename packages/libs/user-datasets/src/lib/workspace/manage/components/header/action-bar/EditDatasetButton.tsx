import React, { useCallback } from 'react';
import { useHistory, useRouteMatch } from 'react-router-dom';
import { UpdateButton } from 'ud-common/components/UpdateButton';
import { Runnable } from 'ud-utils/types';

export const EditDatasetButton = (): React.ReactElement => {
  const { path } = useRouteMatch();
  const history = useHistory();
  const onPress = useCallback<Runnable>(
    () => history.push({ pathname: path + '/edit' }),
    [history, path]
  );

  return (
    <UpdateButton buttonText="Edit my dataset" onPress={onPress} />
  );
};
