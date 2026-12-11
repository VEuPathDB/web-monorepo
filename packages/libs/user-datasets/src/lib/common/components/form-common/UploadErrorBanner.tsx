import Banner from '@veupathdb/coreui/lib/components/banners/Banner';
import { ValidationInfo } from '@veupathdb/vdi-client';
import React, { ReactElement, ReactNode } from 'react';
import {
  DatasetFormError,
  FormErrors,
  FormErrorType,
} from '../../../Common/Forms/DatasetFormContext';
import { Possible } from '../../../util';

export type Props = {
  readonly errors: Possible<ReadonlyArray<DatasetFormError>>;
};

export const UploadErrorBanner = (props: Props): ReactElement => {
  if (!props.errors) return <></>;

  const lines: Array<ReactElement> = [];

  let index = 0;
  for (const entry of props.errors) {
    if (FormErrors.isUserError(entry)) {
      if (Array.isArray(entry.errors)) {
        for (const error of entry.errors) {
          lines.push(
            <BannerLine
              key={index++}
              status={FormErrorType.UserError}
              error={error}
            />
          );
        }
      } else {
        lines.push(
          <BannerLine
            key={index++}
            status={FormErrorType.UserError}
            errors={entry.errors as ValidationInfo}
          />
        );
      }
    } else {
      for (const error of entry.errors) {
        lines.push(
          <BannerLine
            key={index++}
            status={FormErrorType.ApplicationError}
            error={error}
          />
        );
      }
    }
  }

  return <>{lines}</>;
};

type BannerProps =
  | {
      readonly status: FormErrorType.ApplicationError;
      readonly error: string;
    }
  | {
      readonly status: FormErrorType.UserError;
      readonly error: string;
    }
  | {
      readonly status: FormErrorType.UserError;
      readonly errors: ValidationInfo;
    };

function BannerLine(props: BannerProps): React.ReactElement {
  const message = (
    <div style={{ lineHeight: 1.5 }}>
      <span>Could not upload dataset:&nbsp;</span>
      {makeMessage(props)}
    </div>
  );

  return <Banner banner={{ type: 'error', message }} />;
}

function makeMessage(props: BannerProps): ReactElement {
  if (props.status === FormErrorType.ApplicationError)
    return <span className="upload-error error-500">{props.error}</span>;

  if ('error' in props) {
    return <span className="upload-error error-400">{props.error}</span>;
  }

  return makeValidationErrorMessage(props.errors);
}

function makeValidationErrorMessage(
  errors: ValidationInfo
): React.ReactElement {
  const elements: ReactNode[] = [];

  if ('general' in errors) {
    errors.general.forEach((msg, i) => {
      elements.push(<ErrorListItem key={`general-${i}`}>{msg}</ErrorListItem>);
    });
  }

  if ('byKey' in errors) {
    for (const jsonPath of Object.keys(errors.byKey)) {
      // using `<a href` instead of `<Link` as Link does not properly handle
      // standard hash/anchor links.  For that the library
      // `react-router-hash-link` is needed, however in this situation, we are
      // not changing the view in any way, so a normal HTML anchor link works
      // fine.
      const element = document.getElementById(jsonPath);

      const link =
        element == null ? (
          formatJPath(jsonPath)
        ) : (
          <button
            className="error-link"
            type="button"
            onClick={() => {
              element.scrollIntoView();
              element.focus();
            }}
          >
            {formatJPath(jsonPath)}
          </button>
        );

      errors.byKey[jsonPath].forEach((msg, i) =>
        elements.push(
          <ErrorListItem key={`${jsonPath}-${i}`}>
            {link}: {msg}
          </ErrorListItem>
        )
      );
    }
  }

  return <ul className="error-list">{elements}</ul>;
}

const ErrorListItem = ({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement => (
  <li className="upload-error error-422 general">{children}</li>
);

function formatJPath(path: string): string {
  const label = document.querySelector(`label[for="${path}"]`);

  if (label != null) return label.textContent!;

  const hits = path.match(/\.(\w+)(?:\[(\d+)])?$/);

  if (!hits) return path;

  const name = hits[1][0].toUpperCase() + hits[1].substring(1);

  if (typeof hits[2] === 'string')
    return `${name} item ${parseInt(hits[2]) + 1}`;

  return name;
}
