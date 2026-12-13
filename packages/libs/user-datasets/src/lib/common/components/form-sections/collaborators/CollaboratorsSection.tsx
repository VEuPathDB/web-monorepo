import { Contact, emptyContact, PartialDatasetPostDetails, Visibilities } from '@veupathdb/vdi-client';
import { omit } from 'lodash';
import React, { ReactElement, useCallback } from 'react';
import { isNonEmpty, JsonPathBuilder } from '../../../../utils';
import { Consumer } from '../../../../utils/types';
import { useFormContext } from '../../../forms';
import { AddRowButton, InputBlock } from '../../form-common';
import { ContactBlock } from './ContactBlock';

export type Props = {
  readonly pathBuilder: JsonPathBuilder;
};

export const CollaboratorsSection = (props: Props): ReactElement => {
  const pathBuilder =
    props.pathBuilder.append<PartialDatasetPostDetails>('contacts');

  const { contacts, updateMetadata, isPublic } = useFormContext(
    ({ metadata: { contacts, visibility }, updateMetadata }) => ({
      contacts,
      updateMetadata,
      isPublic: visibility === Visibilities.Public,
    })
  );

  const safeContacts = isNonEmpty(contacts) ? contacts : [emptyContact()];

  const hasPrimary = safeContacts.some((it) => it.isPrimary);

  const setContacts = useCallback<Consumer<ReadonlyArray<Contact>>>(
    (contacts) => updateMetadata({ contacts: contacts }),
    [updateMetadata]
  );

  const onUpdateContact = React.useCallback(
    (contact: Contact, index: number) => {
      if (isNonEmpty(contacts)) {
        const newContacts = scrubContactPrimaries(
          contacts,
          contact.isPrimary === true
        );
        newContacts[index] = scrubContactPrimary(contact);
        setContacts(newContacts);
      } else {
        setContacts([scrubContactPrimary(contact)]);
      }
    },
    [contacts, setContacts]
  );

  const contactBlocks = safeContacts.map((contact, index) => {
    const path = pathBuilder.append(index);

    return (
      <ContactBlock
        key={path.toString()}
        path={path}
        index={index}
        contact={contact}
        updateContact={onUpdateContact}
        isPublic={isPublic}
        primaryExists={hasPrimary}
      />
    );
  });

  return (
    <InputBlock header="Principal Investigators and Collaborators">
      <ol className="multi-input contact-block">{contactBlocks}</ol>

      <div className="field-grid">
        <p className="column-2">
          <AddRowButton
            title="Adds an additional contact entry."
            className="column-2"
            onClick={() => setContacts([...safeContacts, emptyContact()])}
          >
            + Additional contact
          </AddRowButton>
        </p>
      </div>
    </InputBlock>
  );
};

const scrubContactPrimaries = (
  contacts: ReadonlyArray<Contact>,
  unsetAll: boolean = false
): Array<Contact> =>
  unsetAll
    ? contacts.map(({ isPrimary: _, ...contact }) => contact)
    : contacts.map(scrubContactPrimary);

const scrubContactPrimary = (contact: Contact): Contact =>
  contact.isPrimary === true ? contact : omit(contact, 'isPrimary');
