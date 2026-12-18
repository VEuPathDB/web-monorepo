import { ReactNode } from 'react';
import { Producer } from '../utils/types';

export type ClientDatasetTypeConfig = {
  /**
   * Data type display name override.  If unset, the `category` value from the
   * VDI service's configuration will be used.
   */
  displayName?: string;

  /**
   * Internal data type name.
   *
   * Used to match the client data type to a data type configured with the VDI
   * service.
   */
  name: string;

  /**
   * Data type version.
   *
   * Used to match the client data type to a data type configured with the VDI
   * service.
   *
   * Data types with matching identifiers, but differing versions are considered
   * distinct data types.
   */
  version: string;

  /**
   * Description of the data type that will be used in datatype selection menus.
   */
  description: string | Producer<ReactNode>;
};
