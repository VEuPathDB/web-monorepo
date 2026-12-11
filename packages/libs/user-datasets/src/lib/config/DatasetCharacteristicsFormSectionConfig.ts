import { StudyDesignOption } from './StudyDesignOption';

export type DatasetCharacteristicsFormSectionConfig = {
  readonly enable: boolean;
  readonly studyDesignVocab: ReadonlyArray<StudyDesignOption>;
};
