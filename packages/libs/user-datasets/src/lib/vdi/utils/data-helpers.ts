import {
  DatasetDetails,
  DatasetListEntry,
  ListEntryShareUser,
  PartialUser,
} from '@veupathdb/vdi-client';

type Visible = Pick<DatasetDetails | DatasetListEntry, 'visibility'>;

export const isPublic = ({ visibility }: Visible) => visibility === 'public';

type User = PartialUser | ListEntryShareUser;

export const userFullName = (user: User): string => {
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

export const userIsOwner = (
  userId: number,
  { owner }: DatasetDetails | DatasetListEntry
): boolean => owner.userId === userId;
