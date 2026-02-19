import { onCLS, onFCP, onINP, onLCP, onTTFB, type Metric } from "web-vitals";

interface WebVitalsConfig {
  reportAllChanges?: boolean;
  debug?: boolean;
}

function sendToAnalytics(metric: Metric): void {
  const body = {
    name: metric.name,
    value: metric.value,
    id: metric.id,
    delta: metric.delta,
    rating: metric.rating,
  };

  if (import.meta.env.DEV && import.meta.env.VITE_DEBUG_WEBVITALS) {
    console.log("[WebVitals]", body);
  }

  if (import.meta.env.VITE_WEBVITALS_ENDPOINT) {
    fetch(import.meta.env.VITE_WEBVITALS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      keepalive: true,
    }).catch(() => {});
  }
}

function handleMetric(metric: Metric): void {
  sendToAnalytics(metric);

  if (metric.rating === "poor") {
    console.warn(`[WebVitals] Poor ${metric.name}:`, metric.value);
  }
}

export function initWebVitals(config?: WebVitalsConfig): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    onCLS(handleMetric, {
      reportAllChanges: config?.reportAllChanges ?? false,
    });

    onFCP(handleMetric, {
      reportAllChanges: config?.reportAllChanges ?? false,
    });

    onINP(handleMetric, {
      reportAllChanges: config?.reportAllChanges ?? false,
    });

    onLCP(handleMetric, {
      reportAllChanges: config?.reportAllChanges ?? false,
    });

    onTTFB(handleMetric, {
      reportAllChanges: config?.reportAllChanges ?? false,
    });

    if (config?.debug ?? import.meta.env.DEV) {
      console.log("[WebVitals] Tracking initialized");
    }
  } catch (error) {
    console.error("[WebVitals] Failed to initialize:", error);
  }
}

export function getCLSRating(value: number): "good" | "needs-improvement" | "poor" {
  if (value <= 0.1) return "good";
  if (value <= 0.25) return "needs-improvement";
  return "poor";
}

export function getFCPRating(value: number): "good" | "needs-improvement" | "poor" {
  if (value <= 1800) return "good";
  if (value <= 3000) return "needs-improvement";
  return "poor";
}

export function getFIDRating(value: number): "good" | "needs-improvement" | "poor" {
  if (value <= 100) return "good";
  if (value <= 300) return "needs-improvement";
  return "poor";
}

export function getINPRating(value: number): "good" | "needs-improvement" | "poor" {
  if (value <= 200) return "good";
  if (value <= 500) return "needs-improvement";
  return "poor";
}

export function getTTFBRating(value: number): "good" | "needs-improvement" | "poor" {
  if (value <= 800) return "good";
  if (value <= 1800) return "needs-improvement";
  return "poor";
}

export function getLCPRating(value: number): "good" | "needs-improvement" | "poor" {
  if (value <= 2500) return "good";
  if (value <= 4000) return "needs-improvement";
  return "poor";
}
