export const MAX_ACTIVE_BOOKINGS = 2;
export const MAX_BOOKINGS_PER_MINUTE = 4;

export type BookingGate = {
  tryAcquire: (now: number) => boolean;
  release: () => void;
};

export function createBookingGate(
  maxActive = MAX_ACTIVE_BOOKINGS,
  maxPerMinute = MAX_BOOKINGS_PER_MINUTE,
): BookingGate {
  let active = 0;
  const started: number[] = [];
  return {
    tryAcquire(now: number) {
      while (started.length > 0 && now - started[0] >= 60_000) started.shift();
      if (active >= maxActive || started.length >= maxPerMinute) return false;
      active += 1;
      started.push(now);
      return true;
    },
    release() {
      active = Math.max(0, active - 1);
    },
  };
}

export const bookingGate = createBookingGate();
