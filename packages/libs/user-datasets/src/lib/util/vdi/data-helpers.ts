import {
  DatasetDetails,
  DatasetListEntry,
  ListEntryShareUser,
  PartialUser, WdkUserId,
} from '@veupathdb/vdi-client';

type Visible = Pick<DatasetDetails | DatasetListEntry, 'visibility'>;

const isPublic = ({ visibility }: Visible) => visibility === 'public';

type User = PartialUser | ListEntryShareUser;

const userFullName = (user: User): string => {
  if (user.firstName && user.lastName)
    return user.firstName + ' ' + user.lastName;

  if (user.firstName) {
    return user.firstName;
  }

  if (user.lastName) {
    return user.lastName;
  }

  return 'unknown user';
};

type DatasetOwner = Pick<DatasetDetails | DatasetListEntry, 'owner'>;

const userIsOwner = (userId: WdkUserId, { owner }: DatasetOwner): boolean =>
  owner.userId === userId;

export const Datasets = {
  isPublic,
  userFullName,
  userIsOwner,
} as const;