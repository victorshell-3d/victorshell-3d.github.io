import { makeAutoObservable, runInAction } from 'mobx';
import { openInquiryEmail, submitToGoogleSheet } from '../../../config/backend';
import { CalendarDay, CalendarEngine } from './CalendarEngine';

export const TIME_SLOTS = [
  '09:00 AM',
  '09:45 AM',
  '10:30 AM',
  '11:15 AM',
  '01:00 PM',
  '01:45 PM',
  '02:30 PM',
  '03:15 PM',
  '04:00 PM',
  '04:45 PM',
  '05:30 PM',
  '06:15 PM',
] as const;

export type TimeSlotString = (typeof TIME_SLOTS)[number];

export interface DemoFormFields {
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
}

export type DemoFieldErrors = Partial<Record<keyof DemoFormFields, string>>;

export const DEMO_APPS = [
  '3D Model Viewer',
  'Sportswear Configurator',
  'Box Configurator',
  'Eyewear Try-On',
  '360° Virtual Tour',
  'Jewelry Configurator',
  'Custom / Other',
] as const;

export type DemoAppOption = (typeof DEMO_APPS)[number];

export interface ConfirmedDemoBooking {
  referenceCode: string;
  bookingDate: string;
  timeSlot: TimeSlotString;
  selectedApps: DemoAppOption[];
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[\d\s+\-().]+$/;

function generateReferenceCode(year: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `VS-${year}-${suffix}`;
}

function toGoogleCalendarTimestamp(dateStr: string, timeSlot: TimeSlotString, addMinutes = 0): string {
  const { year, month, day } = CalendarEngine.parseDateString(dateStr);
  const match = /^(\d{2}):(\d{2})\s+(AM|PM)$/.exec(timeSlot);
  let hours = match ? Number(match[1]) : 9;
  const minutes = match ? Number(match[2]) : 0;
  const period = match ? match[3] : 'AM';

  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  // Interpret slot in IST (UTC+5:30) and convert to UTC timestamp
  const utcMs = Date.UTC(year, month, day, hours, minutes + addMinutes) - 5.5 * 60 * 60 * 1000;
  const dt = new Date(utcMs);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dt.getUTCFullYear()}${pad(dt.getUTCMonth() + 1)}${pad(dt.getUTCDate())}T${pad(dt.getUTCHours())}${pad(dt.getUTCMinutes())}00Z`;
}

export function buildGoogleCalendarUrl(booking: ConfirmedDemoBooking): string {
  const start = toGoogleCalendarTimestamp(booking.bookingDate, booking.timeSlot, 0);
  const end = toGoogleCalendarTimestamp(booking.bookingDate, booking.timeSlot, 30);
  const title = `VictorShell Live 3D Demo (${booking.referenceCode})`;
  const details = [
    `Reference: ${booking.referenceCode}`,
    `Apps: ${booking.selectedApps.join(', ')}`,
    `Name: ${booking.fullName}`,
    booking.companyName ? `Company: ${booking.companyName}` : '',
    `Email: ${booking.email}`,
    `Phone: ${booking.phone}`,
  ]
    .filter(Boolean)
    .join('\n');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${start}/${end}`,
    details,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export class BookingStore {
  public currentYear: number;
  public currentMonth: number;
  public selectedDate: string;
  public referenceTodayStr: string;

  public selectedSlot: TimeSlotString | null = null;
  public selectedApps: DemoAppOption[] = [];
  public formFields: DemoFormFields = {
    fullName: '',
    email: '',
    phone: '',
    companyName: '',
  };
  public fieldErrors: DemoFieldErrors = {};
  public isSubmitting = false;
  public submitError: string | null = null;
  public confirmedBooking: ConfirmedDemoBooking | null = null;

  constructor(initialDate?: string) {
    makeAutoObservable(this, {}, { autoBind: true });

    const now = new Date();
    this.referenceTodayStr =
      initialDate ?? CalendarEngine.toDateString(now.getFullYear(), now.getMonth(), now.getDate());

    const parsed = CalendarEngine.parseDateString(this.referenceTodayStr);
    this.currentYear = parsed.year;
    this.currentMonth = parsed.month;
    this.selectedDate = this.referenceTodayStr;
  }

  public get monthLabel(): string {
    return CalendarEngine.formatYearMonth(this.currentYear, this.currentMonth);
  }

  public get calendarDays(): CalendarDay[] {
    return CalendarEngine.generateMonthGrid(
      this.currentYear,
      this.currentMonth,
      this.referenceTodayStr
    );
  }

  public selectDate(dateStr: string): void {
    if (dateStr < this.referenceTodayStr) return;
    this.selectedDate = dateStr;
    const parsed = CalendarEngine.parseDateString(dateStr);
    this.currentYear = parsed.year;
    this.currentMonth = parsed.month;
    if (this.selectedSlot && this.isSlotPast(this.selectedSlot, dateStr)) {
      this.selectedSlot = null;
    }
    this.submitError = null;
  }

  public isSlotPast(slot: TimeSlotString, dateStr: string = this.selectedDate): boolean {
    const { year, month, day } = CalendarEngine.parseDateString(dateStr);
    const match = /^(\d{2}):(\d{2})\s+(AM|PM)$/.exec(slot);
    let hours = match ? Number(match[1]) : 9;
    const minutes = match ? Number(match[2]) : 0;
    const period = match ? match[3] : 'AM';

    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;

    // Interpret slot in IST (UTC+5:30) and compare with current UTC time
    const slotUtcMs = Date.UTC(year, month, day, hours, minutes) - 5.5 * 60 * 60 * 1000;
    return slotUtcMs <= Date.now();
  }

  public nextMonth(): void {
    if (this.currentMonth === 11) {
      this.currentYear += 1;
      this.currentMonth = 0;
    } else {
      this.currentMonth += 1;
    }
  }

  public prevMonth(): void {
    if (this.currentMonth === 0) {
      this.currentYear -= 1;
      this.currentMonth = 11;
    } else {
      this.currentMonth -= 1;
    }
  }

  public selectSlot(slot: TimeSlotString): void {
    if (this.isSlotPast(slot)) return;
    this.selectedSlot = slot;
    this.submitError = null;
  }

  public toggleApp(app: DemoAppOption): void {
    if (this.selectedApps.includes(app)) {
      this.selectedApps = this.selectedApps.filter((item) => item !== app);
    } else {
      this.selectedApps = [...this.selectedApps, app];
    }
    this.submitError = null;
  }

  public updateField(field: keyof DemoFormFields, value: string): void {
    this.formFields[field] = value;
    if (this.fieldErrors[field]) {
      this.fieldErrors[field] = undefined;
    }
  }

  public validateForm(): boolean {
    const errors: DemoFieldErrors = {};
    const name = this.formFields.fullName.trim();
    const email = this.formFields.email.trim();
    const phone = this.formFields.phone.trim();
    const company = this.formFields.companyName.trim();

    if (name.length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.';
    } else if (name.length > 100) {
      errors.fullName = 'Full name must not exceed 100 characters.';
    }

    if (!EMAIL_RE.test(email)) {
      errors.email = 'Please provide a valid email address.';
    }

    if (phone.length < 7 || !PHONE_RE.test(phone)) {
      errors.phone = 'Please enter a valid phone number.';
    }

    if (company.length > 120) {
      errors.companyName = 'Company name must not exceed 120 characters.';
    }

    this.fieldErrors = errors;
    return Object.keys(errors).length === 0;
  }

  public async submitBooking(): Promise<boolean> {
    if (this.selectedApps.length === 0) {
      this.submitError = 'Please select at least one product to demo.';
      return false;
    }

    if (!this.selectedSlot || this.isSlotPast(this.selectedSlot)) {
      this.selectedSlot = null;
      this.submitError = 'Please select an upcoming time slot.';
      return false;
    }

    if (!this.validateForm()) {
      return false;
    }

    this.isSubmitting = true;
    this.submitError = null;

    const bookingYear = CalendarEngine.parseDateString(this.selectedDate).year;
    const booking: ConfirmedDemoBooking = {
      referenceCode: generateReferenceCode(bookingYear),
      bookingDate: this.selectedDate,
      timeSlot: this.selectedSlot,
      selectedApps: [...this.selectedApps],
      fullName: this.formFields.fullName.trim(),
      email: this.formFields.email.trim(),
      phone: this.formFields.phone.trim(),
      companyName: this.formFields.companyName.trim(),
    };

    const ok = await submitToGoogleSheet({
      type: 'Demo',
      name: booking.fullName,
      email: booking.email,
      org: booking.companyName,
      category: `${booking.bookingDate} @ ${booking.timeSlot} IST`,
      message: `Apps: ${booking.selectedApps.join(', ')} | Ref: ${booking.referenceCode} | Phone: ${booking.phone}`,
    });

    if (ok) {
      runInAction(() => {
        this.confirmedBooking = booking;
        this.isSubmitting = false;
      });
      return true;
    }

    openInquiryEmail(`VictorShell Live Demo Request — ${booking.referenceCode}`, {
      Reference: booking.referenceCode,
      Apps: booking.selectedApps.join(', '),
      Date: `${booking.bookingDate} @ ${booking.timeSlot} IST`,
      Name: booking.fullName,
      Email: booking.email,
      Phone: booking.phone,
      Company: booking.companyName,
    });

    runInAction(() => {
      this.isSubmitting = false;
      this.submitError = 'Could not reach the booking sheet. Your email app was opened instead.';
    });
    return false;
  }

  public resetBooking(): void {
    this.confirmedBooking = null;
    this.selectedSlot = null;
    this.selectedApps = [];
    this.formFields = {
      fullName: '',
      email: '',
      phone: '',
      companyName: '',
    };
    this.fieldErrors = {};
    this.submitError = null;
  }
}

export const bookingStore = new BookingStore();
