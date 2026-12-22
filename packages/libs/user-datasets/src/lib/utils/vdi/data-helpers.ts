import { ListEntryShareUser, PartialUser } from '@veupathdb/vdi-client';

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
