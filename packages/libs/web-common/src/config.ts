// __SITE_CONFIG__ is defined in siteConfig.js.j2

declare global {
  interface Window {
    __SITE_CONFIG__: { [K in string]?: string };
  }
}

if (window.__SITE_CONFIG__ == null) {
  throw new Error('`window.__SITE_CONFIG__` must be defined.');
}

export const {
  requireLogin = false,
  rootUrl = '',
  rootElement = '',
  endpoint = '',
  projectId = '',
  projectName = '',
  webAppUrl = '',
  facebookUrl = '',
  twitterUrl = '',
  twitterUrl2 = '',
  youtubeUrl = '',
  redditUrl = '',
  linkedinUrl = '',
  vimeoUrl = '',
  blueskyUrl = '',
  discordUrl = '',
  communitySite = '',
  siteSearchServiceUrl = '',
  retainContainerContent = false,
  useEda = false,
  edaServiceUrl = '',
  edaSingleAppMode = undefined,
  useUserDatasetsWorkspace = false,
  datasetImportUrl = '',
  showUnreleasedData = false,
  vdiServiceUrl = '',
  communityDatasetsEnabled = false,
  aiExpressionQualtricsId = '',
  showSubscriptionProds = false,
  allowAiAssistedCommentCreation = true,
  strategistUrl = '',
} = window.__SITE_CONFIG__;

export const edaExampleAnalysesAuthors = !window.__SITE_CONFIG__
  .edaExampleAnalysesAuthor
  ? undefined
  : window.__SITE_CONFIG__.edaExampleAnalysesAuthor
      .split(/\s*,\s*/)
      .map((stringVal) => parseInt(stringVal, 10))
      .filter((numberVal) => Number.isInteger(numberVal));

// Comma-separated list of upload type names (keys of implementedUploadTypes
// in user-dataset-upload-config.tsx) to offer on this site. Unset means
// offer all implemented types.
export const userDatasetsUploadTypes = !window.__SITE_CONFIG__
  .userDatasetsUploadTypes
  ? undefined
  : window.__SITE_CONFIG__.userDatasetsUploadTypes
      .split(/\s*,\s*/)
      .filter((typeName) => typeName !== '');
