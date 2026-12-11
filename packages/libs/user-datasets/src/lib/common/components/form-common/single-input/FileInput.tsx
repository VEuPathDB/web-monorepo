import React, {
  ChangeEventHandler,
  CSSProperties,
  useCallback,
  useMemo,
} from 'react';
import { ifNotEmpty, ifPresent, Predicate, Runnable } from '../../../../utils';
import { emptyArray } from '../../../../utils/consts';
import { FileRefList, FileRefs } from '../../../../utils/file-refs';
import { BaseProps } from './BaseProps';

export type Props = BaseProps<FileRefList, 'file', HTMLInputElement> & {
  readonly value?: FileRefList;
  readonly buttonText?: string;
  readonly accept?: string;
  readonly multiple?: boolean;
  readonly validator?: Predicate<Props>;
};

export const FileInput = ({
  accept,
  buttonText,
  disabled,
  fieldName,
  inputRef,
  multiple,
  required,
  value,
}: Props): React.ReactElement => {
  const fileName = useMemo(
    () =>
      ifNotEmpty(value, (files) => (
        <span>{files.map((it) => it.name).join(', ')}</span>
      )),
    [value]
  );

  const changeHandler = useCallback<ChangeEventHandler<HTMLInputElement>>(
    ({ target }) =>
      ifPresent(target.files, (files) =>
        Array.from(files!).map(FileRefs.ofFile)
      ) ?? emptyArray(),
    []
  );

  const buttonHandler = useCallback<Runnable>(() => {
    if (!disabled) inputRef!.current?.click();
  }, [disabled, inputRef]);

  const buttonStyle = useMemo<CSSProperties>(
    () => ({
      padding: '8px',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.85 : 1,
    }),
    [disabled]
  );

  return (
    <div className="file-input-button">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        id={fieldName}
        name={fieldName}
        required={required}
        disabled={disabled}
        multiple={multiple}
        onChange={changeHandler}
      />
      <button
        type="button"
        onClick={buttonHandler}
        disabled={disabled}
        style={buttonStyle}
      >
        {buttonText}
      </button>
      {fileName}
    </div>
  );
};
