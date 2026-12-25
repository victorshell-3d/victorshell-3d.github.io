export interface CalendarDay {
  date: string; // YYYY-MM-DD
  dayNumber: number;
  isCurrentMonth: boolean;
  isPast: boolean;
  isToday: boolean;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export class CalendarEngine {
  public static getMonthName(monthIndex: number): string {
    return MONTH_NAMES[monthIndex] ?? '';
  }

  public static formatYearMonth(year: number, monthIndex: number): string {
    return `${this.getMonthName(monthIndex)} ${year}`;
  }

  public static toDateString(year: number, monthIndex: number, day: number): string {
    const mm = String(monthIndex + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${year}-${mm}-${dd}`;
  }

  public static parseDateString(dateStr: string): { year: number; month: number; day: number } {
    const parts = dateStr.split('-');
    return {
      year: Number(parts[0]),
      month: Number(parts[1]) - 1,
      day: Number(parts[2]),
    };
  }

  public static formatReadableDate(dateStr: string): string {
    const { year, month, day } = this.parseDateString(dateStr);
    const monthName = this.getMonthName(month);
    return `${monthName} ${day}, ${year}`;
  }

  public static getDaysInMonth(year: number, month: number): number {
    return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  }

  public static getFirstDayOfWeek(year: number, month: number): number {
    return new Date(Date.UTC(year, month, 1)).getUTCDay();
  }

  public static generateMonthGrid(
    year: number,
    month: number,
    referenceTodayStr: string
  ): CalendarDay[] {
    const daysInMonth = this.getDaysInMonth(year, month);
    const startDayOfWeek = this.getFirstDayOfWeek(year, month);

    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    const daysInPrevMonth = this.getDaysInMonth(prevYear, prevMonth);

    const nextMonth = month === 11 ? 0 : month + 1;
    const nextYear = month === 11 ? year + 1 : year;

    const grid: CalendarDay[] = [];

    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const dateStr = this.toDateString(prevYear, prevMonth, dayNum);
      grid.push({
        date: dateStr,
        dayNumber: dayNum,
        isCurrentMonth: false,
        isPast: dateStr < referenceTodayStr,
        isToday: dateStr === referenceTodayStr,
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = this.toDateString(year, month, day);
      grid.push({
        date: dateStr,
        dayNumber: day,
        isCurrentMonth: true,
        isPast: dateStr < referenceTodayStr,
        isToday: dateStr === referenceTodayStr,
      });
    }

    const totalCells = grid.length > 35 ? 42 : 35;
    const trailingDaysNeeded = totalCells - grid.length;
    for (let day = 1; day <= trailingDaysNeeded; day++) {
      const dateStr = this.toDateString(nextYear, nextMonth, day);
      grid.push({
        date: dateStr,
        dayNumber: day,
        isCurrentMonth: false,
        isPast: dateStr < referenceTodayStr,
        isToday: dateStr === referenceTodayStr,
      });
    }

    return grid;
  }
}
