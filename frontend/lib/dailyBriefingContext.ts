export type DailyBriefingCompanyIdInput = {
  fallbackCompanyId: string;
  initialCompanyId?: string;
  operatorCompanyId?: string | null;
};

export function resolveDailyBriefingCompanyId({
  fallbackCompanyId,
  initialCompanyId,
  operatorCompanyId,
}: DailyBriefingCompanyIdInput) {
  const initial = initialCompanyId?.trim();
  if (initial) return initial;

  const operator = operatorCompanyId?.trim();
  if (operator) return operator;

  return fallbackCompanyId;
}
