import { isLeft } from 'fp-ts/lib/Either';
import { Decoder } from 'io-ts';
import { PathReporter } from 'io-ts/lib/PathReporter';
import { XhrResponse } from './xhr';

export const decode = async <T>(decoder: Decoder<unknown, T>, res: Promise<Response>): Promise<T> =>
  decodeResponse(decoder, await res);

export const decodeResponse = async <T>(decoder: Decoder<any, T>, res: Response): Promise<T> => {
  if (!(res.ok || (res.headers && res.headers.get('Content-Type') === 'application/json'))) {
    throw new Error('illegal state: unexpected response from request to vdi');
  }

  const result = decoder.decode(await res.json());

  if (isLeft(result)) {
    throw new Error(`decoding response json failed: ${PathReporter.report(result)}`);
  }

  return result.right;
};

export const decodeXhrResponse = async <T>(decoder: Decoder<any, T>, res: XhrResponse): Promise<T> => {
  const decodable = !res.isErrorResponse
    || res.contentType === 'application/json';

  if (!decodable)
    throw new Error('illegal state: unexpected response from XHR request to vdi');

  const result = decoder.decode(await res.resolveBody());

  if (isLeft(result))
    throw new Error(`decoding XHR response failed: ${PathReporter.report(result)}`);

  return result.right;
};
