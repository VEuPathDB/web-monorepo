import { literal, TypeOf, union } from 'io-ts';

export const Visibilities = {
  Private: 'private',
  Protected: 'protected',
  Public: 'public',
  Controlled: 'controlled',
} as const;

export type Visibility = TypeOf<typeof datasetVisibility>;
export const datasetVisibility = union([
  literal(Visibilities.Private),
  literal(Visibilities.Protected),
  literal(Visibilities.Public),
  literal(Visibilities.Controlled),
]);

