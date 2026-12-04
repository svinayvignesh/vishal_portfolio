import { Component, type ReactNode } from 'react';
import { useStage } from '@/state/stage';

/**
 * Keeps a 3D failure (old GPU driver, lost WebGL context, bad model file) from
 * taking the page down with it. The stage shows a short message instead and
 * all the role text stays readable.
 */
export class StageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    useStage.getState().setModelStatus('error');
    console.error('3D stage failed', error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
