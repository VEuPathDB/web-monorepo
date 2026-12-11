import { string, type, TypeOf } from 'io-ts';

export type Organism = TypeOf<typeof organism>;
export const organism = type({
  species: string,
  strain: string,
});

export const emptyOrganism = (): Organism => ({
  species: '',
  strain: '',
});