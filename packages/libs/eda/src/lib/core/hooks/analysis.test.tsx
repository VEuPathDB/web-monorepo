import { PropsWithChildren } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { act, renderHook } from '@testing-library/react-hooks';
import { useAnalysis } from './analysis';
import { WorkspaceContext } from '../context/WorkspaceContext';
import { AnalysisClient } from '../api/AnalysisClient';
import { StudyRecord } from '../types/study';

// When a new (unsaved) analysis is first saved on the server. Most setters
// save it; UI settings don't. A caller's createIfUnsaved overrides that.

// only used in single app mode; the real module pulls in all of wdk-client
jest.mock('../components/computations/Utils', () => ({
  createComputation: jest.fn(),
}));

const createAnalysis = jest.fn();
const getAnalysis = jest.fn();

function wrapper({ children }: PropsWithChildren) {
  return (
    <MemoryRouter initialEntries={['/study/new']}>
      <WorkspaceContext.Provider
        value={
          {
            analysisClient: {
              createAnalysis,
              getAnalysis,
            } as unknown as AnalysisClient,
            studyRecord: {
              id: [],
              attributes: { dataset_id: 'DS_1' },
            } as unknown as StudyRecord,
          } as React.ContextType<typeof WorkspaceContext>
        }
      >
        {children}
      </WorkspaceContext.Provider>
    </MemoryRouter>
  );
}

function renderNewAnalysis() {
  return renderHook(() => useAnalysis(undefined), { wrapper });
}

beforeEach(() => {
  jest.useFakeTimers();
  // set here: the jest config resets mock implementations between tests
  createAnalysis.mockResolvedValue({ analysisId: 'saved-1' });
  getAnalysis.mockResolvedValue({ analysisId: 'saved-1' });
});

afterEach(() => {
  jest.useRealTimers();
});

describe('saving a new analysis', () => {
  it('is not scheduled by a UI settings change', () => {
    const { result } = renderNewAnalysis();
    act(() => result.current.setVariableUISettings({ map: { zoom: 3 } }));
    expect(result.current.hasUnsavedChanges).toBe(false);
  });

  it('is scheduled by a UI settings change with createIfUnsaved', () => {
    const { result } = renderNewAnalysis();
    act(() => result.current.setVariableUISettings({ map: { zoom: 3 } }, true));
    expect(result.current.hasUnsavedChanges).toBe(true);
  });

  it('is scheduled by other changes', () => {
    const { result } = renderNewAnalysis();
    act(() => result.current.setName('Mine'));
    expect(result.current.hasUnsavedChanges).toBe(true);
  });

  it('is not scheduled by another change with createIfUnsaved false', () => {
    const { result } = renderNewAnalysis();
    act(() => result.current.setName('Mine', false));
    expect(result.current.hasUnsavedChanges).toBe(false);
  });

  it('is not cancelled by a later UI settings change in the same update', () => {
    const { result } = renderNewAnalysis();
    act(() => {
      result.current.setName('Mine');
      result.current.setVariableUISettings({ map: { zoom: 3 } });
    });
    expect(result.current.hasUnsavedChanges).toBe(true);
  });

  it('is not cancelled by a later UI settings change before the save', () => {
    const { result } = renderNewAnalysis();
    act(() => result.current.setName('Mine'));
    act(() => {
      jest.advanceTimersByTime(500);
    });
    act(() => result.current.setVariableUISettings({ map: { zoom: 4 } }));
    expect(result.current.hasUnsavedChanges).toBe(true);
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(createAnalysis).toHaveBeenCalledTimes(1);
  });
});
