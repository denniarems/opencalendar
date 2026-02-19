import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface PerformanceData {
  functionName: string;
  avgDuration: number;
  callCount: number;
}

interface LogEntry {
  level: string;
  message: string;
  timestamp: number;
}

export default function PerformanceDashboard() {
  const [metrics, setMetrics] = useState<PerformanceData[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <h1 className="text-2xl font-bold mb-6">Performance Dashboard</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Performance Dashboard</h1>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Functions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Calls</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics.reduce((acc, m) => acc + m.callCount, 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Avg Response</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics.length > 0
                ? Math.round(metrics.reduce((acc, m) => acc + m.avgDuration, 0) / metrics.length)
                : 0}
              ms
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0%</div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Function Performance</CardTitle>
        </CardHeader>
        <CardContent>
          {metrics.length === 0 ? (
            <p className="text-muted-foreground">No performance data available yet.</p>
          ) : (
            <div className="space-y-4">
              {metrics.map((metric) => (
                <div key={metric.functionName} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{metric.functionName}</p>
                    <p className="text-sm text-muted-foreground">{metric.callCount} calls</p>
                  </div>
                  <div
                    className={`text-sm ${
                      metric.avgDuration > 1000
                        ? "text-destructive"
                        : metric.avgDuration > 500
                          ? "text-yellow-500"
                          : "text-green-500"
                    }`}
                  >
                    {metric.avgDuration}ms avg
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Logs</CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="text-muted-foreground">No logs available yet.</p>
          ) : (
            <div className="space-y-2">
              {logs.slice(0, 20).map((log, i) => (
                <div key={i} className="flex gap-2 text-sm">
                  <span className="text-muted-foreground">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                  <span
                    className={`font-medium ${
                      log.level === "error"
                        ? "text-destructive"
                        : log.level === "warn"
                          ? "text-yellow-500"
                          : "text-muted-foreground"
                    }`}
                  >
                    [{log.level.toUpperCase()}]
                  </span>
                  <span>{log.message}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
