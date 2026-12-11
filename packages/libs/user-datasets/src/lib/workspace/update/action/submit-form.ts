import {
  DatasetId,
  PatchDatasetRequest,
  ServiceError,
  VdiClient,
} from '@veupathdb/vdi-client';
import { ActionThunk } from '@veupathdb/wdk-client/lib/Core/WdkMiddleware';
import {
  InferAction,
  makeActionCreator,
} from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { Seq } from '@veupathdb/wdk-client/lib/Utils/IterableUtils';
import { toUnion, tryCatch } from 'fp-ts/TaskEither';
import { identity, isEmpty } from 'lodash';
import * as Redux from 'redux';
import {
  AsyncFunc,
  AsyncProducer,
  FileRef,
  FileRefList,
  FileRefs,
  ifNotEmpty,
  ifPresent,
  isNonEmpty,
  Nullable,
  RequestStatus,
  States,
  wrapError,
} from '../../../util';
import { vdiThunk } from '../../../vdi';

export type State = {
  readonly status: RequestStatus;
  readonly patchError?: ServiceError | Error;
  readonly deleteErrors?: ReadonlyArray<ServiceError | Error>;
  readonly putErrors?: ReadonlyArray<ServiceError | Error>;
};

export const Action = makeActionCreator(
  'ud/update/submit-form',
  identity<State>
);

type ActionType = InferAction<typeof Action>;

type Context = {
  readonly vdi: VdiClient;
  readonly datasetId: DatasetId;
  readonly safeExec: AsyncFunc<
    AsyncProducer<any | ServiceError>,
    undefined | Error | ServiceError
  >;
};

export const submitForm = (
  datasetId: DatasetId,
  patch: PatchDatasetRequest,
  oldFiles: FileRefList,
  newFiles: FileRefList
): Array<Redux.Action | ActionThunk<ActionType>> => [
  Action(States.Pending),
  vdiThunk(async (vdi) => {
    const context: Context = {
      vdi,
      datasetId,
      safeExec: (fn) => toUnion(tryCatch(fn, wrapError))(),
    };

    let error = await submitPatch(context, patch);
    if (error != null) return error;

    // If there are no new files to upload, then we're done.
    if (isEmpty(newFiles)) return Action(States.Success);

    // If there are new files to upload AND there are also old files, attempt
    // to delete any old dataset files having a name collision with one of the
    // new dataset files.
    //
    // epharper 2026-12-10: refactoring this logic from the old submit function,
    //   I do not remember why the deletes are done instead of relying on the
    //   PUT operation to replace the files 🤔
    if (isNonEmpty(oldFiles)) {
      const newNames = newFiles.map((it) => it.name);

      error =
        (await ifNotEmpty(
          Seq.from(oldFiles)
            .map((it) => it.name)
            .filter((it) => !newNames.includes(it)),
          (targets) => submitVarPropsDeletes(context, targets)
        )) ?? null;

      if (error != null) return error;
    }

    error = await submitNewVarPropsFiles(context, Seq.from(newFiles));

    return error == null ? Action(States.Success) : error;
  }),
];

const submitPatch = async (
  ctx: Context,
  request: PatchDatasetRequest
): Promise<Nullable<ActionType>> =>
  ifPresent(
    await ctx.safeExec(() => ctx.vdi.patchDataset(ctx.datasetId, request)),
    (it) => Action({ status: RequestStatus.Error, patchError: it })
  ) ?? null;

const submitVarPropsDeletes = async (
  ctx: Context,
  targets: Iterable<string>
): Promise<Nullable<ActionType>> => {
  const errors: Array<ServiceError | Error> = [];

  for (const fileName of targets) {
    ifPresent(
      await ctx.safeExec(() =>
        ctx.vdi.deleteVariablePropertiesFile(ctx.datasetId, fileName)
      ),
      (it) => errors.push(it)
    );
  }

  return isEmpty(errors)
    ? null
    : Action({ status: RequestStatus.Error, deleteErrors: errors });
};

const submitNewVarPropsFiles = async (
  ctx: Context,
  newFiles: Seq<FileRef>
): Promise<Nullable<ActionType>> => {
  const seq = newFiles
    .filter(FileRefs.isNew)
    .map(FileRefs.toFile)
    .map((file) =>
      ctx.safeExec(() => ctx.vdi.putVariablePropertiesFile(ctx.datasetId, file))
    );

  const errors: Array<ServiceError | Error> = [];

  for (const promise of seq) {
    ifPresent(await promise, (res) => errors.push(res));
  }

  return isEmpty(errors)
    ? null
    : Action({ status: RequestStatus.Error, putErrors: errors });
};
