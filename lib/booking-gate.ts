const MAX_PER_CALLER = 1;
const MAX_GLOBAL = 8;

export type CallerGate = {
  tryAcquire: (caller: string) => boolean;
  release: (caller: string) => void;
};

export function createCallerGate(maxPerCaller = MAX_PER_CALLER, maxGlobal = MAX_GLOBAL): CallerGate {
  const active = new Map<string, number>();
  return {
    tryAcquire(caller: string) {
      const mine = active.get(caller) ?? 0;
      let total = 0;
      for (const count of active.values()) total += count;
      if (!caller || mine >= maxPerCaller || total >= maxGlobal) return false;
      active.set(caller, mine + 1);
      return true;
    },
    release(caller: string) {
      const mine = active.get(caller) ?? 0;
      if (mine <= 1) active.delete(caller);
      else active.set(caller, mine - 1);
    },
  };
}

export function callerId(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  const realIp = request.headers.get("x-real-ip")?.trim() ?? "";
  return forwarded || realIp || "shared";
}

export const callerGate = createCallerGate();
