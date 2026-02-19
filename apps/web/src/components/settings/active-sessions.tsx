"use client";

interface Session {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  currentSession: boolean;
}

export default function ActiveSessionsList({ sessions = [] }: { sessions?: Session[] }) {
  if (sessions.length === 0) {
    return (
      <div className="rounded-lg border p-4 text-center text-muted-foreground">
        No active sessions
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {sessions.map((session) => (
        <div key={session.id} className="flex items-center justify-between rounded-lg border p-3">
          <div>
            <div className="font-medium">{session.device}</div>
            <div className="text-sm text-muted-foreground">
              {session.location} • Last active {session.lastActive}
            </div>
          </div>
          {session.currentSession && (
            <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700 dark:bg-green-900 dark:text-green-300">
              Current
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
