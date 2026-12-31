import { useState } from 'react';

import { checkApiHealth } from '../../services/api/client';
import { ApiError, type HealthResponse } from '../../services/api/types';

type HealthCheckState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; response: HealthResponse }
  | { status: 'error'; code: string; message: string };

function ApiHealthCheck() {
  const [state, setState] = useState<HealthCheckState>({
    status: 'idle',
  });

  async function handleHealthCheck() {
    setState({ status: 'loading' });

    try {
      const response = await checkApiHealth();

      setState({
        status: 'success',
        response,
      });
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setState({
          status: 'error',
          code: error.code,
          message: error.message,
        });

        return;
      }

      setState({
        status: 'error',
        code: 'UNKNOWN_ERROR',
        message: 'An unexpected error occurred.',
      });
    }
  }

  return (
    <section className="border-t border-border px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-text-primary">Development Diagnostics</p>
          <p className="text-xs text-text-muted">Backend connectivity test</p>
        </div>

        <button
          type="button"
          onClick={handleHealthCheck}
          disabled={state.status === 'loading'}
          className="rounded-md border border-border px-3 py-2 text-xs font-medium text-text-primary transition-opacity hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {state.status === 'loading' ? 'Checking...' : 'Check API'}
        </button>
      </div>

      <div className="mt-2 text-xs" aria-live="polite">
        {state.status === 'idle' && (
          <p className="text-text-muted">No health check performed yet.</p>
        )}

        {state.status === 'loading' && <p className="text-text-muted">Contacting DEVRON API...</p>}

        {state.status === 'success' && (
          <p className="text-text-primary">
            API connected successfully. Service: {state.response.data.service}. Status:{' '}
            {state.response.data.status}.
          </p>
        )}

        {state.status === 'error' && (
          <p className="text-text-primary">
            API check failed ({state.code}): {state.message}
          </p>
        )}
      </div>
    </section>
  );
}

export default ApiHealthCheck;
