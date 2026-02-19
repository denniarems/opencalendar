export interface QuotaLimits {
  calendarApiCallsDaily: number;
  syncOperationsDaily: number;
}

export const DEFAULT_QUOTA_LIMITS: QuotaLimits = {
  calendarApiCallsDaily: 10000,
  syncOperationsDaily: 100,
};

export async function getQuota(ctx: any, userId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayTimestamp = today.getTime();

  const existing = await ctx.db
    .query("apiQuotas")
    .withIndex("userId_date", (q: any) => q.eq("userId", userId).eq("date", todayTimestamp))
    .first();

  return existing;
}

export async function getOrCreateQuota(ctx: any, userId: string) {
  const existing = await getQuota(ctx, userId);

  if (existing) {
    return existing;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return await ctx.db.insert("apiQuotas", {
    userId,
    date: today.getTime(),
    calendarApiCalls: 0,
    syncOperations: 0,
    lastResetAt: Date.now(),
  });
}

export async function checkAndIncrementCalendarApiCalls(
  ctx: any,
  userId: string,
  amount: number = 1,
): Promise<{ success: boolean; remaining: number }> {
  const quota = await getOrCreateQuota(ctx, userId);

  const newCount = quota.calendarApiCalls + amount;

  if (newCount > DEFAULT_QUOTA_LIMITS.calendarApiCallsDaily) {
    return {
      success: false,
      remaining: Math.max(0, DEFAULT_QUOTA_LIMITS.calendarApiCallsDaily - quota.calendarApiCalls),
    };
  }

  await ctx.db.patch(quota._id, {
    calendarApiCalls: newCount,
  });

  return {
    success: true,
    remaining: DEFAULT_QUOTA_LIMITS.calendarApiCallsDaily - newCount,
  };
}

export async function checkAndIncrementSyncOperations(
  ctx: any,
  userId: string,
  amount: number = 1,
): Promise<{ success: boolean; remaining: number }> {
  const quota = await getOrCreateQuota(ctx, userId);

  const newCount = quota.syncOperations + amount;

  if (newCount > DEFAULT_QUOTA_LIMITS.syncOperationsDaily) {
    return {
      success: false,
      remaining: Math.max(0, DEFAULT_QUOTA_LIMITS.syncOperationsDaily - quota.syncOperations),
    };
  }

  await ctx.db.patch(quota._id, {
    syncOperations: newCount,
  });

  return {
    success: true,
    remaining: DEFAULT_QUOTA_LIMITS.syncOperationsDaily - newCount,
  };
}

export async function getQuotaStatus(ctx: any, userId: string) {
  const quota = await getOrCreateQuota(ctx, userId);

  return {
    calendarApiCalls: quota.calendarApiCalls,
    calendarApiCallsLimit: DEFAULT_QUOTA_LIMITS.calendarApiCallsDaily,
    calendarApiCallsRemaining: Math.max(
      0,
      DEFAULT_QUOTA_LIMITS.calendarApiCallsDaily - quota.calendarApiCalls,
    ),
    syncOperations: quota.syncOperations,
    syncOperationsLimit: DEFAULT_QUOTA_LIMITS.syncOperationsDaily,
    syncOperationsRemaining: Math.max(
      0,
      DEFAULT_QUOTA_LIMITS.syncOperationsDaily - quota.syncOperations,
    ),
  };
}

export function isCalendarApiQuotaExceeded(quota: any): boolean {
  return quota.calendarApiCalls >= DEFAULT_QUOTA_LIMITS.calendarApiCallsDaily;
}

export function isSyncQuotaExceeded(quota: any): boolean {
  return quota.syncOperations >= DEFAULT_QUOTA_LIMITS.syncOperationsDaily;
}
