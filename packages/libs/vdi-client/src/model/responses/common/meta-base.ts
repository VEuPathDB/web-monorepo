import { intersection, number, partial, readonlyArray, string, type, TypeOf } from 'io-ts';
import { datasetCharacteristics } from '../../common/characteristics';
import { contact } from '../../common/contact';
import { datasetDependency } from '../../common/dependency';
import { externalIdentifiers } from '../../common/external-identifiers';
import { fundingAward } from '../../common/funding';
import { linkedDataset } from '../../common/linked-dataset';
import { organism } from '../../common/organism';
import { datasetPublication } from '../../common/publications';
import { datasetSource } from '../../common/sources';
import { stringArray } from '../../common/utility-types';

export type DatasetMetaBase = TypeOf<typeof datasetMetaBase>;
export const datasetMetaBase = intersection([
  type({
    installTargets: stringArray,
    name: string,
    summary: string,
    origin: string,
    dependencies: readonlyArray(datasetDependency),
  }),
  partial({
    description: string,
    publications: readonlyArray(datasetPublication),
    contacts: readonlyArray(contact),
    projectName: string,
    programName: string,
    linkedDatasets: readonlyArray(linkedDataset),
    experimentalOrganisms: readonlyArray(organism),
    hostOrganism: organism,
    datasetCharacteristics: datasetCharacteristics,
    externalIdentifiers: externalIdentifiers,
    funding: readonlyArray(fundingAward),
    shortAttribution: string,
    daysForApproval: number,
    dataDisclaimer: string,
    datasetSources: readonlyArray(datasetSource),
  }),
]);
