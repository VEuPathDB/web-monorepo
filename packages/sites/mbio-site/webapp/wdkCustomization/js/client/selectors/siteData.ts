/** Studies loaded into the store by the web-common Header */
export const getStaticSiteData = (state: { studies: unknown }) => ({
  studies: state.studies,
});
