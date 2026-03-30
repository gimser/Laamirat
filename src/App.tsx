import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Car, Clock, Calendar as CalendarIcon, User, Phone, CheckCircle, 
  ChevronRight, ChevronLeft, LayoutDashboard, History, AlertCircle,
  Loader2, Trash2, RefreshCw, LogOut, Filter, Check, X,
  Sparkles, MapPin, Info, MessageSquare, Settings, HelpCircle, 
  ShieldCheck, FileText, Globe, Languages, Palette, Bell, Search, 
  TrendingUp, DollarSign, Star, Instagram, Facebook, Twitter, PhoneCall
} from 'lucide-react';
import { db, syncOfflineBookings, type OfflineBooking } from './offline/db';
import { useLiveQuery } from 'dexie-react-hooks';

export default function App() {
  const [step, setStep] = useState(1);
  const [view, setView] = useState<'home' | 'booking' | 'history' | 'admin' | 'profile'>('home');
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    serviceId: 0,
    extras: [] as string[],
    bookingDate: '',
    timeSlot: '',
    name: '',
    phone: ''
  });
  const [isOnline, setIsOnline] = useState(true);

  // Live query for offline bookings
  const myBookings = useLiveQuery(() => db.bookings.toArray());

  useEffect(() => {
    fetchServices();
    setIsOnline(navigator.onLine);
    const handleOnline = () => {
      setIsOnline(true);
      syncOfflineBookings();
    };
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const fetchServices = async () => {
    try {
      const res = await fetch('/api/services');
      const data = await res.json();
      setServices(data);
    } catch (err) {
      setServices([
        { id: 1, name: 'غسل السيارات (Car Wash)', description: 'تنظيف شامل للهيكل والداخلية', price: 50 },
        { id: 2, name: 'غسل المحركات (Engine Wash)', description: 'تنظيف عميق للمحرك بأدوات متخصصة', price: 100 }
      ]);
    }
  };

  const handleBooking = async () => {
    setLoading(true);
    if (isOnline) {
      try {
        const res = await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        if (res.ok) {
          const result = await res.json();
          await db.bookings.add({ ...formData, synced: true, id: result.id });
          setStep(6);
        } else {
          alert('هذا الوقت محجوز مسبقاً، يرجى اختيار وقت آخر.');
        }
      } catch (err) {
        saveOffline();
      }
    } else {
      saveOffline();
    }
    setLoading(false);
  };

  const saveOffline = async () => {
    await db.bookings.add({ ...formData, synced: false });
    setStep(6);
  };

  const timeSlots = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];
  const steps = [
    { id: 1, label: 'الخدمة' },
    { id: 2, label: 'الإضافات' },
    { id: 3, label: 'الموعد' },
    { id: 4, label: 'البيانات' },
    { id: 5, label: 'التأكيد' }
  ];

  if (view === 'home') return <Home onStart={() => setView('booking')} onHistory={() => setView('history')} onAdmin={() => setView('admin')} onProfile={() => setView('profile')} />;
  if (view === 'admin') return <AdminDashboard onBack={() => setView('home')} />;
  if (view === 'history') return <BookingHistory bookings={myBookings || []} onBack={() => setView('home')} />;
  if (view === 'profile') return <Profile onBack={() => setView('home')} />;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-2">
          <button onClick={() => setView('home')} className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <Car size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">La vache Laamirat</h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Premium Car Wash</p>
            </div>
          </button>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setView('history')}
            className="p-2 text-slate-500 hover:text-blue-600 transition-all hover:bg-blue-50 rounded-lg relative"
          >
            <History size={22} />
            {myBookings?.some(b => !b.synced) && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-amber-500 rounded-full border-2 border-white"></span>
            )}
          </button>
          <button 
            onClick={() => setView('profile')}
            className="p-2 text-slate-500 hover:text-blue-600 transition-all hover:bg-blue-50 rounded-lg"
          >
            <User size={22} />
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto px-6 py-8">
        {/* Progress Bar */}
        {step < 6 && (
          <div className="mb-10">
            <div className="flex justify-between mb-2">
              {steps.map((s) => (
                <div key={s.id} className="flex flex-col items-center gap-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${step >= s.id ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-200 text-slate-500'}`}>
                    {step > s.id ? <Check size={14} /> : s.id}
                  </div>
                  <span className={`text-[10px] font-bold ${step >= s.id ? 'text-blue-600' : 'text-slate-400'}`}>{s.label}</span>
                </div>
              ))}
            </div>
            <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-blue-600"
                initial={{ width: '0%' }}
                animate={{ width: `${(step / 5) * 100}%` }}
              />
            </div>
          </div>
        )}

        {!isOnline && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-700 text-sm flex items-start gap-3 shadow-sm">
            <AlertCircle size={20} className="shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>وضع الأوفلاين:</strong> يمكنك إكمال الحجز الآن، وسيتم إرساله تلقائياً بمجرد عودة الإنترنت.
            </p>
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <h2 className="text-2xl font-black mb-2">ما هي الخدمة المطلوبة؟</h2>
              <p className="text-slate-500 mb-8">اختر نوع الغسيل الذي تفضله لسيارتك</p>
              <div className="grid gap-4">
                {services.map(s => (
                  <button
                    key={s.id}
                    onClick={() => { setFormData({...formData, serviceId: s.id}); setStep(2); }}
                    className={`group p-6 rounded-3xl border-2 text-right transition-all duration-300 relative overflow-hidden ${formData.serviceId === s.id ? 'border-blue-600 bg-blue-50/50' : 'border-white bg-white shadow-sm hover:border-blue-200'}`}
                  >
                    <div className="flex justify-between items-start">
                      <div className={`p-3 rounded-2xl transition-colors ${formData.serviceId === s.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-blue-100 group-hover:text-blue-600'}`}>
                        {s.icon === 'car' ? <Car size={24} /> : s.icon === 'refresh-cw' ? <RefreshCw size={24} /> : s.icon === 'sparkles' ? <Sparkles size={24} /> : <User size={24} />}
                      </div>
                      <div className="text-blue-600 font-black text-xl">{s.price} <span className="text-xs font-normal opacity-70">DH</span></div>
                    </div>
                    <div className="mt-4">
                      <h3 className="font-black text-lg">{s.name}</h3>
                      <p className="text-slate-500 text-sm leading-relaxed mt-1">{s.description}</p>
                    </div>
                    {formData.serviceId === s.id && (
                      <div className="absolute top-0 left-0 w-1 h-full bg-blue-600" />
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="flex items-center gap-4 mb-6">
                <button onClick={() => setStep(1)} className="p-2 bg-white rounded-xl shadow-sm text-slate-400 hover:text-blue-600">
                  <ChevronLeft size={20} />
                </button>
                <h2 className="text-2xl font-black">إضافات مميزة</h2>
              </div>
              <p className="text-slate-500 mb-8">اختر بعض الإضافات لتعزيز تجربة الغسيل</p>
              
              <div className="grid gap-3">
                {[
                  { id: 'wax', name: 'تلميع بالشمع (Waxing)', price: 30, icon: <Sparkles size={20} /> },
                  { id: 'interior', name: 'تعطير داخلي (Fragrance)', price: 10, icon: <Wind size={20} /> },
                  { id: 'tires', name: 'تلميع الإطارات (Tire Shine)', price: 15, icon: <Circle size={20} /> },
                  { id: 'engine', name: 'حماية المحرك (Engine Protect)', price: 40, icon: <ShieldCheck size={20} /> }
                ].map(extra => (
                  <button
                    key={extra.id}
                    onClick={() => {
                      const newExtras = formData.extras.includes(extra.id) 
                        ? formData.extras.filter(e => e !== extra.id)
                        : [...formData.extras, extra.id];
                      setFormData({...formData, extras: newExtras});
                    }}
                    className={`flex items-center justify-between p-5 rounded-2xl border-2 transition-all ${formData.extras.includes(extra.id) ? 'border-blue-600 bg-blue-50' : 'border-white bg-white shadow-sm'}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-lg ${formData.extras.includes(extra.id) ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                        {extra.icon}
                      </div>
                      <div className="text-right">
                        <div className="font-bold">{extra.name}</div>
                        <div className="text-xs text-slate-400">+{extra.price} DH</div>
                      </div>
                    </div>
                    {formData.extras.includes(extra.id) && <Check className="text-blue-600" size={20} />}
                  </button>
                ))}
              </div>

              <button 
                onClick={() => setStep(3)}
                className="w-full mt-10 bg-blue-600 text-white p-5 rounded-2xl font-black shadow-xl shadow-blue-200 flex items-center justify-center gap-3 active:scale-95 transition-transform"
              >
                المتابعة <ChevronRight size={20} />
              </button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="flex items-center gap-4 mb-6">
                <button onClick={() => setStep(2)} className="p-2 bg-white rounded-xl shadow-sm text-slate-400 hover:text-blue-600">
                  <ChevronLeft size={20} />
                </button>
                <h2 className="text-2xl font-black">متى نراك؟</h2>
              </div>
              
              <div className="bg-white p-6 rounded-3xl shadow-sm mb-6 border border-slate-100">
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">تاريخ الحجز</label>
                <div className="relative">
                  <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input 
                    type="date" 
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full p-4 pr-12 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-700"
                    onChange={(e) => setFormData({...formData, bookingDate: e.target.value})}
                    value={formData.bookingDate}
                  />
                </div>
              </div>

              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3 px-2">الوقت المتاح</label>
              <div className="grid grid-cols-3 gap-3">
                {timeSlots.map(t => (
                  <button
                    key={t}
                    onClick={() => setFormData({...formData, timeSlot: t})}
                    className={`p-4 rounded-2xl border-2 font-bold transition-all duration-200 ${formData.timeSlot === t ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-white border-white shadow-sm hover:border-blue-100'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              
              <button 
                disabled={!formData.bookingDate || !formData.timeSlot}
                onClick={() => setStep(4)}
                className="w-full mt-10 bg-blue-600 text-white p-5 rounded-2xl font-black shadow-xl shadow-blue-200 disabled:opacity-50 flex items-center justify-center gap-3 active:scale-95 transition-transform"
              >
                المتابعة <ChevronRight size={20} />
              </button>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="flex items-center gap-4 mb-6">
                <button onClick={() => setStep(3)} className="p-2 bg-white rounded-xl shadow-sm text-slate-400 hover:text-blue-600">
                  <ChevronLeft size={20} />
                </button>
                <h2 className="text-2xl font-black">أخبرنا عنك</h2>
              </div>

              <div className="space-y-4">
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 group focus-within:border-blue-400 transition-colors">
                  <div className="p-2 bg-slate-50 rounded-lg text-slate-400 group-focus-within:text-blue-600">
                    <User size={20} />
                  </div>
                  <div className="flex-1">
                    <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">الاسم الكامل</label>
                    <input 
                      placeholder="مثال: محمد أحمد"
                      className="w-full outline-none font-bold text-slate-700"
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      value={formData.name}
                    />
                  </div>
                </div>
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 group focus-within:border-blue-400 transition-colors">
                  <div className="p-2 bg-slate-50 rounded-lg text-slate-400 group-focus-within:text-blue-600">
                    <Phone size={20} />
                  </div>
                  <div className="flex-1">
                    <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">رقم الهاتف</label>
                    <input 
                      placeholder="06XXXXXXXX"
                      type="tel"
                      className="w-full outline-none font-bold text-slate-700"
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      value={formData.phone}
                    />
                  </div>
                </div>
              </div>
              <button 
                disabled={!formData.name || !formData.phone}
                onClick={() => setStep(5)}
                className="w-full mt-10 bg-blue-600 text-white p-5 rounded-2xl font-black shadow-xl shadow-blue-200 disabled:opacity-50 active:scale-95 transition-transform"
              >
                مراجعة الحجز
              </button>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div 
              key="step5"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className="flex items-center gap-4 mb-6">
                <button onClick={() => setStep(4)} className="p-2 bg-white rounded-xl shadow-sm text-slate-400 hover:text-blue-600">
                  <ChevronLeft size={20} />
                </button>
                <h2 className="text-2xl font-black">تأكيد التفاصيل</h2>
              </div>

              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6 mb-10 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 opacity-50" />
                
                <div className="relative">
                  <div className="flex justify-between items-center mb-6">
                    <div className="p-4 bg-blue-600 text-white rounded-2xl shadow-lg">
                      <Car size={32} />
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-black text-slate-400 uppercase mb-1">المبلغ الإجمالي</div>
                      <div className="text-3xl font-black text-blue-600">
                        {(services.find(s => s.id === formData.serviceId)?.price || 0) + 
                         formData.extras.length * 20 /* Mock extra price */} DH
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                      <span className="text-slate-500 text-sm font-bold">الخدمة</span>
                      <span className="font-black">{services.find(s => s.id === formData.serviceId)?.name}</span>
                    </div>
                    {formData.extras.length > 0 && (
                      <div className="flex justify-between items-start p-3 bg-slate-50 rounded-xl">
                        <span className="text-slate-500 text-sm font-bold">الإضافات</span>
                        <div className="text-right">
                          {formData.extras.map(e => (
                            <div key={e} className="font-black text-xs">{e}</div>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                      <span className="text-slate-500 text-sm font-bold">الموعد</span>
                      <span className="font-black">{formData.bookingDate} في {formData.timeSlot}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                      <span className="text-slate-500 text-sm font-bold">العميل</span>
                      <span className="font-black">{formData.name}</span>
                    </div>
                  </div>
                </div>
              </div>

              <button 
                onClick={handleBooking}
                disabled={loading}
                className="w-full bg-green-600 text-white p-5 rounded-2xl font-black shadow-xl shadow-green-200 flex items-center justify-center gap-3 active:scale-95 transition-transform"
              >
                {loading ? <Loader2 className="animate-spin" /> : <CheckCircle size={24} />}
                {loading ? 'جاري الحجز...' : 'تأكيد الحجز الآن'}
              </button>
            </motion.div>
          )}

          {step === 6 && (
            <motion.div 
              key="step5"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12"
            >
              <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                <CheckCircle size={56} />
              </div>
              <h2 className="text-3xl font-black mb-3">تم الحجز بنجاح!</h2>
              <p className="text-slate-500 mb-10 leading-relaxed px-4">
                شكراً لاختياركم <span className="font-bold text-blue-600">La vache Laamirat</span>. سنقوم بالتواصل معكم قريباً لتأكيد الموعد.
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => { setStep(1); setFormData({ serviceId: 0, extras: [], bookingDate: '', timeSlot: '', name: '', phone: '' }); }}
                  className="bg-slate-900 text-white w-full py-5 rounded-2xl font-black shadow-xl shadow-slate-200"
                >
                  حجز جديد
                </button>
                <button 
                  onClick={() => setView('history')}
                  className="text-blue-600 font-bold py-3"
                >
                  عرض حجوزاتي
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function Home({ onStart, onHistory, onAdmin, onProfile }: any) {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <header className="bg-white px-6 py-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <Car size={24} />
          </div>
          <h1 className="text-xl font-black">La vache Laamirat</h1>
        </div>
        <button onClick={onProfile} className="p-2 bg-slate-100 rounded-xl text-slate-500">
          <User size={22} />
        </button>
      </header>

      <main className="px-6 py-8 pb-32">
        <div className="relative rounded-[3rem] overflow-hidden bg-blue-600 p-8 mb-10 shadow-2xl shadow-blue-200">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
          <div className="relative z-10">
            <h2 className="text-3xl font-black text-white mb-4 leading-tight">غسيل سيارتك لم يكن أسهل من قبل!</h2>
            <p className="text-blue-100 mb-8 font-medium">احجز موعدك الآن واستمتع بخدمة احترافية وسريعة.</p>
            <button 
              onClick={onStart}
              className="bg-white text-blue-600 px-8 py-4 rounded-2xl font-black shadow-xl active:scale-95 transition-transform flex items-center gap-2"
            >
              احجز الآن <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-10">
          <button onClick={onHistory} className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col items-center gap-3">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
              <History size={24} />
            </div>
            <span className="font-black text-sm">حجوزاتي</span>
          </button>
          <button onClick={onAdmin} className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col items-center gap-3">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
              <LayoutDashboard size={24} />
            </div>
            <span className="font-black text-sm">لوحة الإدارة</span>
          </button>
        </div>

        <section className="mb-10">
          <h3 className="text-xl font-black mb-6">لماذا تختارنا؟</h3>
          <div className="space-y-4">
            {[
              { icon: <Clock className="text-blue-600" />, title: 'سرعة في الأداء', desc: 'نحن نقدر وقتك، لذا نلتزم بالمواعيد بدقة.' },
              { icon: <Sparkles className="text-amber-500" />, title: 'جودة استثنائية', desc: 'نستخدم أفضل المواد لضمان لمعان يدوم طويلاً.' },
              { icon: <ShieldCheck className="text-green-600" />, title: 'أمان تام', desc: 'سيارتك في أيدٍ أمينة مع فريقنا المحترف.' }
            ].map((item, i) => (
              <div key={i} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex gap-4">
                <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center shrink-0">
                  {item.icon}
                </div>
                <div>
                  <h4 className="font-black text-sm">{item.title}</h4>
                  <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-10">
          <h3 className="text-xl font-black mb-6">موقعنا</h3>
          <div className="bg-white p-4 rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
            <div className="h-48 bg-slate-100 rounded-2xl mb-4 flex items-center justify-center text-slate-400">
              <MapPin size={48} className="animate-bounce" />
            </div>
            <div className="flex items-center gap-3 px-2">
              <MapPin size={18} className="text-blue-600" />
              <p className="text-sm font-bold text-slate-600">شارع الأمير، الدار البيضاء، المغرب</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 text-white p-10 text-center rounded-t-[3rem]">
        <div className="flex justify-center gap-6 mb-8">
          <Instagram size={24} className="text-slate-400 hover:text-white transition-colors" />
          <Facebook size={24} className="text-slate-400 hover:text-white transition-colors" />
          <Twitter size={24} className="text-slate-400 hover:text-white transition-colors" />
        </div>
        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">© 2026 La vache Laamirat</p>
        <p className="text-slate-400 text-[10px]">جميع الحقوق محفوظة</p>
      </footer>
    </div>
  );
}

function Profile({ onBack }: any) {
  const [user, setUser] = useState({ name: '', phone: '' });

  useEffect(() => {
    const saved = localStorage.getItem('user_profile');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const save = () => {
    localStorage.setItem('user_profile', JSON.stringify(user));
    alert('تم حفظ البيانات بنجاح');
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <header className="bg-white border-b px-6 py-5 flex items-center gap-4 sticky top-0 z-10 shadow-sm">
        <button onClick={onBack} className="p-2 bg-slate-50 rounded-xl text-slate-400">
          <ChevronLeft size={20} />
        </button>
        <h1 className="text-xl font-black">الملف الشخصي</h1>
      </header>
      <main className="p-6 max-w-md mx-auto">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 mb-6 text-center">
          <div className="w-24 h-24 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-lg">
            <User size={48} />
          </div>
          <h2 className="text-xl font-black">{user.name || 'ضيف'}</h2>
          <p className="text-slate-400 font-bold text-sm">{user.phone || 'لم يتم تحديد الهاتف'}</p>
        </div>

        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">الاسم الكامل</label>
            <input 
              value={user.name}
              onChange={(e) => setUser({...user, name: e.target.value})}
              className="w-full font-bold text-slate-700 outline-none"
              placeholder="أدخل اسمك"
            />
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">رقم الهاتف</label>
            <input 
              value={user.phone}
              onChange={(e) => setUser({...user, phone: e.target.value})}
              className="w-full font-bold text-slate-700 outline-none"
              placeholder="06XXXXXXXX"
            />
          </div>
          <button 
            onClick={save}
            className="w-full bg-blue-600 text-white p-5 rounded-2xl font-black shadow-xl shadow-blue-200 active:scale-95 transition-transform"
          >
            حفظ التغييرات
          </button>
        </div>

        <div className="mt-10 space-y-2">
          <button className="w-full flex items-center justify-between p-5 bg-white rounded-2xl text-slate-600 font-bold text-sm">
            <div className="flex items-center gap-3">
              <Languages size={18} className="text-slate-400" /> اللغة
            </div>
            <span className="text-blue-600">العربية</span>
          </button>
          <button className="w-full flex items-center justify-between p-5 bg-white rounded-2xl text-slate-600 font-bold text-sm">
            <div className="flex items-center gap-3">
              <Bell size={18} className="text-slate-400" /> الإشعارات
            </div>
            <div className="w-10 h-6 bg-green-500 rounded-full relative">
              <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
            </div>
          </button>
          <button className="w-full flex items-center justify-between p-5 bg-white rounded-2xl text-slate-600 font-bold text-sm">
            <div className="flex items-center gap-3">
              <HelpCircle size={18} className="text-slate-400" /> المساعدة والدعم
            </div>
            <ChevronRight size={18} className="text-slate-300" />
          </button>
        </div>
      </main>
    </div>
  );
}

function Wind(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/></svg>; }
function Circle(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/></svg>; }

function BookingHistory({ bookings, onBack }: { bookings: OfflineBooking[], onBack: () => void }) {
  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <header className="bg-white border-b px-6 py-5 flex items-center gap-4 sticky top-0 z-10 shadow-sm">
        <button onClick={onBack} className="p-2 bg-slate-50 rounded-xl text-slate-400">
          <ChevronLeft size={20} />
        </button>
        <h1 className="text-xl font-black">حجوزاتي</h1>
      </header>
      <main className="p-6 max-w-md mx-auto">
        <div className="space-y-4">
          {bookings.length === 0 && (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                <History size={40} />
              </div>
              <p className="text-slate-400 font-bold">لا توجد حجوزات سابقة</p>
            </div>
          )}
          {bookings.map((b, i) => (
            <div key={i} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase mb-1">الموعد</div>
                  <div className="font-black text-slate-800">{b.bookingDate}</div>
                  <div className="text-blue-600 font-bold">{b.timeSlot}</div>
                </div>
                <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${b.synced ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
                  {b.synced ? 'مؤكد' : 'في انتظار المزامنة'}
                </div>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-slate-50">
                <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                  <Car size={16} />
                </div>
                <div className="text-sm font-bold text-slate-600">
                  {b.serviceId === 1 ? 'غسل السيارات' : 'غسل المحركات'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

function AdminDashboard({ onBack }: { onBack: () => void }) {
  const [bookings, setBookings] = useState<any[]>([]);
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, [filterDate]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/bookings?date=${filterDate}`);
      const data = await res.json();
      setBookings(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const updateStatus = async (id: number, status: string) => {
    await fetch(`/api/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    fetchBookings();
  };

  const statusColors: any = {
    pending: 'bg-amber-100 text-amber-600',
    confirmed: 'bg-blue-100 text-blue-600',
    completed: 'bg-green-100 text-green-600',
    cancelled: 'bg-red-100 text-red-600'
  };

  const filteredBookings = bookings.filter(b => 
    b.user.name.includes(searchTerm) || b.user.phone.includes(searchTerm)
  );

  const totalRevenue = bookings
    .filter(b => b.status === 'completed')
    .reduce((acc, b) => acc + parseFloat(b.service.price), 0);

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <header className="bg-white border-b px-6 py-5 flex justify-between items-center sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white">
            <LayoutDashboard size={18} />
          </div>
          <h1 className="text-lg font-black">لوحة الإدارة</h1>
        </div>
        <button onClick={onBack} className="flex items-center gap-2 text-red-500 font-bold text-sm">
          <LogOut size={16} /> خروج
        </button>
      </header>

      <main className="p-6 max-w-2xl mx-auto">
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <TrendingUp size={18} />
              </div>
              <span className="text-xs font-black text-slate-400 uppercase">إجمالي الحجوزات</span>
            </div>
            <div className="text-3xl font-black">{bookings.length}</div>
          </div>
          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                <DollarSign size={18} />
              </div>
              <span className="text-xs font-black text-slate-400 uppercase">الإيرادات المحققة</span>
            </div>
            <div className="text-3xl font-black text-green-600">{totalRevenue} <span className="text-sm font-normal">DH</span></div>
          </div>
        </div>

        <div className="space-y-4 mb-8">
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-3">
            <Filter size={18} className="text-slate-400" />
            <input 
              type="date" 
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="outline-none font-bold text-slate-700 flex-1"
            />
          </div>
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-3">
            <Search size={18} className="text-slate-400" />
            <input 
              placeholder="بحث بالاسم أو الهاتف..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="outline-none font-bold text-slate-700 flex-1"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-blue-600" size={40} />
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map(b => (
              <div key={b.id} className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 group hover:border-blue-200 transition-all">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
                      <User size={24} />
                    </div>
                    <div>
                      <h3 className="font-black text-lg">{b.user.name}</h3>
                      <a href={`tel:${b.user.phone}`} className="text-blue-600 font-bold text-sm flex items-center gap-1">
                        <Phone size={14} /> {b.user.phone}
                      </a>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-black text-slate-900">{b.timeSlot}</div>
                    <div className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase mt-1 ${statusColors[b.status]}`}>
                      {b.status}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Car size={18} className="text-slate-400" />
                    <span className="font-bold text-sm text-slate-600">{b.service.name}</span>
                  </div>
                  {b.extras && b.extras.length > 0 && (
                    <div className="flex gap-1">
                      {b.extras.map((e: string) => (
                        <span key={e} className="text-[8px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-black uppercase">{e}</span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => updateStatus(b.id, 'confirmed')}
                    className={`p-3 rounded-xl text-xs font-black transition-all ${b.status === 'confirmed' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-100 text-slate-500 hover:bg-blue-50'}`}
                  >
                    تأكيد
                  </button>
                  <button 
                    onClick={() => updateStatus(b.id, 'completed')}
                    className={`p-3 rounded-xl text-xs font-black transition-all ${b.status === 'completed' ? 'bg-green-600 text-white' : 'bg-white border border-slate-100 text-slate-500 hover:bg-green-50'}`}
                  >
                    تم الغسل
                  </button>
                  <button 
                    onClick={() => updateStatus(b.id, 'cancelled')}
                    className={`p-3 rounded-xl text-xs font-black transition-all ${b.status === 'cancelled' ? 'bg-red-600 text-white' : 'bg-white border border-slate-100 text-slate-500 hover:bg-red-50'}`}
                  >
                    إلغاء
                  </button>
                  <button 
                    onClick={() => updateStatus(b.id, 'pending')}
                    className={`p-3 rounded-xl text-xs font-black transition-all ${b.status === 'pending' ? 'bg-amber-600 text-white' : 'bg-white border border-slate-100 text-slate-500 hover:bg-amber-50'}`}
                  >
                    قيد الانتظار
                  </button>
                </div>
              </div>
            ))}
            {filteredBookings.length === 0 && (
              <div className="text-center py-20 bg-white rounded-[2rem] border border-dashed border-slate-200">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                  <CalendarIcon size={32} />
                </div>
                <p className="text-slate-400 font-bold">لا توجد حجوزات مطابقة</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
