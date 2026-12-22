import {
  Contact,
  DatasetCharacteristics,
  DatasetDependency,
  DatasetSource,
  ExternalIdentifiers,
  FundingAward,
  PartialDatasetType,
  LinkedDataset,
  MetadataContentFlags,
  Organism,
  PartialCharacteristics,
  PartialLinkedDataset,
  Publication,
  Visibility,
} from '../common';

type BaseFields = {
  readonly contacts?: ReadonlyArray<Contact>;
  readonly dataDisclaimer?: string;
  readonly datasetSources?: ReadonlyArray<DatasetSource>;
  readonly daysForApproval?: number;
  readonly dependencies?: ReadonlyArray<DatasetDependency>;
  readonly description?: string;
  readonly experimentalOrganisms?: ReadonlyArray<Organism>;
  readonly externalIdentifiers?: ExternalIdentifiers;
  readonly funding?: ReadonlyArray<FundingAward>;
  readonly hostOrganism?: Organism;
  readonly installTargets: ReadonlyArray<string>;
  readonly metadataContentFlags?: MetadataContentFlags;
  readonly name: string;
  readonly origin: string;
  readonly programName?: string;
  readonly projectName?: string;
  readonly publications?: ReadonlyArray<Publication>;
  readonly shortAttribution?: string;
  readonly summary: string;
  readonly type?: PartialDatasetType;
  readonly visibility?: Visibility;
};

export const PostRequestFields = {
  Metadata: 'details',
  DataSourceUrl: 'url',
  DataFiles: 'dataFile',
  DataPropsFiles: 'dataPropertiesFile',
  DocumentFile: 'docFile',
} as const;

export type PostRequestField = typeof PostRequestFields[keyof typeof PostRequestFields];

export type PostDatasetRequest = {
  readonly metadata: PostDatasetDetails;
  readonly variablePropertiesFiles?: ReadonlyArray<File>;
  readonly documentFiles?: ReadonlyArray<File>;
} & (
  | { readonly dataUrl: string; }
  | { readonly dataFiles: ReadonlyArray<File>; }
  );

export type PostDatasetDetails = BaseFields & {
  readonly linkedDatasets?: ReadonlyArray<LinkedDataset>;
  readonly datasetCharacteristics?: DatasetCharacteristics;
};

export type PartialDatasetPostDetails = Partial<BaseFields> & {
  readonly linkedDatasets?: ReadonlyArray<PartialLinkedDataset>;
  readonly datasetCharacteristics?: PartialCharacteristics;
};
