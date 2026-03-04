import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  Clock, 
  User, 
  Mail, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
  FileText
} from 'lucide-react';

interface Service {
  id: number;
  name: string;
  duration: number;
  description: string;
}

export default function App() {
  const [step, setStep] = useState(1);
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [loading, setLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    fetch('/api/services')
      .then(res => res.json())
      .then(data => setServices(data));
  }, []);

  useEffect(() => {
    if (selectedDate && selectedService) {
      fetch(`/api/slots?date=${selectedDate}&serviceId=${selectedService.id}`)
        .then(res => res.json())
        .then(data => setAvailableSlots(data));
    }
  }, [selectedDate, selectedService]);

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: selectedService?.id,
          name: formData.name,
          email: formData.email,
          date: selectedDate,
          time: selectedTime
        })
      });
      if (res.ok) {
        setBookingSuccess(true);
        setStep(4);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 font-sans selection:bg-orange-100">
      <header className="bg-white border-b border-black/5 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center text-white font-bold">A</div>
            <span className="font-semibold tracking-tight text-lg">Acme DMV</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-stone-500">
            <span className="hidden sm:inline">Official Government Portal</span>
            <ShieldCheck className="w-4 h-4 text-orange-600" />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        {!bookingSuccess && (
          <div className="mb-12">
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-3xl font-light tracking-tight">
                {step === 1 && "Select a Service"}
                {step === 2 && "Choose Date & Time"}
                {step === 3 && "Confirm Details"}
              </h1>
              <span className="text-sm font-mono text-stone-400 uppercase tracking-widest">Step {step} of 3</span>
            </div>
            <div className="h-1 bg-stone-200 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-orange-600"
                initial={{ width: '33%' }}
                animate={{ width: `${(step / 3) * 100}%` }}
              />
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid gap-4"
            >
              {services.map((service) => (
                <button
                  key={service.id}
                  onClick={() => { setSelectedService(service); nextStep(); }}
                  className="group bg-white p-6 rounded-2xl border border-black/5 shadow-sm hover:shadow-md hover:border-orange-200 transition-all text-left flex items-center justify-between"
                >
                  <div>
                    <h3 className="text-lg font-medium mb-1 group-hover:text-orange-700 transition-colors">{service.name}</h3>
                    <p className="text-stone-500 text-sm">{service.description}</p>
                    <div className="mt-3 flex items-center gap-2 text-xs font-mono text-stone-400 uppercase">
                      <Clock className="w-3 h-3" />
                      {service.duration} Minutes
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-stone-300 group-hover:text-orange-500 transition-colors" />
                </button>
              ))}
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="bg-white p-8 rounded-2xl border border-black/5 shadow-sm space-y-6">
                <div>
                  <label className="block text-xs font-mono text-stone-400 uppercase tracking-widest mb-3">Select Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                    <input 
                      type="date" 
                      min={today}
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>
                </div>

                {selectedDate && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <label className="block text-xs font-mono text-stone-400 uppercase tracking-widest mb-3">Available Times</label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                      {availableSlots.length > 0 ? (
                        availableSlots.map((time) => (
                          <button
                            key={time}
                            onClick={() => setSelectedTime(time)}
                            className={`py-3 rounded-xl text-sm font-medium transition-all ${
                              selectedTime === time 
                                ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' 
                                : 'bg-stone-50 text-stone-600 hover:bg-stone-100 border border-stone-200'
                            }`}
                          >
                            {time}
                          </button>
                        ))
                      ) : (
                        <div className="col-span-full py-8 text-center text-stone-400 flex flex-col items-center gap-2">
                          <AlertCircle className="w-6 h-6" />
                          <p>No slots available for this date.</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="flex justify-between">
                <button onClick={prevStep} className="flex items-center gap-2 text-stone-500 hover:text-stone-800 transition-colors">
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <button 
                  disabled={!selectedDate || !selectedTime}
                  onClick={nextStep}
                  className="bg-orange-600 text-white px-8 py-3 rounded-xl font-medium shadow-lg shadow-orange-100 hover:bg-orange-700 disabled:opacity-50 disabled:shadow-none transition-all"
                >
                  Continue
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="bg-white p-8 rounded-2xl border border-black/5 shadow-sm space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h3 className="text-xs font-mono text-stone-400 uppercase tracking-widest">Appointment Summary</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 text-stone-700">
                        <FileText className="w-4 h-4 text-orange-600" />
                        <span className="font-medium">{selectedService?.name}</span>
                      </div>
                      <div className="flex items-center gap-3 text-stone-700">
                        <Calendar className="w-4 h-4 text-orange-600" />
                        <span>{new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                      </div>
                      <div className="flex items-center gap-3 text-stone-700">
                        <Clock className="w-4 h-4 text-orange-600" />
                        <span>{selectedTime}</span>
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleBooking} className="space-y-4">
                    <h3 className="text-xs font-mono text-stone-400 uppercase tracking-widest">Customer Information</h3>
                    <div className="space-y-4">
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                        <input 
                          required
                          placeholder="Full Name"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full pl-12 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                        />
                      </div>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                        <input 
                          required
                          type="email"
                          placeholder="Email Address"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full pl-12 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                        />
                      </div>
                    </div>
                  </form>
                </div>
              </div>

              <div className="flex justify-between">
                <button onClick={prevStep} className="flex items-center gap-2 text-stone-500 hover:text-stone-800 transition-colors">
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <button 
                  onClick={handleBooking}
                  disabled={loading || !formData.name || !formData.email}
                  className="bg-orange-600 text-white px-12 py-3 rounded-xl font-medium shadow-lg shadow-orange-100 hover:bg-orange-700 disabled:opacity-50 transition-all flex items-center gap-2"
                >
                  {loading ? "Processing..." : "Confirm Booking"}
                </button>
              </div>
            </motion.div>
          )}

          {step === 4 && bookingSuccess && (
            <motion.div 
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white p-12 rounded-3xl border border-black/5 shadow-xl text-center space-y-6"
            >
              <div className="w-20 h-20 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-3xl font-light tracking-tight">Appointment Confirmed</h2>
              <p className="text-stone-500 max-w-md mx-auto">
                Thank you, <span className="text-stone-800 font-medium">{formData.name}</span>. 
                A confirmation email has been sent to <span className="text-stone-800 font-medium">{formData.email}</span>.
              </p>
              <div className="bg-stone-50 p-6 rounded-2xl border border-stone-100 inline-block text-left w-full max-w-sm">
                <div className="text-xs font-mono text-stone-400 uppercase mb-4">Booking Details</div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-stone-400">Service:</span> <span className="font-medium">{selectedService?.name}</span></div>
                  <div className="flex justify-between"><span className="text-stone-400">Date:</span> <span className="font-medium">{selectedDate}</span></div>
                  <div className="flex justify-between"><span className="text-stone-400">Time:</span> <span className="font-medium">{selectedTime}</span></div>
                </div>
              </div>
              <div>
                <button 
                  onClick={() => window.location.reload()}
                  className="text-orange-600 font-medium hover:text-orange-700 transition-colors"
                >
                  Book another appointment
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="max-w-4xl mx-auto px-6 py-12 border-t border-black/5 text-center">
        <p className="text-stone-400 text-sm">© 2026 Acme DMV. All rights reserved. | Privacy Policy | Terms of Service</p>
      </footer>
    </div>
  );
}
