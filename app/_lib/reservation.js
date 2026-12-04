import { isWithinInterval } from "date-fns";

export function isRangeBooked(range, bookedDates) {
  return Boolean(
    range?.from &&
      range?.to &&
      bookedDates.some((date) =>
        isWithinInterval(date, { start: range.from, end: range.to }),
      ),
  );
}
