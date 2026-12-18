import { useCallback, useEffect, useState } from 'react';
import {
  loadStageState,
  saveStageState,
  subscribeStageState,
} from '../lib/stageSync';
import { StageState } from '../types/stage';

export function useStageState() {
  const [state, setState] = useState<StageState>(() => loadStageState());

  useEffect(() => {
    const unsubscribe = subscribeStageState((incoming) => {
      setState(incoming);
    });
    return unsubscribe;
  }, []);

  const updateState = useCallback(
    (updater: (prev: StageState) => StageState) => {
      setState((prev) => {
        const next = updater(prev);
        return saveStageState(next);
      });
    },
    []
  );

  return { state, updateState };
}
