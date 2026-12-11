import {
  BioprojectId,
  Contact,
  DatasetSource,
  DOI,
  FundingAward,
  Hyperlink,
  PartialDatasetType,
  LinkedDataset,
  Organism,
  Publication,
  SampleYearRange,
  Visibility,
} from '../common';
import { OptionalValuePatch, ValuePatch } from './common';

export interface PatchDatasetRequest {
  readonly type?: ValuePatch<PartialDatasetType>;
  readonly visibility?: ValuePatch<Visibility>;
  readonly name?: ValuePatch<string>;
  readonly summary?: ValuePatch<string>;
  readonly description?: OptionalValuePatch<string>;
  readonly publications?: OptionalValuePatch<ReadonlyArray<Publication>>;
  readonly contacts?: OptionalValuePatch<ReadonlyArray<Contact>>;
  readonly projectName?: OptionalValuePatch<string>;
  readonly programName?: OptionalValuePatch<string>;
  readonly linkedDatasets?: OptionalValuePatch<ReadonlyArray<LinkedDataset>>;
  readonly experimentalOrganisms?: OptionalValuePatch<Organism>;
  readonly hostOrganism?: OptionalValuePatch<Organism>;
  readonly studyCharacteristics?: CharacteristicsPatch;
  readonly externalIdentifiers?: ExternalIdentifiersPatch;
  readonly funding?: OptionalValuePatch<ReadonlyArray<FundingAward>>;
  readonly shortAttribution?: OptionalValuePatch<string>;
  readonly daysForApproval?: OptionalValuePatch<number>;
  readonly dataDisclaimer?: OptionalValuePatch<string>;
  readonly datasetSources?: OptionalValuePatch<ReadonlyArray<DatasetSource>>;
}

export interface CharacteristicsPatch {
  readonly studyDesign?: OptionalValuePatch<string>;
  readonly studyType?: OptionalValuePatch<string>;
  readonly countries?: OptionalValuePatch<ReadonlyArray<string>>;
  readonly years?: OptionalValuePatch<SampleYearRange>;
  readonly studySpecies?: OptionalValuePatch<ReadonlyArray<string>>;
  readonly outcomes?: OptionalValuePatch<ReadonlyArray<string>>;
  readonly associatedFactors?: OptionalValuePatch<ReadonlyArray<string>>;
  readonly participantAges?: OptionalValuePatch<string>;
  readonly sampleTypes?: OptionalValuePatch<ReadonlyArray<string>>;
}

export interface ExternalIdentifiersPatch {
  readonly dois?: OptionalValuePatch<ReadonlyArray<DOI>>;
  readonly hyperlinks?: OptionalValuePatch<ReadonlyArray<Hyperlink>>;
  readonly bioprojectIds?: OptionalValuePatch<ReadonlyArray<BioprojectId>>;
}
