import React from 'react';
import { Helmet } from 'react-helmet-async';
import { observer } from 'mobx-react-lite';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Gem,
  Layers,
  Lock,
  TrendingUp,
  User,
  Zap,
} from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import {
  bookingStore,
  buildGoogleCalendarUrl,
  DEMO_APPS,
  TIME_SLOTS,
} from './bookDemo/BookingStore';
import { CalendarEngine } from './bookDemo/CalendarEngine';
import './bookDemo/BookDemo.css';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

const AGENDA_ITEMS = [
  'Live walkthrough of our real-time 3D configurators',
  'How to embed into Shopify, WooCommerce, or custom stacks',
  'Timeline & custom quote for your product catalog',
  'Q&A on 3D modeling, performance, and pilot launch',
];

export const BookDemo: React.FC = observer(() => {
  const confirmed = bookingStore.confirmedBooking;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void bookingStore.submitBooking();
  };

  return (
    <>
      <Helmet>
        <title>Book a Live Demo | VictorShell</title>
        <meta
          name="description"
          content="Schedule a 30-minute live demo of VictorShell interactive 3D product configurators and virtual try-ons."
        />
      </Helmet>

      <Navbar />

      <main className="bd-page">
        <div className="bd-grid">
          {/* Left Column: Value Props & Demo Agenda */}
          <section className="bd-intro">
            <div className="bd-badge">
              <span className="bd-badge-dot" />
              <span>Live 30-Min Demo</span>
            </div>

            <h1 className="bd-title">
              Book a <span className="bd-title-highlight">Live Demo</span> with Our Experts
            </h1>

            <p className="bd-subtitle">
              Pick a time that works for you. We&apos;ll walk through our 3D engine live,
              answer your technical questions, and map out the fastest path for your store.
            </p>

            <div className="bd-pillars">
              <div className="bd-pillar">
                <div className="bd-pillar-icon">
                  <Zap size={18} />
                </div>
                <p className="bd-pillar-text">See Our 3D Tech Live</p>
              </div>
              <div className="bd-pillar">
                <div className="bd-pillar-icon">
                  <Gem size={18} />
                </div>
                <p className="bd-pillar-text">Expert Consultation</p>
              </div>
              <div className="bd-pillar">
                <div className="bd-pillar-icon">
                  <TrendingUp size={18} />
                </div>
                <p className="bd-pillar-text">Find the Right Fit</p>
              </div>
            </div>

            <div className="bd-agenda">
              <h2 className="bd-agenda-title">What we&apos;ll cover</h2>
              <ul className="bd-agenda-list">
                {AGENDA_ITEMS.map((item) => (
                  <li key={item} className="bd-agenda-item">
                    <Check size={16} className="bd-agenda-check" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Right Column: Interactive Booking Card */}
          <section className="bd-card" aria-label="Schedule a Live Demo">
            {confirmed ? (
              <div className="bd-confirm">
                <div className="bd-confirm-icon">
                  <CheckCircle2 size={32} />
                </div>
                <h2 className="bd-confirm-title">Demo Request Received!</h2>
                <p className="bd-confirm-sub">
                  Thanks, {confirmed.fullName}. We&apos;ve logged your request and will send a
                  calendar invite to <strong>{confirmed.email}</strong>.
                </p>

                <div className="bd-confirm-details">
                  <div className="bd-detail-row">
                    <span className="bd-detail-label">Reference</span>
                    <span className="bd-detail-value">{confirmed.referenceCode}</span>
                  </div>
                  <div className="bd-detail-row">
                    <span className="bd-detail-label">Apps</span>
                    <span className="bd-detail-value" style={{ textAlign: 'right' }}>
                      {confirmed.selectedApps.join(', ')}
                    </span>
                  </div>
                  <div className="bd-detail-row">
                    <span className="bd-detail-label">Date</span>
                    <span className="bd-detail-value">
                      {CalendarEngine.formatReadableDate(confirmed.bookingDate)}
                    </span>
                  </div>
                  <div className="bd-detail-row">
                    <span className="bd-detail-label">Time</span>
                    <span className="bd-detail-value">{confirmed.timeSlot} IST</span>
                  </div>
                  {confirmed.companyName && (
                    <div className="bd-detail-row">
                      <span className="bd-detail-label">Company</span>
                      <span className="bd-detail-value">{confirmed.companyName}</span>
                    </div>
                  )}
                </div>

                <div className="bd-confirm-actions">
                  <a
                    href={buildGoogleCalendarUrl(confirmed)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bd-cal-link"
                  >
                    <Calendar size={16} />
                    <span>Add to Google Calendar</span>
                  </a>
                  <button
                    type="button"
                    className="bd-secondary-btn"
                    onClick={bookingStore.resetBooking}
                  >
                    Book Another Time
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="bd-card-header">
                  <h2 className="bd-card-title">Select a Date &amp; Time</h2>
                  <span className="bd-card-meta">30 min</span>
                </div>

                {/* Month Header */}
                <div className="bd-cal-header">
                  <button
                    type="button"
                    className="bd-month-nav"
                    aria-label="Previous Month"
                    onClick={bookingStore.prevMonth}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="bd-month-label">{bookingStore.monthLabel}</span>
                  <button
                    type="button"
                    className="bd-month-nav"
                    aria-label="Next Month"
                    onClick={bookingStore.nextMonth}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>

                {/* Weekday Row */}
                <div className="bd-weekdays">
                  {WEEKDAYS.map((day) => (
                    <span key={day}>{day}</span>
                  ))}
                </div>

                {/* Date Grid */}
                <div className="bd-dates-grid">
                  {bookingStore.calendarDays.map((cell) => {
                    const isSelected = bookingStore.selectedDate === cell.date;
                    const classes = [
                      'bd-date-cell',
                      !cell.isCurrentMonth ? 'other-month' : '',
                      cell.isPast ? 'past' : '',
                      cell.isToday ? 'today' : '',
                      isSelected ? 'selected' : '',
                    ]
                      .filter(Boolean)
                      .join(' ');

                    return (
                      <button
                        key={cell.date}
                        type="button"
                        disabled={cell.isPast}
                        onClick={() => bookingStore.selectDate(cell.date)}
                        className={classes}
                        aria-label={`Select date ${cell.date}`}
                      >
                        {cell.dayNumber}
                      </button>
                    );
                  })}
                </div>

                {/* Time Slots */}
                <div className="bd-section">
                  <div className="bd-section-header">
                    <span className="bd-section-title">
                      <Clock size={14} />
                      <span>Preferred Time</span>
                    </span>
                    <span className="bd-section-badge">IST (UTC+5:30)</span>
                  </div>

                  <div className="bd-slots-grid">
                    {TIME_SLOTS.map((slot) => {
                      const isPast = bookingStore.isSlotPast(slot);
                      const isActive = bookingStore.selectedSlot === slot && !isPast;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isPast}
                          onClick={() => bookingStore.selectSlot(slot)}
                          className={`bd-slot-btn ${isActive ? 'active' : ''} ${isPast ? 'past' : ''}`}
                        >
                          {isActive && <Check size={12} />}
                          <span>{slot}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* App / Product Picker */}
                <div className="bd-section">
                  <div className="bd-section-header">
                    <span className="bd-section-title">
                      <Layers size={14} />
                      <span>Which App(s) to Demo?</span>
                    </span>
                    <span className="bd-section-badge">Select 1+</span>
                  </div>

                  <div className="bd-apps-grid">
                    {DEMO_APPS.map((app) => {
                      const isSelected = bookingStore.selectedApps.includes(app);
                      return (
                        <button
                          key={app}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => bookingStore.toggleApp(app)}
                          className={`bd-app-chip ${isSelected ? 'active' : ''}`}
                        >
                          {isSelected && <Check size={12} />}
                          <span>{app}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Contact Form */}
                <form className="bd-section" onSubmit={handleSubmit} noValidate>
                  <div className="bd-section-header">
                    <span className="bd-section-title">
                      <User size={14} />
                      <span>Your Details</span>
                    </span>
                  </div>

                  <div className="bd-form-grid">
                    <div className="bd-field">
                      <label htmlFor="bd-full-name" className="bd-label">
                        Full Name *
                      </label>
                      <input
                        id="bd-full-name"
                        type="text"
                        placeholder="Your name"
                        value={bookingStore.formFields.fullName}
                        onChange={(e) => bookingStore.updateField('fullName', e.target.value)}
                        className={`bd-input ${bookingStore.fieldErrors.fullName ? 'has-error' : ''}`}
                      />
                      {bookingStore.fieldErrors.fullName && (
                        <span className="bd-field-error">{bookingStore.fieldErrors.fullName}</span>
                      )}
                    </div>

                    <div className="bd-field">
                      <label htmlFor="bd-email" className="bd-label">
                        Email Address *
                      </label>
                      <input
                        id="bd-email"
                        type="email"
                        placeholder="you@company.com"
                        value={bookingStore.formFields.email}
                        onChange={(e) => bookingStore.updateField('email', e.target.value)}
                        className={`bd-input ${bookingStore.fieldErrors.email ? 'has-error' : ''}`}
                      />
                      {bookingStore.fieldErrors.email && (
                        <span className="bd-field-error">{bookingStore.fieldErrors.email}</span>
                      )}
                    </div>

                    <div className="bd-field">
                      <label htmlFor="bd-phone" className="bd-label">
                        Phone Number *
                      </label>
                      <input
                        id="bd-phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={bookingStore.formFields.phone}
                        onChange={(e) => bookingStore.updateField('phone', e.target.value)}
                        className={`bd-input ${bookingStore.fieldErrors.phone ? 'has-error' : ''}`}
                      />
                      {bookingStore.fieldErrors.phone && (
                        <span className="bd-field-error">{bookingStore.fieldErrors.phone}</span>
                      )}
                    </div>

                    <div className="bd-field">
                      <label htmlFor="bd-company" className="bd-label">
                        Company Name
                      </label>
                      <input
                        id="bd-company"
                        type="text"
                        placeholder="Optional"
                        value={bookingStore.formFields.companyName}
                        onChange={(e) => bookingStore.updateField('companyName', e.target.value)}
                        className={`bd-input ${bookingStore.fieldErrors.companyName ? 'has-error' : ''}`}
                      />
                      {bookingStore.fieldErrors.companyName && (
                        <span className="bd-field-error">{bookingStore.fieldErrors.companyName}</span>
                      )}
                    </div>
                  </div>

                  {bookingStore.submitError && (
                    <div className="bd-error-banner">
                      <AlertCircle size={15} />
                      <span>{bookingStore.submitError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={bookingStore.isSubmitting}
                    className="bd-submit-btn"
                  >
                    <Calendar size={16} />
                    <span>{bookingStore.isSubmitting ? 'Booking...' : 'Request Demo'}</span>
                    <ChevronRight size={16} />
                  </button>

                  <div className="bd-security-note">
                    <Lock size={12} />
                    <span>No credit card or account required.</span>
                  </div>
                </form>
              </>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
});
