import { useForm } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import AppLayout from '../Layouts/AppLayout';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const STEPS = [
  { id: 1, name: 'Service', icon: '🎯' },
  { id: 2, name: 'Date & Time', icon: '📅' },
  { id: 3, name: 'Your Details', icon: '👤' },
  { id: 4, name: 'Confirm', icon: '✅' },
];

function StepIndicator({ currentStep }) {
  return (
    <div className="flex items-center justify-center mb-8">
      {STEPS.map((step, idx) => (
        <div key={step.id} className="flex items-center">
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
            currentStep === step.id
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 scale-105'
              : currentStep > step.id
                ? 'bg-green-100 text-green-700'
                : 'bg-slate-100 text-slate-400'
          }`}>
            <span>{currentStep > step.id ? '✓' : step.icon}</span>
            <span className="hidden sm:inline">{step.name}</span>
          </div>
          {idx < STEPS.length - 1 && (
            <div className={`w-8 h-0.5 mx-1 transition-all duration-300 ${
              currentStep > step.id ? 'bg-green-400' : 'bg-slate-200'
            }`} />
          )}
        </div>
      ))}
    </div>
  );
}

function ServiceSelection({ services, selectedId, onSelect }) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-slate-800">Choose a Service</h2>
      <p className="text-slate-500">Select the service you'd like to book.</p>
      <div className="grid sm:grid-cols-2 gap-4 mt-4">
        {services.map((service) => (
          <button
            key={service.id}
            type="button"
            onClick={() => onSelect(service.id)}
            className={`text-left p-5 rounded-xl border-2 transition-all duration-200 hover:shadow-md ${
              selectedId === service.id
                ? 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-200'
                : 'border-slate-200 hover:border-blue-300 bg-white'
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-slate-800">{service.name}</h3>
                {service.description && (
                  <p className="text-sm text-slate-500 mt-1 line-clamp-2">{service.description}</p>
                )}
              </div>
              {selectedId === service.id && (
                <span className="text-blue-600 text-lg">✓</span>
              )}
            </div>
            <div className="flex items-center gap-3 mt-3 text-sm">
              <span className="px-2 py-0.5 bg-slate-100 rounded-full text-slate-600">
                ⏱ {service.duration} min
              </span>
              <span className="font-semibold text-blue-600">
                ${(service.price / 100).toFixed(2)}
              </span>
              {service.category && (
                <span className="px-2 py-0.5 bg-indigo-50 rounded-full text-indigo-600 text-xs">
                  {service.category}
                </span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function TimeSelection({ selectedService, selectedDate, onDateSelect, selectedSlot, onSlotSelect, availability, slots, loadingSlots }) {
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day;
    return new Date(today.getFullYear(), today.getMonth(), diff);
  });

  const detectedTimezone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, []);

  const enabledDays = useMemo(() => {
    return availability.filter((a) => a.is_enabled).map((a) => a.day_of_week);
  }, [availability]);

  const weekDates = useMemo(() => {
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(currentWeekStart);
      date.setDate(date.getDate() + i);
      dates.push(date);
    }
    return dates;
  }, [currentWeekStart]);

  const navigateWeek = (direction) => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() + direction * 7);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (direction > 0 || newStart >= today) {
      setCurrentWeekStart(newStart);
    }
  };

  const isToday = (date) => date.toDateString() === new Date().toDateString();
  const isPast = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };
  const isAvailableDay = (date) => enabledDays.includes(date.getDay());
  const formatDate = (date) => date.toISOString().split('T')[0];

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-slate-800">Pick a Date & Time</h2>
      <p className="text-sm text-slate-500">
        Timezone: <span className="font-medium text-slate-700">{detectedTimezone}</span>
        {selectedService && <span> • {selectedService.duration} min session</span>}
      </p>

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <button type="button" onClick={() => navigateWeek(-1)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600">← Prev</button>
          <span className="font-semibold text-slate-700">
            {currentWeekStart.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </span>
          <button type="button" onClick={() => navigateWeek(1)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600">Next →</button>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {weekDates.map((date) => {
            const available = isAvailableDay(date) && !isPast(date);
            const selected = selectedDate === formatDate(date);
            return (
              <button
                key={formatDate(date)}
                type="button"
                disabled={!available}
                onClick={() => available && onDateSelect(formatDate(date))}
                className={`flex flex-col items-center p-3 rounded-xl text-sm transition-all ${
                  selected ? 'bg-blue-600 text-white shadow-lg'
                    : available ? 'hover:bg-blue-50 cursor-pointer' : 'opacity-30 cursor-not-allowed'
                } ${isToday(date) && !selected ? 'ring-2 ring-blue-200' : ''}`}
              >
                <span className="text-xs font-medium">{DAYS[date.getDay()].slice(0, 3)}</span>
                <span className="text-lg font-bold mt-1">{date.getDate()}</span>
                {isToday(date) && <span className="text-[10px] mt-0.5">Today</span>}
              </button>
            );
          })}
        </div>
      </div>

      {selectedDate && (
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <h3 className="font-semibold text-slate-700 mb-3">Available Times</h3>
          {loadingSlots ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full" />
              <span className="ml-2 text-slate-500">Loading slots...</span>
            </div>
          ) : slots.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <p>No available slots for this date.</p>
              <p className="text-sm mt-1">Try another day.</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {slots.map((slot) => (
                <button
                  key={slot.datetime}
                  type="button"
                  onClick={() => onSlotSelect(slot)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    selectedSlot?.datetime === slot.datetime
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-slate-50 hover:bg-blue-50 hover:text-blue-700 border border-slate-200'
                  }`}
                >
                  {slot.start}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ClientDetails({ data, setData, errors }) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-slate-800">Your Details</h2>
      <p className="text-slate-500">Tell us how to reach you.</p>
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
              value={data.client_name}
              onChange={(e) => setData('client_name', e.target.value)}
              placeholder="John Doe"
              required
            />
            {errors.client_name && <p className="text-sm text-red-500 mt-1">{errors.client_name}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Email Address *</label>
            <input
              type="email"
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
              value={data.client_email}
              onChange={(e) => setData('client_email', e.target.value)}
              placeholder="john@example.com"
              required
            />
            {errors.client_email && <p className="text-sm text-red-500 mt-1">{errors.client_email}</p>}
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Notes (optional)</label>
          <textarea
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
            rows={3}
            value={data.notes}
            onChange={(e) => setData('notes', e.target.value)}
            placeholder="Any special requirements or questions..."
          />
        </div>
      </div>
    </div>
  );
}

function ConfirmationStep({ data, selectedService, selectedSlot, publicUser }) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-slate-800">Review & Confirm</h2>
      <p className="text-slate-500">Please review your booking details before payment.</p>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 text-white">
          <h3 className="font-semibold text-lg">Booking Summary</h3>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 pb-4 border-b">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
              {publicUser?.name?.charAt(0) || 'P'}
            </div>
            <div>
              <p className="font-semibold text-slate-800">{publicUser?.name}</p>
              <p className="text-sm text-slate-500">{publicUser?.headline || 'Service Provider'}</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-slate-500">Service</p>
              <p className="font-semibold text-slate-800">{selectedService?.name}</p>
            </div>
            <div>
              <p className="text-slate-500">Duration</p>
              <p className="font-semibold text-slate-800">{selectedService?.duration} minutes</p>
            </div>
            <div>
              <p className="text-slate-500">Date & Time</p>
              <p className="font-semibold text-slate-800">
                {selectedSlot
                  ? new Date(selectedSlot.datetime).toLocaleDateString('en-US', {
                      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                    }) + ' at ' + selectedSlot.start
                  : data.booking_date}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Price</p>
              <p className="font-semibold text-blue-600 text-lg">${(selectedService?.price / 100).toFixed(2)}</p>
            </div>
          </div>

          <div className="border-t pt-4">
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-500">Your Name</p>
                <p className="font-semibold text-slate-800">{data.client_name}</p>
              </div>
              <div>
                <p className="text-slate-500">Email</p>
                <p className="font-semibold text-slate-800">{data.client_email}</p>
              </div>
            </div>
            {data.notes && (
              <div className="mt-3 text-sm">
                <p className="text-slate-500">Notes</p>
                <p className="text-slate-700">{data.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
        <p className="font-medium">💡 What happens next</p>
        <p className="mt-1">You'll be redirected to Stripe for secure payment. Once confirmed, you'll receive a booking confirmation email.</p>
      </div>
    </div>
  );
}

export default function Booking({ publicUser, services = [], availability = [] }) {
  const [step, setStep] = useState(1);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const { data, setData, errors } = useForm({
    service_id: services[0]?.id ?? '',
    client_name: '',
    client_email: '',
    client_timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    booking_date: '',
    notes: '',
  });

  const selectedService = useMemo(
    () => services.find((s) => s.id === data.service_id),
    [data.service_id, services]
  );

  useEffect(() => {
    if (!selectedDate || !data.service_id) return;
    setLoadingSlots(true);
    setSelectedSlot(null);
    fetch(`/api/services/${data.service_id}/slots?date=${selectedDate}`)
      .then((res) => res.json())
      .then((json) => setSlots(json.slots || []))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [selectedDate, data.service_id]);

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
    setData('booking_date', slot.datetime);
  };

  const canProceed = () => {
    switch (step) {
      case 1: return !!data.service_id;
      case 2: return !!selectedSlot;
      case 3: return !!data.client_name && !!data.client_email;
      case 4: return true;
      default: return false;
    }
  };

  const nextStep = () => { if (canProceed() && step < 4) setStep(step + 1); };
  const prevStep = () => { if (step > 1) setStep(step - 1); };

  const submit = async () => {
    setError('');
    setProcessing(true);
    try {
      const res = await fetch('/bookings/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content ?? '',
        },
        credentials: 'same-origin',
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error || body?.message || 'Unable to start checkout.');
      }
      const json = await res.json();
      if (json.checkout_url) window.location.href = json.checkout_url;
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <header className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-3">
            {publicUser?.avatar_url ? (
              <img src={publicUser.avatar_url} alt="" className="w-12 h-12 rounded-full object-cover" />
            ) : (
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg">
                {publicUser?.name?.charAt(0) || 'P'}
              </div>
            )}
            <div className="text-left">
              <h1 className="text-2xl font-bold text-slate-800">Book with {publicUser?.name}</h1>
              <p className="text-slate-500 text-sm">{publicUser?.headline || 'Service Provider'}</p>
            </div>
          </div>
        </header>

        <StepIndicator currentStep={step} />

        <div className="min-h-[400px]">
          {step === 1 && <ServiceSelection services={services} selectedId={data.service_id} onSelect={(id) => setData('service_id', id)} />}
          {step === 2 && <TimeSelection selectedService={selectedService} selectedDate={selectedDate} onDateSelect={setSelectedDate} selectedSlot={selectedSlot} onSlotSelect={handleSlotSelect} availability={availability} slots={slots} loadingSlots={loadingSlots} />}
          {step === 3 && <ClientDetails data={data} setData={setData} errors={errors} />}
          {step === 4 && <ConfirmationStep data={data} selectedService={selectedService} selectedSlot={selectedSlot} publicUser={publicUser} />}
        </div>

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
            <p className="font-medium">⚠️ Error</p>
            <p>{error}</p>
          </div>
        )}

        <div className="flex items-center justify-between mt-8 pt-6 border-t">
          <button type="button" onClick={prevStep} className={`px-6 py-2.5 rounded-lg font-medium transition ${step === 1 ? 'invisible' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}>
            ← Back
          </button>
          {step < 4 ? (
            <button type="button" onClick={nextStep} disabled={!canProceed()} className="px-8 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-600/20 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition">
              Continue →
            </button>
          ) : (
            <button type="button" onClick={submit} disabled={processing} className="px-8 py-2.5 rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold shadow-md shadow-green-600/20 hover:shadow-lg disabled:opacity-50 transition">
              {processing ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                  Processing...
                </span>
              ) : '💳 Confirm & Pay'}
            </button>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
