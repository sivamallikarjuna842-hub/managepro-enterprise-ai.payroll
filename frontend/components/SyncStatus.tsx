import { useState, useEffect } from 'react';
import { checkConnection, getSyncState, SyncState, setSyncDisconnected } from '../utils/api';

export default function SyncStatus() {
  const [syncState, setSyncState] = useState<SyncState>(getSyncState());
  const [checking, setChecking] = useState(false);

  const handleCheck = async () => {
    setChecking(true);
    await checkConnection();
    setSyncState(getSyncState());
    setChecking(false);
  };

  useEffect(() => {
    // Auto-check on mount
    handleCheck();

    // Periodic check every 30 seconds
    const interval = setInterval(() => {
      if (getSyncState().status === 'connected') {
        checkConnection().then(() => {
          setSyncState(getSyncState());
        });
      }
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const statusConfig = {
    connected: {
      color: 'text-green-400',
      bg: 'bg-green-500/10',
      border: 'border-green-500/30',
      dot: 'bg-green-500',
      text: 'Connected to server',
    },
    connecting: {
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
      dot: 'bg-amber-500 animate-pulse',
      text: 'Connecting...',
    },
    error: {
      color: 'text-red-400',
      bg: 'bg-red-500/10',
      border: 'border-red-500/30',
      dot: 'bg-red-500',
      text: 'Connection failed',
    },
    disconnected: {
      color: 'text-slate-400',
      bg: 'bg-slate-500/10',
      border: 'border-slate-500/30',
      dot: 'bg-slate-500',
      text: 'Not connected',
    },
  };

  const config = statusConfig[syncState.status];

  return (
    <div className={`rounded-lg border ${config.border} ${config.bg} p-4`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${config.dot}`} />
          <div>
            <p className={`text-sm font-medium ${config.color}`}>{config.text}</p>
            {syncState.lastSync && (
              <p className="text-xs text-slate-500">
                Last sync: {new Date(syncState.lastSync).toLocaleTimeString()}
              </p>
            )}
            {syncState.error && (
              <p className="text-xs text-red-400 mt-1">{syncState.error}</p>
            )}
          </div>
        </div>
        <button
          onClick={handleCheck}
          disabled={checking}
          className="px-3 py-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 border border-blue-500/30 hover:border-blue-500 rounded-lg transition-colors disabled:opacity-50"
        >
          {checking ? 'Checking...' : 'Test Connection'}
        </button>
      </div>

      <div className="mt-3 flex gap-2">
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded bg-slate-700/50 text-slate-300">
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
          localhost:3001
        </span>
        <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded ${config.bg} ${config.color}`}>
          {syncState.status === 'connected' ? 'API Online' : 'API Offline'}
        </span>
      </div>
    </div>
  );
}