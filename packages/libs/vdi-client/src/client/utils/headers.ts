import { VdiContext } from '../context';
import { v4 as uuid } from 'uuid';
import { apply } from './ergo';

export const Headers = {
  Authorization: 'Authorization',
  ContentType: 'Content-Type',
  TraceID: 'traceid',

  forRead: (ctx: VdiContext): Record<string, string> => ({
    [Headers.TraceID]: uuid(),
    [Headers.Authorization]: 'Bearer ' + ctx.authorization,
  }),

  forWriteJson: (ctx: VdiContext) => apply(
    Headers.forRead(ctx),
    it => { it[Headers.ContentType] = 'application/json' },
  ),

  forWriteBinary: (ctx: VdiContext) => apply(
    Headers.forRead(ctx),
    it => { it[Headers.ContentType] = 'application/octet-stream' },
  ),
} as const;