export function makeClassifier(...classNames: string[]) {
  return (substyle?: string) =>
    classNames
      .map((className) => `${className}${substyle ? '-' + substyle : ''}`)
      .join(' ');
}
