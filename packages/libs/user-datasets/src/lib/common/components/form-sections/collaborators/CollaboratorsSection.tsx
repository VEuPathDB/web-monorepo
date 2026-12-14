import { Contact, emptyContact, PartialDatasetPostDetails, Visibilities } from '@veupathdb/vdi-client';
import React, { ReactElement, useCallback } from 'react';
import { isNonEmpty, JsonPathBuilder } from '../../../../utils';
import { Consumer } from '../../../../utils/types';
import { useFormContext } from '../../../forms';
import { AddRowButton, InputBlock } from '../../form-common';
import { ContactBlock } from './ContactBlock';

export type Props = {
  readonly pathBuilder: JsonPathBuilder;
};

export const CollaboratorsSection = ({ pathBuilder: jPath }: Props): ReactElement => {
  const pathBuilder = jPath.append<PartialDatasetPostDetails>('contacts');

  const { metadata: { contacts, visibility }, updateMetadata } = useFormContext();

  const safeContacts = isNonEmpty(contacts)
    ? contacts
    : [emptyContact()];

  const hasPrimary = safeContacts.some((it) => it.isPrimary);

  const setContacts = useCallback<Consumer<ReadonlyArray<Contact>>>(
    (contacts) => updateMetadata({ contacts: contacts }),
    [updateMetadata]
  );

  const onUpdateContact = React.useCallback(
    (contact: Contact, index: number) => {
      if (isNonEmpty(contacts)) {
        const newContacts = scrubContactPrimaries(contacts, contact.isPrimary);
        newContacts[index] = contact;
        setContacts(newContacts);
      } else {
        setContacts([contact]);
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
        isPublic={visibility === Visibilities.Public}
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

const scrubContactPrimaries = (contacts: ReadonlyArray<Contact>, unsetAll: boolean = false): Array<Contact> =>
  unsetAll
    ? contacts.map(it => it.isPrimary ? { ...it, isPrimary: false } : it)
    : [...contacts];
