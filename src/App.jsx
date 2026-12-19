import React, { useState, useEffect } from 'react';
import { Calendar, Users, DollarSign, Home, LogOut, Menu, X, Plus, Trash2, Download, AlertCircle, Clock, Key, Phone, Printer, TrendingUp, Bell, CreditCard, Star, Globe, Edit2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import * as XLSX from 'xlsx';

const OutsideInnApp = () => {
  // ===== HOTEL IMAGE URL =====
  const HOTEL_IMAGE_URL = 'https://your-image-url-here.jpg';
  const CANCELLATION_POLICY_URL = 'https://rangelyoutsideinn.com/cancellation-policy';
  // ============================

  const [currentView, setCurrentView] = useState('public');
  const [adminPassword, setAdminPassword] = useState('');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [showPasswordInput, setShowPasswordInput] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminView, setAdminView] = useState('dashboard');
  const [incomeReportView, setIncomeReportView] = useState('summary');
  const [language, setLanguage] = useState('en');
  const [paymentDialog, setPaymentDialog] = useState({ open: false, bookingId: null, amount: 0, method: 'credit-card' });
  
  // Year and month selection
  const currentDate = new Date();
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth());
  
  // Chart metrics state
  const [chartMetrics2024, setChartMetrics2024] = useState({ revenue: true, occupancy: true, adr: false, bookings: false });
  const [chartMetrics2025, setChartMetrics2025] = useState({ revenue: true, occupancy: true, adr: false, bookings: false });

  const [contractorSchedule, setContractorSchedule] = useState(() => {
    const saved = localStorage.getItem('contractorSchedule');
    return saved ? JSON.parse(saved) : {};
  });

  const [bookings, setBookings] = useState(() => {
    const saved = localStorage.getItem('bookings');
    return saved ? JSON.parse(saved) : [];
  });

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('notifications');
    return saved ? JSON.parse(saved) : [];
  });

  const [guests, setGuests] = useState(() => {
    const saved = localStorage.getItem('guests');
    return saved ? JSON.parse(saved) : [];
  });

  const [reviews, setReviews] = useState(() => {
    const saved = localStorage.getItem('reviews');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentBooking, setCurrentBooking] = useState({
    guestName: '',
    email: '',
    phone: '',
    checkIn: '',
    checkOut: '',
    roomType: 'queen',
    roomNumber: '100',
    quantity: 1,
    petFriendly: false,
    notes: '',
    bookingType: 'leisure',
    paid: false,
    paymentMethod: 'credit-card',
    paymentAmount: 0,
    depositRequired: true,
    checkedIn: false,
    checkedOut: false,
  });

  const [newReview, setNewReview] = useState({ guestName: '', rating: 5, review: '', bookingId: '' });

  const [contractors, setContractors] = useState(() => {
    const saved = localStorage.getItem('contractors');
    return saved ? JSON.parse(saved) : [];
  });

  const [newContractor, setNewContractor] = useState({ name: '', role: '', email: '', phone: '', hourlyRate: '', schedule: [], paymentHistory: [] });
  const [selectedContractorSchedule, setSelectedContractorSchedule] = useState(null);
  const [newScheduleEntry, setNewScheduleEntry] = useState({ date: '', hoursWorked: '', description: '' });
  const [contractorPaymentDialogOpen, setContractorPaymentDialogOpen] = useState({ open: false, contractorId: null });

  const [maintenanceLog, setMaintenanceLog] = useState(() => {
    const saved = localStorage.getItem('maintenanceLog');
    return saved ? JSON.parse(saved) : [];
  });

  const [newMaintenance, setNewMaintenance] = useState({ roomNumber: '100', issue: '', status: 'open' });

  const [incomeData, setIncomeData] = useState(() => {
    const saved = localStorage.getItem('incomeData');
    return saved ? JSON.parse(saved) : {};
  });

  const [expenseData, setExpenseData] = useState(() => {
    const saved = localStorage.getItem('expenseData');
    return saved ? JSON.parse(saved) : [];
  });

  const [newExpense, setNewExpense] = useState({
    date: new Date().toISOString().split('T')[0],
    category: 'utilities',
    description: '',
    amount: '',
    notes: '',
  });

  // LANGUAGE TRANSLATIONS
  const translations = {
    en: {
      welcome: 'Welcome to OutSide Inn',
      tagline: 'Explore and Rest Cozy',
      reserveRoom: 'Reserve Your Room',
      amenities: 'Our Amenities',
      dining: 'Walking Distance Dining',
      guestName: 'Guest Name',
      email: 'Email',
      phone: 'Phone',
      checkIn: 'Check-in Date',
      checkOut: 'Check-out Date',
      selectRoom: 'Select Room Type',
      reserveNow: 'Reserve Now',
      adminDashboard: 'Admin Dashboard',
      logout: 'Logout',
      bookings: 'Bookings',
      roomStatus: 'Room Status',
      checkinOut: 'Check-in/Out',
      guests: 'Guests',
      cleaning: 'Cleaning',
      income: 'Income',
      staff: 'Contractors',
      reviews: 'Reviews',
      payments: 'Payments',
      yourEmail: 'Your email address',
      yourPhone: 'Your phone number',
      petFriendly: 'Pet Friendly?',
      specialRequests: 'Special Requests',
      totalNights: 'Total for',
      nights: 'nights',
      selectAvailable: 'Only available rooms are shown',
      paymentMethod: 'Payment Method',
      paymentStatus: 'Payment Status',
      paymentGateway: 'Payment Gateway (Stripe)',
      notificationAlert: 'Notification Alert!',
      checkInTime: 'Guest checking in',
      checkOutTime: 'Guest checking out',
      paymentReceived: 'Payment received',
      takePayment: 'Take Payment',
      amount: 'Amount',
      method: 'Method',
      submit: 'Submit Payment',
      cancel: 'Cancel',
    },
    es: {
      welcome: 'Bienvenido a OutSide Inn',
      tagline: 'Explora y Descansa Cómodo',
      reserveRoom: 'Reserva tu Habitación',
      amenities: 'Nuestras Comodidades',
      dining: 'Comida a Poca Distancia',
      guestName: 'Nombre del Huésped',
      email: 'Correo Electrónico',
      phone: 'Teléfono',
      checkIn: 'Fecha de Entrada',
      checkOut: 'Fecha de Salida',
      selectRoom: 'Selecciona Tipo de Habitación',
      reserveNow: 'Reservar Ahora',
      adminDashboard: 'Panel de Administración',
      logout: 'Cerrar Sesión',
      bookings: 'Reservas',
      roomStatus: 'Estado de Habitaciones',
      checkinOut: 'Entrada/Salida',
      guests: 'Huéspedes',
      cleaning: 'Limpieza',
      income: 'Ingresos',
      staff: 'Contratistas',
      reviews: 'Opiniones',
      payments: 'Pagos',
      yourEmail: 'Tu dirección de correo',
      yourPhone: 'Tu número de teléfono',
      petFriendly: '¿Se permiten mascotas?',
      specialRequests: 'Solicitudes Especiales',
      totalNights: 'Total para',
      nights: 'noches',
      selectAvailable: 'Solo se muestran habitaciones disponibles',
      paymentMethod: 'Método de Pago',
      paymentStatus: 'Estado del Pago',
      paymentGateway: 'Pasarela de Pago (Stripe)',
      notificationAlert: '¡Alerta de Notificación!',
      checkInTime: 'Huésped entrando',
      checkOutTime: 'Huésped saliendo',
      paymentReceived: 'Pago recibido',
      takePayment: 'Tomar Pago',
      amount: 'Cantidad',
      method: 'Método',
      submit: 'Enviar Pago',
      cancel: 'Cancelar',
    }
  };

  const t = translations[language];

  const ROOM_TYPES = {
    'queen': { name: 'Queen Bed Room', price: 99 },
    'king': { name: 'King Bed Room', price: 99 },
    'queen-kit': { name: 'Queen with Kitchenette', price: 99 },
    'king-kit': { name: 'King with Kitchenette', price: 99 },
  };

  const ROOM_NUMBERS = {
    '100': 'queen', '101': 'queen', '102': 'queen', '103': 'queen', '104': 'queen',
    '105': 'queen', '106': 'queen', '107': 'queen', '108': 'queen', '109': 'queen', '110': 'queen',
    '200': 'king', '201': 'king', '202': 'king', '203': 'king', '204': 'king',
    '205': 'king', '206': 'king', '207': 'king', '208': 'king', '209': 'king', '210': 'king',
    '300': 'queen-kit', '301': 'queen-kit', '302': 'queen-kit', '303': 'queen-kit', '304': 'queen-kit',
    '305': 'queen-kit', '306': 'queen-kit', '307': 'queen-kit', '308': 'queen-kit', '309': 'queen-kit', '310': 'queen-kit',
    '400': 'king-kit', '401': 'king-kit', '402': 'king-kit', '403': 'king-kit', '404': 'king-kit',
    '405': 'king-kit', '406': 'king-kit', '407': 'king-kit', '408': 'king-kit', '409': 'king-kit', '410': 'king-kit',
  };

  const TOTAL_ROOMS = 44;
  const ROOM_DESCRIPTIONS = {
    'queen': 'Comfortable queen bed, perfect for couples',
    'king': 'Spacious king bed for ultimate comfort',
    'queen-kit': 'Queen bed with full kitchenette - ideal for longer stays',
    'king-kit': 'King bed with kitchenette for families',
  };

  const AMENITIES = [
    '24-Hour Front Desk',
    'Free Fiber Optic High-Speed Internet',
    'Flat-screen TV',
    'Hair Dryer',
    'Free Parking',
    'Wheelchair Accessible Rooms',
    'Pet-Friendly ($25 extra)',
    'Select Rooms with Kitchenettes',
  ];

  const PAYMENT_METHODS = [
    { id: 'credit-card', name: 'Credit Card (Stripe)', icon: '💳' },
    { id: 'debit-card', name: 'Debit Card (Stripe)', icon: '💳' },
    { id: 'paypal', name: 'PayPal', icon: '🅿️' },
    { id: 'cash', name: 'Cash at Check-in', icon: '💵' },
    { id: 'check', name: 'Check', icon: '✓' },
  ];

  const LOCAL_DINING = [
    {
      name: 'Main Street Cafe',
      type: 'Coffee & Cafe',
      address: '124 W Main St',
      phone: '(970) 675-2799',
      hours: 'Tue-Sun 7am-2pm',
      distance: '~5 min walk',
      notes: 'Great for breakfast and coffee',
    },
    {
      name: 'Gios Family Dining',
      type: 'Italian/Pizza/American',
      address: '855 E Main St',
      phone: '(970) 675-2670',
      hours: 'Tue-Sat 11am-8pm',
      distance: '~10 min walk',
      notes: 'Homemade sauces, gluten-free options',
    },
    {
      name: 'El Agave Mexican Restaurant',
      type: 'Authentic Mexican',
      address: '302 W Main St',
      phone: '(970) 675-8870',
      hours: 'Daily 11am-9pm',
      distance: '~8 min walk',
      notes: 'Fresh Mexican food, homemade margaritas',
    },
    {
      name: 'Main Street Pub',
      type: 'Bar & Grill',
      address: '707 E Main St',
      phone: 'Call locally',
      hours: 'Call for hours',
      distance: '~10 min walk',
      notes: 'Pool tables, wings, Sunday ribeye',
    },
  ];

  useEffect(() => {
    localStorage.setItem('bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('guests', JSON.stringify(guests));
  }, [guests]);

  useEffect(() => {
    localStorage.setItem('reviews', JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem('contractors', JSON.stringify(contractors));
  }, [contractors]);

  useEffect(() => {
    localStorage.setItem('contractorSchedule', JSON.stringify(contractorSchedule));
  }, [contractorSchedule]);

  useEffect(() => {
    localStorage.setItem('maintenanceLog', JSON.stringify(maintenanceLog));
  }, [maintenanceLog]);

  useEffect(() => {
    localStorage.setItem('incomeData', JSON.stringify(incomeData));
  }, [incomeData]);

  useEffect(() => {
    localStorage.setItem('expenseData', JSON.stringify(expenseData));
  }, [expenseData]);

  // ===== ENHANCED REPORTING HELPER FUNCTIONS =====
  
  const getBookingsForMonth = (year, month) => {
    return bookings.filter(b => {
      const checkInDate = new Date(b.checkIn);
      return checkInDate.getFullYear() === year && checkInDate.getMonth() === month;
    });
  };

  const calculateRoomNights = (year, month) => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return TOTAL_ROOMS * daysInMonth;
  };

  const calculateOccupiedNights = (year, month) => {
    let occupiedNights = 0;
    
    bookings.forEach(booking => {
      const checkIn = new Date(booking.checkIn);
      const checkOut = new Date(booking.checkOut);
      
      const monthStart = new Date(year, month, 1);
      const monthEnd = new Date(year, month + 1, 0);
      
      if (checkOut > monthStart && checkIn <= monthEnd) {
        const startDate = checkIn < monthStart ? monthStart : checkIn;
        const endDate = checkOut > monthEnd ? monthEnd : checkOut;
        
        const nights = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
        occupiedNights += nights * booking.quantity;
      }
    });
    
    return occupiedNights;
  };

  const calculateMonthlyOccupancy = (year, month) => {
    const totalNights = calculateRoomNights(year, month);
    const occupiedNights = calculateOccupiedNights(year, month);
    
    if (totalNights === 0) return 0;
    return ((occupiedNights / totalNights) * 100).toFixed(1);
  };

  const calculateMonthlyRevenue = (year, month) => {
    let revenue = 0;
    
    const monthStart = new Date(year, month, 1);
    const monthEnd = new Date(year, month + 1, 0);
    
    Object.entries(incomeData).forEach(([dateStr, amount]) => {
      const date = new Date(dateStr);
      if (date >= monthStart && date <= monthEnd) {
        revenue += amount;
      }
    });
    
    return revenue;
  };

  const generateMonthlyReport = (year, month) => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const bookingsThisMonth = getBookingsForMonth(year, month);
    const totalNights = calculateRoomNights(year, month);
    const occupiedNights = calculateOccupiedNights(year, month);
    const occupancy = calculateMonthlyOccupancy(year, month);
    const revenue = calculateMonthlyRevenue(year, month);
    
    return {
      month: monthNames[month],
      year,
      fullMonth: `${monthNames[month]} ${year}`,
      bookings: bookingsThisMonth.length,
      totalNights,
      occupiedNights,
      occupancy: parseFloat(occupancy),
      revenue: parseFloat(revenue.toFixed(2)),
      adr: bookingsThisMonth.length > 0 ? parseFloat((revenue / bookingsThisMonth.length).toFixed(2)) : 0,
      avgStay: bookingsThisMonth.length > 0 ? parseFloat((occupiedNights / bookingsThisMonth.length).toFixed(1)) : 0,
    };
  };

  const generateAllMonthlyReports = () => {
    const reports = [];
    const today = new Date();
    const currentYear = today.getFullYear();
    const previousYear = currentYear - 1;
    
    for (let year of [previousYear, currentYear]) {
      for (let month = 0; month < 12; month++) {
        reports.push(generateMonthlyReport(year, month));
      }
    }
    
    return reports;
  };

  const calculateYoYComparison = () => {
    const monthlyReports = generateAllMonthlyReports();
    const comparison = [];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const currentYear = new Date().getFullYear();
    const previousYear = currentYear - 1;
    
    for (let month = 0; month < 12; month++) {
      const prevReport = monthlyReports.find(r => r.year === previousYear && r.month === months[month]);
      const currReport = monthlyReports.find(r => r.year === currentYear && r.month === months[month]);
      
      const prevOccupancy = prevReport?.occupancy || 0;
      const currOccupancy = currReport?.occupancy || 0;
      const occupancyChange = currOccupancy - prevOccupancy;
      
      const prevRevenue = prevReport?.revenue || 0;
      const currRevenue = currReport?.revenue || 0;
      const revenueChange = currRevenue - prevRevenue;
      
      comparison.push({
        month: months[month],
        prevYear: {
          occupancy: prevOccupancy,
          revenue: prevRevenue,
          bookings: prevReport?.bookings || 0,
        },
        currYear: {
          occupancy: currOccupancy,
          revenue: currRevenue,
          bookings: currReport?.bookings || 0,
        },
        change: {
          occupancy: parseFloat(occupancyChange.toFixed(1)),
          revenue: parseFloat(revenueChange.toFixed(2)),
          bookings: (currReport?.bookings || 0) - (prevReport?.bookings || 0),
        },
        trend: occupancyChange > 0 ? 'up' : occupancyChange < 0 ? 'down' : 'same',
      });
    }
    
    return comparison;
  };

  const enhancedCalculateReports = () => {
    const today = new Date();
    const thisMonth = today.getMonth();
    const thisYear = today.getFullYear();
    const thisWeek = today.getDate() - today.getDay();
    
    let weekly = 0, monthly = 0, yearly = 0;
    
    Object.entries(incomeData).forEach(([date, value]) => {
      const dateObj = new Date(date);
      
      yearly += value;
      
      if (dateObj.getMonth() === thisMonth && dateObj.getFullYear() === thisYear) {
        monthly += value;
      }
      
      if (dateObj.getDate() >= thisWeek && dateObj.getMonth() === thisMonth && dateObj.getFullYear() === thisYear) {
        weekly += value;
      }
    });
    
    const occupiedToday = bookings.filter(b => {
      const today = new Date().toISOString().split('T')[0];
      return b.checkIn <= today && b.checkOut > today;
    }).length;
    
    const occupancyRateToday = ((occupiedToday / TOTAL_ROOMS) * 100).toFixed(1);
    const monthlyOccupancy = calculateMonthlyOccupancy(thisYear, thisMonth);
    
    const monthlyReports = generateAllMonthlyReports();
    const yoyComparison = calculateYoYComparison();
    
    const totalGuests = bookings.length;
    const totalNights = bookings.reduce((sum, b) => sum + (b.nights || 0), 0);
    const avgNights = totalNights > 0 ? (totalNights / totalGuests).toFixed(1) : 0;
    
    const totalIncome = Object.values(incomeData).reduce((a, b) => a + b, 0);
    const adr = totalGuests > 0 ? (totalIncome / totalGuests).toFixed(2) : 0;
    const daysInMonth = new Date(thisYear, thisMonth + 1, 0).getDate();
    const revpar = ((monthly / TOTAL_ROOMS) / daysInMonth).toFixed(2);
    
    const currentYearReports = monthlyReports.filter(r => r.year === thisYear);
    const bestMonth = currentYearReports.reduce((prev, current) => 
      (prev.revenue > current.revenue) ? prev : current
    );
    const worstMonth = currentYearReports.reduce((prev, current) => 
      (prev.revenue < current.revenue) ? prev : current
    );
    
    return {
      weekly: parseFloat(weekly.toFixed(2)),
      monthly: parseFloat(monthly.toFixed(2)),
      yearly: parseFloat(yearly.toFixed(2)),
      totalIncome: parseFloat(totalIncome.toFixed(2)),
      revenueToday: parseFloat((incomeData[new Date().toISOString().split('T')[0]] || 0).toFixed(2)),
      
      occupiedToday,
      occupancyRateToday: parseFloat(occupancyRateToday),
      monthlyOccupancy: parseFloat(monthlyOccupancy),
      
      totalBookings: bookings.length,
      totalGuests,
      avgNights: parseFloat(avgNights),
      
      adr: parseFloat(adr),
      revpar: parseFloat(revpar),
      
      monthlyReports,
      yoyComparison,
      bestMonth,
      worstMonth,
    };
  };

  // ===== REVENUE BY BOOKING TYPE =====
  const getRevenueByBookingType = () => {
    const types = {
      'roar': { name: 'ROAR Events', revenue: 0, bookings: 0, nights: 0 },
      'oil-company': { name: 'Oil Company B2B', revenue: 0, bookings: 0, nights: 0 },
      'leisure': { name: 'Leisure/Tourism', revenue: 0, bookings: 0, nights: 0 },
    };

    bookings.forEach(booking => {
      const type = booking.bookingType || 'leisure';
      if (types[type]) {
        types[type].revenue += booking.total;
        types[type].bookings += 1;
        types[type].nights += booking.nights || 0;
      }
    });

    return types;
  };

  // ===== ROOM TYPE PERFORMANCE =====
  const getRoomTypePerformance = () => {
    const performance = {};

    Object.entries(ROOM_TYPES).forEach(([typeKey, typeInfo]) => {
      const roomsOfType = Object.entries(ROOM_NUMBERS)
        .filter(([_, type]) => type === typeKey)
        .map(([num, _]) => num);

      let occupiedNights = 0;
      let totalRevenue = 0;
      let bookingCount = 0;

      bookings.forEach(booking => {
        if (roomsOfType.includes(booking.roomNumber)) {
          occupiedNights += booking.nights || 0;
          totalRevenue += booking.total;
          bookingCount += 1;
        }
      });

      const totalAvailableNights = roomsOfType.length * 365;
      const occupancy = ((occupiedNights / totalAvailableNights) * 100).toFixed(1);
      const adr = bookingCount > 0 ? (totalRevenue / bookingCount).toFixed(2) : 0;

      performance[typeKey] = {
        name: typeInfo.name,
        roomCount: roomsOfType.length,
        occupiedNights,
        totalAvailableNights,
        occupancy: parseFloat(occupancy),
        revenue: parseFloat(totalRevenue.toFixed(2)),
        bookings: bookingCount,
        adr: parseFloat(adr),
      };
    });

    return performance;
  };

  // ===== EXPENSE TRACKING & NET PROFIT =====
  const getExpensesSummary = (year = new Date().getFullYear(), month = new Date().getMonth()) => {
    const categories = {
      utilities: { name: 'Utilities', amount: 0 },
      supplies: { name: 'Supplies', amount: 0 },
      maintenance: { name: 'Maintenance', amount: 0 },
      payroll: { name: 'Contractor Payroll', amount: 0 },
      marketing: { name: 'Marketing', amount: 0 },
      other: { name: 'Other', amount: 0 },
    };

    expenseData.forEach(expense => {
      const expenseDate = new Date(expense.date);
      if (expenseDate.getFullYear() === year && expenseDate.getMonth() === month) {
        if (categories[expense.category]) {
          categories[expense.category].amount += parseFloat(expense.amount) || 0;
        }
      }
    });

    const totalExpenses = Object.values(categories).reduce((sum, cat) => sum + cat.amount, 0);
    const monthlyRevenue = reports.monthly || 0;
    const netProfit = monthlyRevenue - totalExpenses;

    return {
      categories,
      totalExpenses: parseFloat(totalExpenses.toFixed(2)),
      monthlyRevenue: parseFloat(monthlyRevenue.toFixed(2)),
      netProfit: parseFloat(netProfit.toFixed(2)),
      profitMargin: monthlyRevenue > 0 ? ((netProfit / monthlyRevenue) * 100).toFixed(1) : 0,
    };
  };

  // ===== PERFORMANCE SUMMARY AND LEGEND GENERATION =====
  
  const generatePerformanceSummary = () => {
    const revenueBySource = getRevenueByBookingType();
    const roomPerformance = getRoomTypePerformance();
    const expenses = getExpensesSummary();

    const roarData = revenueBySource['roar'];
    const oilData = revenueBySource['oil-company'];
    const leisureData = revenueBySource['leisure'];

    return {
      roarAnalysis: {
        name: 'ROAR Events',
        icon: '🎉',
        description: `ROAR events generated $${roarData.revenue.toFixed(2)} in revenue from ${roarData.bookings} bookings, accounting for ${reports.totalIncome > 0 ? ((roarData.revenue / reports.totalIncome) * 100).toFixed(1) : 0}% of total revenue.${roarData.bookings > 0 ? ` Average booking value: $${(roarData.revenue / roarData.bookings).toFixed(2)}. This is a critical summer revenue driver.` : ' No ROAR bookings recorded yet.'}`,
        status: roarData.revenue > (reports.totalIncome * 0.3) ? 'Strong' : roarData.revenue > 0 ? 'Moderate' : 'Inactive',
      },
      oilCompanyAnalysis: {
        name: 'Oil Company B2B',
        icon: '💼',
        description: `Oil company business generated $${oilData.revenue.toFixed(2)} in revenue from ${oilData.bookings} bookings, representing ${reports.totalIncome > 0 ? ((oilData.revenue / reports.totalIncome) * 100).toFixed(1) : 0}% of total revenue.${oilData.bookings > 0 ? ` Average booking value: $${(oilData.revenue / oilData.bookings).toFixed(2)}. This is a crucial winter revenue stream.` : ' No oil company bookings recorded yet.'}`,
        status: oilData.revenue > (reports.totalIncome * 0.3) ? 'Strong' : oilData.revenue > 0 ? 'Moderate' : 'Inactive',
      },
      leisureAnalysis: {
        name: 'Leisure/Tourism',
        icon: '🏖️',
        description: `Leisure travelers contributed $${leisureData.revenue.toFixed(2)} from ${leisureData.bookings} bookings, making up ${reports.totalIncome > 0 ? ((leisureData.revenue / reports.totalIncome) * 100).toFixed(1) : 0}% of revenue.${leisureData.bookings > 0 ? ` Average booking value: $${(leisureData.revenue / leisureData.bookings).toFixed(2)}. This represents year-round tourism potential.` : ' No leisure bookings recorded yet.'}`,
        status: leisureData.revenue > (reports.totalIncome * 0.2) ? 'Strong' : leisureData.revenue > 0 ? 'Moderate' : 'Inactive',
      },
      overallInsight: `${roarData.revenue > oilData.revenue && roarData.revenue > leisureData.revenue ? 'ROAR events are your strongest revenue driver.' : oilData.revenue > roarData.revenue && oilData.revenue > leisureData.revenue ? 'Oil company B2B stays are your strongest revenue stream.' : 'Leisure tourism is your primary revenue source.'} Focus marketing efforts on maintaining and growing this segment while developing the others.`,
      diversificationScore: Math.round((1 - Math.max(roarData.revenue, oilData.revenue, leisureData.revenue) / (roarData.revenue + oilData.revenue + leisureData.revenue)) * 100) || 0,
    };
  };

  const generateRoomPerformanceInsights = () => {
    const rooms = getRoomTypePerformance();
    const insights = {};

    Object.entries(rooms).forEach(([key, data]) => {
      const avgOccupancy = Object.values(rooms).reduce((sum, r) => sum + r.occupancy, 0) / Object.keys(rooms).length;
      
      insights[key] = {
        name: data.name,
        description: `${data.name} achieved ${data.occupancy}% occupancy with ${data.bookings} bookings generating $${data.revenue.toFixed(2)} in revenue. Average daily rate: $${data.adr}.${data.occupancy > avgOccupancy ? ' This room type is outperforming the average.' : data.occupancy < (avgOccupancy * 0.8) ? ' This room type is underperforming; consider pricing adjustments.' : ' Performance is in line with average.'}`,
        performance: data.occupancy > avgOccupancy ? 'Excellent' : data.occupancy > (avgOccupancy * 0.8) ? 'Good' : 'Needs Improvement',
      };
    });

    return insights;
  };

  const generateDetailedReport = () => {
    const summary = generatePerformanceSummary();
    const roomInsights = generateRoomPerformanceInsights();
    const expenses = getExpensesSummary();

    return {
      executiveSummary: `OutSide Inn Financial Report - As of ${new Date().toLocaleDateString()}

Total Revenue: $${reports.totalIncome.toFixed(2)}
Total Expenses: $${expenses.totalExpenses.toFixed(2)}
Net Profit: $${expenses.netProfit.toFixed(2)}
Profit Margin: ${expenses.profitMargin}%

Key Findings:
${summary.overallInsight}

Revenue Diversification Score: ${summary.diversificationScore}/100 (${summary.diversificationScore > 60 ? 'Well diversified' : summary.diversificationScore > 30 ? 'Moderate diversification' : 'Highly dependent on single source'})`,

      bookingSourceAnalysis: `
BOOKING SOURCE PERFORMANCE ANALYSIS:

${summary.roarAnalysis.icon} ${summary.roarAnalysis.name} (Status: ${summary.roarAnalysis.status})
${summary.roarAnalysis.description}

${summary.oilCompanyAnalysis.icon} ${summary.oilCompanyAnalysis.name} (Status: ${summary.oilCompanyAnalysis.status})
${summary.oilCompanyAnalysis.description}

${summary.leisureAnalysis.icon} ${summary.leisureAnalysis.name} (Status: ${summary.leisureAnalysis.status})
${summary.leisureAnalysis.description}`,

      roomPerformanceAnalysis: `
ROOM TYPE PERFORMANCE ANALYSIS:

${Object.entries(roomInsights).map(([key, insight]) => `${insight.name} (Performance: ${insight.performance})
${insight.description}`).join('\n\n')}`,

      profitabilityAnalysis: `
PROFITABILITY & EXPENSE ANALYSIS:

Monthly Revenue: $${expenses.monthlyRevenue.toFixed(2)}
Monthly Expenses: $${expenses.totalExpenses.toFixed(2)}
Monthly Net Profit: $${expenses.netProfit.toFixed(2)}
Profit Margin: ${expenses.profitMargin}%

Expense Breakdown:
${Object.entries(expenses.categories).map(([key, cat]) => `• ${cat.name}: $${cat.amount.toFixed(2)} (${expenses.totalExpenses > 0 ? ((cat.amount / expenses.totalExpenses) * 100).toFixed(1) : 0}% of expenses)`).join('\n')}

${expenses.profitMargin > 20 ? '✓ Strong profitability - Maintain current operations.' : expenses.profitMargin > 10 ? '→ Moderate profitability - Look for cost optimization opportunities.' : '⚠ Low profitability - Review expenses and pricing strategy.'}`,

      recommendations: `
STRATEGIC RECOMMENDATIONS:

1. Revenue Diversification: ${summary.diversificationScore < 60 ? 'Focus on developing weaker revenue streams to reduce dependency on a single source.' : 'Good diversification maintained. Continue balanced marketing approach.'}

2. Room Pricing: ${Object.values(roomInsights).some(r => r.performance === 'Excellent') ? 'Premium room types are performing well - maintain or increase pricing slightly.' : 'Review pricing strategy; some room types are underperforming.'}

3. Expense Management: ${expenses.profitMargin > 20 ? 'Expenses are well-controlled.' : 'Consider reviewing expense categories for cost reduction opportunities.'}

4. Seasonal Planning: Maintain focus on ROAR events (summer) and oil company B2B (winter) while growing leisure tourism year-round.`
    };
  };

  // ===== COMPREHENSIVE BUSINESS REPORT (ALL ADMIN DATA) =====

  const generateComprehensiveBusinessReport = () => {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const today = new Date();
    const currentMonth = monthNames[today.getMonth()];
    const currentYear = today.getFullYear();

    // Booking Analysis
    const totalBookings = bookings.length;
    const paidBookings = bookings.filter(b => b.paid).length;
    const pendingPayments = bookings.filter(b => !b.paid).length;
    const totalPaymentCollected = bookings.reduce((sum, b) => sum + b.paymentAmount, 0);
    const totalPaymentPending = bookings.reduce((sum, b) => sum + (b.total - b.paymentAmount), 0);

    // Guest Analysis
    const totalGuests = guests.length;
    const repeatGuests = guests.filter(g => g.totalStays > 1).length;
    const guestSatisfaction = reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : 'N/A';
    const avgReviewRating = guestSatisfaction;

    // Contractor Analysis
    const totalContractors = contractors.length;
    const totalPaymentToContractors = contractors.reduce((sum, c) => {
      return sum + (c.paymentHistory?.reduce((s, p) => s + p.amount, 0) || 0);
    }, 0);
    const totalHoursWorked = contractors.reduce((sum, c) => {
      return sum + (c.paymentHistory?.reduce((s, p) => s + p.hours, 0) || 0);
    }, 0);

    // Room Analysis
    const roomTypes = getRoomTypePerformance();
    const totalRoomRevenue = Object.values(roomTypes).reduce((sum, r) => sum + r.revenue, 0);
    const avgRoomOccupancy = Object.values(roomTypes).reduce((sum, r) => sum + r.occupancy, 0) / Object.keys(roomTypes).length;

    // Revenue Breakdown
    const revenueBySource = getRevenueByBookingType();
    const expenses = getExpensesSummary();

    // Booking Patterns
    const upcomingBookings = bookings.filter(b => new Date(b.checkIn) > today).length;
    const activeBookings = bookings.filter(b => new Date(b.checkIn) <= today && new Date(b.checkOut) > today).length;
    const completedBookings = bookings.filter(b => new Date(b.checkOut) <= today).length;

    // Payment Methods
    const paymentMethodBreakdown = {};
    PAYMENT_METHODS.forEach(method => {
      paymentMethodBreakdown[method.id] = {
        name: method.name,
        count: bookings.filter(b => b.paymentMethod === method.id).length,
        total: bookings.filter(b => b.paymentMethod === method.id).reduce((sum, b) => sum + b.paymentAmount, 0),
      };
    });

    return {
      reportDate: new Date().toLocaleDateString(),
      reportMonth: currentMonth,
      reportYear: currentYear,
      
      // Booking Metrics
      bookingMetrics: {
        totalBookings,
        paidBookings,
        pendingPayments,
        upcomingBookings,
        activeBookings,
        completedBookings,
        totalPaymentCollected,
        totalPaymentPending,
        averageBookingValue: totalBookings > 0 ? (totalPaymentCollected / totalBookings).toFixed(2) : 0,
      },

      // Guest Metrics
      guestMetrics: {
        totalGuests,
        repeatGuests,
        newGuests: totalGuests - repeatGuests,
        repeatGuestPercentage: totalGuests > 0 ? ((repeatGuests / totalGuests) * 100).toFixed(1) : 0,
        customerSatisfaction: avgReviewRating,
        totalReviews: reviews.length,
      },

      // Room Metrics
      roomMetrics: roomTypes,
      avgOccupancy: avgRoomOccupancy.toFixed(1),

      // Revenue Metrics
      revenueBySource,
      revenueBreakdown: {
        roar: revenueBySource.roar.revenue,
        oilCompany: revenueBySource['oil-company'].revenue,
        leisure: revenueBySource.leisure.revenue,
      },

      // Contractor Metrics
      contractorMetrics: {
        totalContractors,
        totalPaymentToContractors: totalPaymentToContractors.toFixed(2),
        totalHoursWorked: totalHoursWorked.toFixed(1),
        averageHourlyRate: totalHoursWorked > 0 ? (totalPaymentToContractors / totalHoursWorked).toFixed(2) : 0,
      },

      // Financial Summary
      financialSummary: {
        grossRevenue: reports.totalIncome.toFixed(2),
        monthlyRevenue: reports.monthly.toFixed(2),
        expenses: expenses.totalExpenses.toFixed(2),
        netProfit: expenses.netProfit.toFixed(2),
        profitMargin: expenses.profitMargin,
        contractorCosts: totalPaymentToContractors.toFixed(2),
      },

      // Operational Metrics
      operationalMetrics: {
        occupancyRate: reports.occupancyRateToday,
        adr: reports.adr,
        revpar: reports.revpar,
        avgStay: reports.avgNights,
      },

      // Payment Methods
      paymentMethodBreakdown,

      // Top Guests by Bookings
      topGuests: guests.sort((a, b) => b.totalStays - a.totalStays).slice(0, 5).map(g => ({
        name: g.name,
        stays: g.totalStays,
        email: g.email,
      })),

      // Contractor Performance
      topContractors: contractors.slice(0, 5).map(c => ({
        name: c.name,
        role: c.role,
        hoursWorked: (c.paymentHistory?.reduce((sum, p) => sum + p.hours, 0) || 0).toFixed(1),
        totalPaid: (c.paymentHistory?.reduce((sum, p) => sum + p.amount, 0) || 0).toFixed(2),
        rate: c.hourlyRate,
      })),
    };
  };

  // ===== END COMPREHENSIVE REPORT =====

  const getAvailableRooms = () => {
    const today = new Date().toISOString().split('T')[0];
    return Object.entries(ROOM_NUMBERS)
      .filter(([roomNum, roomType]) => {
        const isBooked = bookings.some(b => 
          b.roomNumber === roomNum && 
          new Date(b.checkIn) <= new Date(today) && 
          new Date(b.checkOut) > new Date(today)
        );
        return !isBooked;
      })
      .map(([num, type]) => ({ num, type }));
  };

  const calculateNights = () => {
    if (!currentBooking.checkIn || !currentBooking.checkOut) return 0;
    return Math.ceil((new Date(currentBooking.checkOut) - new Date(currentBooking.checkIn)) / (1000 * 60 * 60 * 24));
  };

  const calculateTotal = () => {
    const nights = calculateNights();
    if (nights === 0) return 0;
    let roomCost = ROOM_TYPES[currentBooking.roomType].price * nights * currentBooking.quantity;
    let petCost = currentBooking.petFriendly ? 25 * currentBooking.quantity : 0;
    return roomCost + petCost;
  };

  const generateBookingConfirmation = (booking) => {
    return `
================================================================================
                    BOOKING CONFIRMATION - OutSide Inn
================================================================================

Date: ${new Date().toLocaleDateString()}
Confirmation #: ${booking.id}

GUEST INFORMATION:
Name: ${booking.guestName}
Email: ${booking.email}
Phone: ${booking.phone}

STAY DETAILS:
Room Type: ${ROOM_TYPES[booking.roomType].name}
Room Number: ${booking.roomNumber}
Check-in: ${booking.checkIn}
Check-out: ${booking.checkOut}
Number of Nights: ${booking.nights}
Quantity: ${booking.quantity} room(s)

PRICING:
Nightly Rate: $${ROOM_TYPES[booking.roomType].price}
Subtotal: $${(ROOM_TYPES[booking.roomType].price * booking.nights * booking.quantity).toFixed(2)}
${booking.petFriendly ? `Pet Fee: $${(25 * booking.quantity).toFixed(2)}\n` : ''}
TOTAL: $${booking.total.toFixed(2)}

PAYMENT STATUS:
Payment Method: ${booking.paymentMethod}
Status: ${booking.paid ? 'PAID' : 'PENDING'}
Amount Paid: $${booking.paymentAmount.toFixed(2)}

SPECIAL REQUESTS:
${booking.notes || 'None'}

CANCELLATION POLICY:
Please review our cancellation policy at:
${CANCELLATION_POLICY_URL}

CONTACT US:
OutSide Inn
117 S Grand Ave, Rangely, CO 81648
Phone: (970) 675-8461
Email: rangelyoutsideinn@gmail.com

Thank you for choosing OutSide Inn! We look forward to your stay.

================================================================================
    For questions or changes, please contact us at (970) 675-8461
================================================================================
`;
  };

  const handleCreateBooking = () => {
    if (!currentBooking.guestName || !currentBooking.checkIn || !currentBooking.checkOut || !currentBooking.roomType || !currentBooking.roomNumber) {
      alert('Please fill in all required fields');
      return;
    }

    const total = calculateTotal();
    const depositRequired = total * 0.5;

    const booking = {
      id: Date.now().toString(),
      ...currentBooking,
      total: total,
      paymentAmount: currentBooking.paid ? total : (currentBooking.depositRequired ? depositRequired : 0),
      nights: calculateNights(),
      createdDate: new Date().toISOString(),
    };

    setBookings([...bookings, booking]);

    const existingGuest = guests.find(g => g.email === booking.email);
    if (!existingGuest) {
      setGuests([...guests, {
        id: Date.now().toString(),
        name: booking.guestName,
        email: booking.email,
        phone: booking.phone,
        bookings: [booking.id],
        totalStays: 1,
        preferences: booking.notes,
      }]);
    } else {
      setGuests(guests.map(g => g.email === booking.email ? { ...g, bookings: [...g.bookings, booking.id], totalStays: g.totalStays + 1 } : g));
    }

    setNotifications([...notifications, {
      id: Date.now().toString(),
      type: 'booking',
      message: `New booking from ${booking.guestName} (${booking.checkIn} to ${booking.checkOut})`,
      timestamp: new Date().toISOString(),
      read: false,
    }]);

    const newIncomeData = { ...incomeData };
    newIncomeData[booking.createdDate.split('T')[0]] = (newIncomeData[booking.createdDate.split('T')[0]] || 0) + booking.paymentAmount;
    setIncomeData(newIncomeData);

    const confirmation = generateBookingConfirmation(booking);
    alert('Booking created! Confirmation email would be sent to: ' + booking.email);
    console.log(confirmation);

    setCurrentBooking({
      guestName: '',
      email: '',
      phone: '',
      checkIn: '',
      checkOut: '',
      roomType: 'queen',
      roomNumber: '100',
      quantity: 1,
      petFriendly: false,
      notes: '',
      bookingType: 'leisure',
      paid: false,
      paymentMethod: 'credit-card',
      paymentAmount: 0,
      depositRequired: true,
      checkedIn: false,
      checkedOut: false,
    });
  };

  const handleDeleteBooking = (id) => {
    if (confirm('Delete this booking?')) {
      setBookings(bookings.filter((b) => b.id !== id));
    }
  };

  const handleCheckIn = (id) => {
    setBookings(bookings.map(b => b.id === id ? { ...b, checkedIn: true } : b));
    setNotifications([...notifications, {
      id: Date.now().toString(),
      type: 'checkin',
      message: `Check-in: ${bookings.find(b => b.id === id)?.guestName}`,
      timestamp: new Date().toISOString(),
      read: false,
    }]);
  };

  const handleCheckOut = (id) => {
    setBookings(bookings.map(b => b.id === id ? { ...b, checkedOut: true } : b));
    setNotifications([...notifications, {
      id: Date.now().toString(),
      type: 'checkout',
      message: `Check-out: ${bookings.find(b => b.id === id)?.guestName}`,
      timestamp: new Date().toISOString(),
      read: false,
    }]);
  };

  const handleTakePayment = (bookingId) => {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return;
    setPaymentDialog({
      open: true,
      bookingId: bookingId,
      amount: booking.total - booking.paymentAmount,
      method: 'credit-card'
    });
  };

  const handleSubmitPayment = () => {
    if (!paymentDialog.amount || paymentDialog.amount <= 0) {
      alert('Please enter a valid payment amount');
      return;
    }

    setBookings(bookings.map(b => {
      if (b.id === paymentDialog.bookingId) {
        const newPaymentAmount = b.paymentAmount + parseFloat(paymentDialog.amount);
        return {
          ...b,
          paymentAmount: newPaymentAmount,
          paymentMethod: paymentDialog.method,
          paid: newPaymentAmount >= b.total
        };
      }
      return b;
    }));

    const booking = bookings.find(b => b.id === paymentDialog.bookingId);
    setNotifications([...notifications, {
      id: Date.now().toString(),
      type: 'payment',
      message: `Payment received: $${paymentDialog.amount} from ${booking?.guestName}`,
      timestamp: new Date().toISOString(),
      read: false,
    }]);

    const newIncomeData = { ...incomeData };
    const today = new Date().toISOString().split('T')[0];
    newIncomeData[today] = (newIncomeData[today] || 0) + parseFloat(paymentDialog.amount);
    setIncomeData(newIncomeData);

    setPaymentDialog({ open: false, bookingId: null, amount: 0, method: 'credit-card' });
    alert('Payment recorded successfully!');
  };

  const handleAddContractor = () => {
    if (!newContractor.name || !newContractor.role) {
      alert('Please fill in all fields');
      return;
    }
    setContractors([...contractors, { 
      id: Date.now().toString(), 
      ...newContractor, 
      schedule: [] 
    }]);
    setNewContractor({ name: '', role: '', email: '', phone: '', hourlyRate: '', schedule: [] });
  };

  const handleDeleteContractor = (id) => {
    if (confirm('Remove this contractor?')) {
      setContractors(contractors.filter((c) => c.id !== id));
    }
  };

  const handleAddScheduleEntry = (contractorId) => {
    if (!newScheduleEntry.date || !newScheduleEntry.hoursWorked) {
      alert('Please fill in date and hours');
      return;
    }

    setContractors(contractors.map(c => {
      if (c.id === contractorId) {
        return {
          ...c,
          schedule: [...(c.schedule || []), {
            id: Date.now().toString(),
            ...newScheduleEntry,
            hoursWorked: parseFloat(newScheduleEntry.hoursWorked)
          }]
        };
      }
      return c;
    }));

    setNewScheduleEntry({ date: '', hoursWorked: '', description: '' });
    setSelectedContractorSchedule(null);
  };

  const handleDeleteScheduleEntry = (contractorId, entryId) => {
    setContractors(contractors.map(c => {
      if (c.id === contractorId) {
        return {
          ...c,
          schedule: c.schedule.filter(s => s.id !== entryId)
        };
      }
      return c;
    }));
  };

  const handleMarkContractorAsPaid = (contractorId) => {
    const contractor = contractors.find(c => c.id === contractorId);
    if (!contractor || !contractor.schedule || contractor.schedule.length === 0) {
      alert('No hours to pay for this contractor');
      return;
    }

    const totalHours = getTotalHoursForContractor(contractor);
    const amountToPay = totalHours * (parseFloat(contractor.hourlyRate) || 0);

    setContractors(contractors.map(c => {
      if (c.id === contractorId) {
        return {
          ...c,
          schedule: [],
          paymentHistory: [
            ...(c.paymentHistory || []),
            {
              id: Date.now().toString(),
              date: new Date().toISOString().split('T')[0],
              hours: totalHours,
              amount: amountToPay,
              status: 'paid'
            }
          ]
        };
      }
      return c;
    }));

    setContractorPaymentDialogOpen({ open: false, contractorId: null });
    alert(`Payment recorded: ${contractor.name} - $${amountToPay.toFixed(2)} for ${totalHours} hours`);
  };

  const getTotalHoursForContractor = (contractor) => {
    return (contractor.schedule || []).reduce((sum, entry) => sum + (entry.hoursWorked || 0), 0);
  };

  const getTotalPayForContractor = (contractor) => {
    const totalHours = getTotalHoursForContractor(contractor);
    return (totalHours * (parseFloat(contractor.hourlyRate) || 0)).toFixed(2);
  };

  const handleAddReview = () => {
    if (!newReview.review || !newReview.guestName) {
      alert('Please fill in all fields');
      return;
    }
    setReviews([...reviews, { id: Date.now().toString(), ...newReview, createdDate: new Date().toISOString() }]);
    setNewReview({ guestName: '', rating: 5, review: '', bookingId: '' });
  };

  const handleAdminLogin = () => {
    if (adminPassword === 'rangely2024') {
      setIsAdminLoggedIn(true);
      setAdminPassword('');
      setShowPasswordInput(false);
      setCurrentView('admin');
      setAdminView('dashboard');
    } else {
      alert('Incorrect password. Try: rangely2024');
      setAdminPassword('');
    }
  };

  const openAdminLogin = () => {
    setShowPasswordInput(true);
    setMobileMenuOpen(false);
  };

  const getTodayBookings = () => {
    const today = new Date().toISOString().split('T')[0];
    return bookings.filter(b => b.checkIn === today || b.checkOut === today || (new Date(b.checkIn) <= new Date(today) && new Date(b.checkOut) > new Date(today)));
  };

  // ===== PRINT AND DOWNLOAD FUNCTIONS =====
  
  const handlePrintIncome = () => {
    const printWindow = window.open('', '', 'width=900,height=700');
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const currentDate = new Date();
    const currentMonth = monthNames[currentDate.getMonth()];
    const currentYear = currentDate.getFullYear();
    const detailedReport = generateDetailedReport();
    const perfSummary = generatePerformanceSummary();

    let html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>OutSide Inn Income Report - ${currentMonth} ${currentYear}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; padding: 20px; color: #333; background: white; line-height: 1.6; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #4a3728; padding-bottom: 15px; }
          .header h1 { color: #4a3728; font-size: 28px; margin-bottom: 5px; }
          .header p { color: #8b6f47; font-size: 14px; }
          .section { margin-bottom: 30px; page-break-inside: avoid; }
          .section h2 { color: #4a3728; font-size: 18px; margin-bottom: 15px; border-bottom: 2px solid #d4a574; padding-bottom: 8px; }
          .section h3 { color: #5a4a38; font-size: 14px; margin-top: 15px; margin-bottom: 10px; }
          .metrics-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 20px; }
          .metric-card { border: 1px solid #ddd; padding: 15px; border-radius: 5px; background: #f9f9f9; }
          .metric-label { font-size: 12px; color: #666; font-weight: bold; }
          .metric-value { font-size: 24px; color: #4a3728; font-weight: bold; margin-top: 8px; }
          .metric-note { font-size: 11px; color: #999; margin-top: 5px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          table thead { background: #f3f4f6; }
          table th { padding: 12px; text-align: left; font-weight: bold; color: #4a3728; border-bottom: 2px solid #d4a574; font-size: 12px; }
          table td { padding: 10px 12px; border-bottom: 1px solid #eee; font-size: 12px; }
          table tbody tr:nth-child(even) { background: #fafafa; }
          .total-row { background: #f0e6d2; font-weight: bold; }
          .page-break { page-break-after: always; }
          .footer { text-align: center; margin-top: 30px; padding-top: 15px; border-top: 1px solid #ddd; font-size: 12px; color: #666; }
          .narrative { background: #f9f7f4; padding: 15px; border-left: 4px solid #d4a574; margin: 15px 0; font-size: 12px; line-height: 1.7; }
          .legend-box { border: 1px solid #ddd; padding: 12px; margin-bottom: 12px; background: #f9f9f9; }
          .legend-title { font-weight: bold; color: #4a3728; margin-bottom: 5px; }
          .legend-text { font-size: 11px; color: #666; }
          @media print {
            body { padding: 0; }
            .page-break { page-break-after: always; }
            table { page-break-inside: avoid; }
            .section { page-break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>OutSide Inn</h1>
          <p>Comprehensive Income & Financial Report</p>
          <p>117 S Grand Ave, Rangely, CO 81648 | (970) 675-8461</p>
          <p>Generated: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
        </div>

        <div class="section">
          <h2>📚 Booking Type Categories (Legend)</h2>
          <div class="legend-box">
            <div class="legend-title">🎉 ROAR Events/Groups</div>
            <div class="legend-text">Bookings from attendees of the annual ROAR event or group events. Typical Season: Summer (peak). Strategic Goal: Maximize occupancy during ROAR event.</div>
          </div>
          <div class="legend-box">
            <div class="legend-title">💼 Oil Company B2B</div>
            <div class="legend-text">Corporate/business bookings from oil industry employees, contractors, and company-sponsored stays. Typical Season: Winter & Year-round. Strategic Goal: Maintain steady winter occupancy.</div>
          </div>
          <div class="legend-box">
            <div class="legend-title">🏖️ Leisure/Tourism</div>
            <div class="legend-text">Individual travelers, families, and tourists booking personal vacations. Typical Season: Year-round. Strategic Goal: Grow year-round tourism presence.</div>
          </div>
        </div>

        <div class="section page-break">
          <h2>📊 Executive Summary</h2>
          <div class="narrative">${detailedReport.executiveSummary.replace(/\n/g, '<br>')}</div>
        </div>

        <div class="section">
          <h2>Current Month Summary (${currentMonth} ${currentYear})</h2>
          <div class="metrics-grid">
            <div class="metric-card">
              <div class="metric-label">Weekly Revenue</div>
              <div class="metric-value">$${reports.weekly.toFixed(2)}</div>
              <div class="metric-note">This week</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Monthly Revenue</div>
              <div class="metric-value">$${reports.monthly.toFixed(2)}</div>
              <div class="metric-note">This month</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Yearly Revenue</div>
              <div class="metric-value">$${reports.yearly.toFixed(2)}</div>
              <div class="metric-note">Year to date</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Monthly Occupancy</div>
              <div class="metric-value">${reports.monthlyOccupancy}%</div>
              <div class="metric-note">This month</div>
            </div>
          </div>
        </div>

        <div class="section page-break">
          <h2>🎯 Booking Source Performance Analysis</h2>
          <div class="narrative">${detailedReport.bookingSourceAnalysis.replace(/\n/g, '<br>')}</div>
        </div>

        <div class="section">
          <h2>🏨 Room Type Performance Analysis</h2>
          <div class="narrative">${detailedReport.roomPerformanceAnalysis.replace(/\n/g, '<br>')}</div>
        </div>

        <div class="section page-break">
          <h2>💰 Profitability & Expense Analysis</h2>
          <div class="narrative">${detailedReport.profitabilityAnalysis.replace(/\n/g, '<br>')}</div>
        </div>

        <div class="section">
          <h2>🎯 Strategic Recommendations</h2>
          <div class="narrative">${detailedReport.recommendations.replace(/\n/g, '<br>')}</div>
        </div>

        <div class="section page-break">
          <h2>Key Metrics</h2>
          <table>
            <thead>
              <tr>
                <th>Metric</th>
                <th>Value</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Average Daily Rate (ADR)</td>
                <td>$${reports.adr}</td>
              </tr>
              <tr>
                <td>Revenue Per Available Room (RevPAR)</td>
                <td>$${reports.revpar}</td>
              </tr>
              <tr>
                <td>Average Length of Stay</td>
                <td>${reports.avgNights} nights</td>
              </tr>
              <tr>
                <td>Occupancy Rate (Today)</td>
                <td>${reports.occupancyRateToday}% (${reports.occupiedToday}/${TOTAL_ROOMS} rooms)</td>
              </tr>
              <tr>
                <td>Total Bookings (All Time)</td>
                <td>${reports.totalBookings}</td>
              </tr>
              <tr>
                <td>Total Guests (All Time)</td>
                <td>${reports.totalGuests}</td>
              </tr>
              <tr>
                <td>Total Revenue (All Time)</td>
                <td>$${reports.totalIncome.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="section">
          <h2>Monthly Breakdown (Last 24 Months)</h2>
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Bookings</th>
                <th>Room Nights</th>
                <th>Occupancy %</th>
                <th>Revenue</th>
                <th>ADR</th>
                <th>Avg Stay</th>
              </tr>
            </thead>
            <tbody>
              ${reports.monthlyReports.map((report, idx) => `
                <tr ${idx === reports.monthlyReports.length - 1 ? 'class="total-row"' : ''}>
                  <td>${report.fullMonth}</td>
                  <td>${report.bookings}</td>
                  <td>${report.occupiedNights} / ${report.totalNights}</td>
                  <td>${report.occupancy}%</td>
                  <td>$${report.revenue.toFixed(2)}</td>
                  <td>$${report.adr.toFixed(2)}</td>
                  <td>${report.avgStay} nights</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="section page-break">
          <h2>Year-over-Year Comparison</h2>
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>2024 Occ.</th>
                <th>2024 Rev.</th>
                <th>2025 Occ.</th>
                <th>2025 Rev.</th>
                <th>Occ. Change</th>
                <th>Rev. Change</th>
              </tr>
            </thead>
            <tbody>
              ${reports.yoyComparison.map(comp => `
                <tr>
                  <td>${comp.month}</td>
                  <td>${comp.prevYear.occupancy}%</td>
                  <td>$${comp.prevYear.revenue.toFixed(2)}</td>
                  <td>${comp.currYear.occupancy}%</td>
                  <td>$${comp.currYear.revenue.toFixed(2)}</td>
                  <td>${comp.change.occupancy > 0 ? '+' : ''}${comp.change.occupancy}%</td>
                  <td>${comp.change.revenue > 0 ? '+' : ''}$${comp.change.revenue.toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="section">
          <h2>Best & Worst Performing Months</h2>
          <table>
            <thead>
              <tr>
                <th>Performance</th>
                <th>Month</th>
                <th>Occupancy</th>
                <th>Revenue</th>
                <th>Bookings</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Best Month</strong></td>
                <td>${reports.bestMonth.fullMonth}</td>
                <td>${reports.bestMonth.occupancy}%</td>
                <td>$${reports.bestMonth.revenue.toFixed(2)}</td>
                <td>${reports.bestMonth.bookings}</td>
              </tr>
              <tr>
                <td><strong>Lowest Month</strong></td>
                <td>${reports.worstMonth.fullMonth}</td>
                <td>${reports.worstMonth.occupancy}%</td>
                <td>$${reports.worstMonth.revenue.toFixed(2)}</td>
                <td>${reports.worstMonth.bookings}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="footer">
          <p>This is an automated comprehensive report generated from OutSide Inn's management system.</p>
          <p>For questions or corrections, contact (970) 675-8461 or rangelyoutsideinn@gmail.com</p>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 250);
  };

  const handleDownloadExcel = () => {
    try {
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const currentDate = new Date();
      
      // Sheet 1: Summary
      const summaryData = [
        ['OutSide Inn - Income Summary Report'],
        ['Generated:', new Date().toLocaleDateString() + ' at ' + new Date().toLocaleTimeString()],
        [''],
        ['CURRENT MONTH SUMMARY'],
        ['Weekly Revenue:', reports.weekly.toFixed(2)],
        ['Monthly Revenue:', reports.monthly.toFixed(2)],
        ['Yearly Revenue:', reports.yearly.toFixed(2)],
        ['Monthly Occupancy:', reports.monthlyOccupancy + '%'],
        [''],
        ['KEY METRICS'],
        ['Average Daily Rate (ADR):', reports.adr],
        ['Revenue Per Available Room (RevPAR):', reports.revpar],
        ['Average Length of Stay:', reports.avgNights + ' nights'],
        ['Occupancy Rate (Today):', reports.occupancyRateToday + '%'],
        ['Occupied Rooms Today:', reports.occupiedToday + ' / ' + TOTAL_ROOMS],
        ['Total Bookings (All Time):', reports.totalBookings],
        ['Total Guests (All Time):', reports.totalGuests],
        ['Total Revenue (All Time):', reports.totalIncome.toFixed(2)],
      ];

      // Sheet 2: Monthly Breakdown
      const monthlyData = [
        ['Month', 'Bookings', 'Room Nights', 'Occupancy %', 'Revenue', 'ADR', 'Avg Stay'],
        ...reports.monthlyReports.map(report => [
          report.fullMonth,
          report.bookings,
          report.occupiedNights + ' / ' + report.totalNights,
          report.occupancy,
          report.revenue.toFixed(2),
          report.adr.toFixed(2),
          report.avgStay + ' nights',
        ])
      ];

      // Sheet 3: Year-over-Year
      const yoyData = [
        ['Month', '2024 Occupancy %', '2024 Revenue', '2025 Occupancy %', '2025 Revenue', 'Occupancy Change', 'Revenue Change'],
        ...reports.yoyComparison.map(comp => [
          comp.month,
          comp.prevYear.occupancy,
          comp.prevYear.revenue.toFixed(2),
          comp.currYear.occupancy,
          comp.currYear.revenue.toFixed(2),
          comp.change.occupancy,
          comp.change.revenue.toFixed(2),
        ])
      ];

      // Sheet 4: Best & Worst Months
      const performanceData = [
        ['Performance', 'Month', 'Occupancy %', 'Revenue', 'Bookings'],
        ['Best Month', reports.bestMonth.fullMonth, reports.bestMonth.occupancy, reports.bestMonth.revenue.toFixed(2), reports.bestMonth.bookings],
        ['Lowest Month', reports.worstMonth.fullMonth, reports.worstMonth.occupancy, reports.worstMonth.revenue.toFixed(2), reports.worstMonth.bookings],
      ];

      // Create workbook
      const wb = XLSX.utils.book_new();
      const ws1 = XLSX.utils.aoa_to_sheet(summaryData);
      const ws2 = XLSX.utils.aoa_to_sheet(monthlyData);
      const ws3 = XLSX.utils.aoa_to_sheet(yoyData);
      const ws4 = XLSX.utils.aoa_to_sheet(performanceData);

      // Set column widths
      ws1['!cols'] = [{ wch: 30 }, { wch: 20 }];
      ws2['!cols'] = [{ wch: 15 }, { wch: 12 }, { wch: 15 }, { wch: 15 }, { wch: 12 }, { wch: 12 }, { wch: 15 }];
      ws3['!cols'] = [{ wch: 12 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
      ws4['!cols'] = [{ wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 12 }, { wch: 12 }];

      // Add sheets to workbook
      XLSX.utils.book_append_sheet(wb, ws1, 'Summary');
      XLSX.utils.book_append_sheet(wb, ws2, 'Monthly Breakdown');
      XLSX.utils.book_append_sheet(wb, ws3, 'Year-over-Year');
      XLSX.utils.book_append_sheet(wb, ws4, 'Best & Worst');

      // Generate filename with current date
      const filename = `OutSide_Inn_Income_Report_${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}.xlsx`;

      // Write file
      XLSX.writeFile(wb, filename);
    } catch (error) {
      console.error('Error downloading Excel:', error);
      alert('Error downloading Excel file. Please try again.');
    }
  };

  // ===== END PRINT AND DOWNLOAD FUNCTIONS =====

  const getCheckInsToday = () => bookings.filter(b => b.checkIn === new Date().toISOString().split('T')[0] && !b.checkedIn);
  const getCheckOutsToday = () => bookings.filter(b => b.checkOut === new Date().toISOString().split('T')[0] && !b.checkedOut);

  const reports = enhancedCalculateReports();

  // PUBLIC WEBSITE
  if (currentView === 'public') {
    return (
      <div className="min-h-screen" style={{ background: 'linear-gradient(to bottom, #1a1a1a 0%, #2d1b0f 50%, #d4a574 100%)' }}>
        <header className="sticky top-0 z-50" style={{ background: 'linear-gradient(135deg, #4a3728 0%, #3d2817 100%)' }}>
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full" style={{ background: 'linear-gradient(135deg, #d4a574 0%, #c9885c 100%)' }} />
              <div>
                <h1 className="text-2xl font-bold text-amber-100">OutSide Inn</h1>
                <p className="text-amber-200 text-xs">Rangely, Colorado</p>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-6">
              <div className="text-center">
                <p className="text-amber-100 font-bold text-sm">Call and book!</p>
                <p className="text-amber-200 font-semibold">(970) 675-8461</p>
              </div>
              <div className="h-8 w-px" style={{ background: 'rgba(255, 255, 255, 0.2)' }}></div>
              <div className="flex gap-4 items-center">
                <button onClick={() => setLanguage(language === 'en' ? 'es' : 'en')} className="px-3 py-1 text-amber-100 hover:text-white flex items-center gap-1">
                  <Globe className="w-4 h-4" />
                  {language === 'en' ? 'ES' : 'EN'}
                </button>
                <button onClick={() => setCurrentView('public')} className="px-4 py-2 text-amber-100 hover:text-white">
                  Home
                </button>
                <button
                  onClick={openAdminLogin}
                  className="px-4 py-2 rounded font-semibold text-white hover:shadow-lg transition"
                  style={{ background: 'linear-gradient(135deg, #c9885c 0%, #a0653d 100%)' }}
                >
                  Admin
                </button>
              </div>
            </div>
            <button className="md:hidden text-amber-100" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
          {mobileMenuOpen && (
            <div className="md:hidden px-4 py-3 flex flex-col gap-3" style={{ background: '#3d2817' }}>
              <div className="text-center border-b border-amber-700 pb-3">
                <p className="text-amber-100 font-bold text-sm">Call and book!</p>
                <p className="text-amber-200 font-semibold text-lg">(970) 675-8461</p>
              </div>
              <button onClick={() => setLanguage(language === 'en' ? 'es' : 'en')} className="px-3 py-1 text-amber-100 hover:text-white flex items-center gap-1 text-left">
                <Globe className="w-4 h-4" />
                {language === 'en' ? 'Español' : 'English'}
              </button>
              <button onClick={() => setCurrentView('public')} className="px-4 py-2 text-amber-100 hover:text-white text-left">
                Home
              </button>
              <button
                onClick={openAdminLogin}
                className="px-4 py-2 rounded font-semibold text-white"
                style={{ background: 'linear-gradient(135deg, #c9885c 0%, #a0653d 100%)' }}
              >
                Admin
              </button>
            </div>
          )}
        </header>

        <div 
          className="relative h-96 md:h-[500px] bg-cover bg-center"
          style={{
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url("${HOTEL_IMAGE_URL}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="absolute inset-0 flex flex-col justify-center items-center text-center">
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg">{t.welcome}</h2>
            <p className="text-xl text-amber-100 drop-shadow-lg">{t.tagline}</p>
            <p className="text-amber-200 mt-4 drop-shadow">117 S Grand Ave, Rangely, CO 81648 | (970) 675-8461</p>
          </div>
        </div>

        <main className="max-w-6xl mx-auto px-4 py-8">
          <section className="rounded-lg shadow-2xl p-6 mb-12" style={{ background: '#f5ede4' }}>
            <h3 className="text-3xl font-bold mb-6" style={{ color: '#4a3728' }}>{t.reserveRoom}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#4a3728' }}>{t.guestName} *</label>
                <input
                  type="text"
                  value={currentBooking.guestName}
                  onChange={(e) => setCurrentBooking({ ...currentBooking, guestName: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: '#c9885c' }}
                  placeholder={t.guestName}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#4a3728' }}>{t.email}</label>
                <input
                  type="email"
                  value={currentBooking.email}
                  onChange={(e) => setCurrentBooking({ ...currentBooking, email: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: '#c9885c' }}
                  placeholder={t.yourEmail}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#4a3728' }}>{t.phone}</label>
                <input
                  type="tel"
                  value={currentBooking.phone}
                  onChange={(e) => setCurrentBooking({ ...currentBooking, phone: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: '#c9885c' }}
                  placeholder={t.yourPhone}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#4a3728' }}>{t.checkIn} *</label>
                <input
                  type="date"
                  value={currentBooking.checkIn}
                  onChange={(e) => setCurrentBooking({ ...currentBooking, checkIn: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: '#c9885c' }}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#4a3728' }}>{t.checkOut} *</label>
                <input
                  type="date"
                  value={currentBooking.checkOut}
                  onChange={(e) => setCurrentBooking({ ...currentBooking, checkOut: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: '#c9885c' }}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#4a3728' }}>{t.paymentMethod}</label>
                <select
                  value={currentBooking.paymentMethod}
                  onChange={(e) => setCurrentBooking({ ...currentBooking, paymentMethod: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: '#c9885c' }}
                >
                  {PAYMENT_METHODS.map(method => (
                    <option key={method.id} value={method.id}>{method.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold mb-3" style={{ color: '#4a3728' }}>{t.selectRoom} *</label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {Object.entries(ROOM_TYPES).map(([key, room]) => (
                  <button
                    key={key}
                    onClick={() => setCurrentBooking({ ...currentBooking, roomType: key })}
                    className={`p-4 rounded-lg border-2 transition text-left ${
                      currentBooking.roomType === key ? 'border-solid' : 'border-gray-300 hover:border-gray-400'
                    }`}
                    style={{
                      background: currentBooking.roomType === key ? '#d4a574' : 'white',
                      borderColor: currentBooking.roomType === key ? '#8b6f47' : '#d4a574',
                      color: currentBooking.roomType === key ? 'white' : '#4a3728',
                    }}
                  >
                    <div className="font-semibold">{room.name}</div>
                    <div className="text-sm">${room.price}/night</div>
                    <div className="text-xs mt-1" style={{ opacity: 0.8 }}>{ROOM_DESCRIPTIONS[key]}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#4a3728' }}>Number of Rooms *</label>
                <select
                  value={currentBooking.quantity}
                  onChange={(e) => setCurrentBooking({ ...currentBooking, quantity: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: '#c9885c' }}
                >
                  {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#4a3728' }}>{t.petFriendly}</label>
                <div className="flex items-center gap-4 mt-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentBooking.petFriendly}
                      onChange={(e) => setCurrentBooking({ ...currentBooking, petFriendly: e.target.checked })}
                      className="w-5 h-5"
                    />
                    <span style={{ color: '#4a3728' }}>Yes</span>
                  </label>
                  {currentBooking.petFriendly && <span style={{ color: '#c9885c' }} className="font-semibold">+$25</span>}
                </div>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold mb-3" style={{ color: '#4a3728' }}>Type of Booking *</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <button
                  onClick={() => setCurrentBooking({ ...currentBooking, bookingType: 'roar' })}
                  className={`p-4 rounded-lg border-2 transition text-left font-semibold ${
                    currentBooking.bookingType === 'roar' ? 'border-solid' : 'border-gray-300 hover:border-gray-400'
                  }`}
                  style={{
                    background: currentBooking.bookingType === 'roar' ? '#d4a574' : 'white',
                    borderColor: currentBooking.bookingType === 'roar' ? '#8b6f47' : '#d4a574',
                    color: currentBooking.bookingType === 'roar' ? 'white' : '#4a3728',
                  }}
                >
                  🎉 ROAR Event/Group
                  <div style={{ fontSize: '12px', opacity: 0.9, marginTop: '4px' }}>Event attendees & groups</div>
                </button>
                <button
                  onClick={() => setCurrentBooking({ ...currentBooking, bookingType: 'oil-company' })}
                  className={`p-4 rounded-lg border-2 transition text-left font-semibold ${
                    currentBooking.bookingType === 'oil-company' ? 'border-solid' : 'border-gray-300 hover:border-gray-400'
                  }`}
                  style={{
                    background: currentBooking.bookingType === 'oil-company' ? '#d4a574' : 'white',
                    borderColor: currentBooking.bookingType === 'oil-company' ? '#8b6f47' : '#d4a574',
                    color: currentBooking.bookingType === 'oil-company' ? 'white' : '#4a3728',
                  }}
                >
                  💼 Business/Corporate
                  <div style={{ fontSize: '12px', opacity: 0.9, marginTop: '4px' }}>Work-related stays</div>
                </button>
                <button
                  onClick={() => setCurrentBooking({ ...currentBooking, bookingType: 'leisure' })}
                  className={`p-4 rounded-lg border-2 transition text-left font-semibold ${
                    currentBooking.bookingType === 'leisure' ? 'border-solid' : 'border-gray-300 hover:border-gray-400'
                  }`}
                  style={{
                    background: currentBooking.bookingType === 'leisure' ? '#d4a574' : 'white',
                    borderColor: currentBooking.bookingType === 'leisure' ? '#8b6f47' : '#d4a574',
                    color: currentBooking.bookingType === 'leisure' ? 'white' : '#4a3728',
                  }}
                >
                  🏖️ Leisure/Tourism
                  <div style={{ fontSize: '12px', opacity: 0.9, marginTop: '4px' }}>Vacation & personal travel</div>
                </button>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2" style={{ color: '#4a3728' }}>{t.specialRequests}</label>
              <textarea
                value={currentBooking.notes}
                onChange={(e) => setCurrentBooking({ ...currentBooking, notes: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                style={{ borderColor: '#c9885c' }}
                placeholder={t.specialRequests}
                rows="3"
              />
            </div>

            <div className="bg-blue-50 p-4 rounded-lg mb-6 border-l-4 border-blue-500">
              <p className="text-sm text-blue-900"><strong>Note:</strong> 50% deposit required to hold your reservation. Remaining balance due at check-in.</p>
              <p className="text-xs text-blue-800 mt-2"><a href={CANCELLATION_POLICY_URL} target="_blank" rel="noopener noreferrer" className="underline">View Cancellation Policy</a></p>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div>
                <div className="text-sm" style={{ color: '#4a3728' }}>{t.totalNights} {calculateNights()} {t.nights}</div>
                <div className="text-4xl font-bold" style={{ color: '#8b6f47' }}>
                  ${calculateTotal().toFixed(2)}
                </div>
              </div>
              <button
                onClick={handleCreateBooking}
                className="w-full md:w-auto px-8 py-4 text-white font-bold rounded-lg hover:shadow-lg transition"
                style={{ background: 'linear-gradient(135deg, #c9885c 0%, #a0653d 100%)' }}
              >
                {t.reserveNow}
              </button>
            </div>
          </section>

          <section className="rounded-lg shadow-lg p-6 mb-12" style={{ background: '#f5ede4' }}>
            <h3 className="text-2xl font-bold mb-6" style={{ color: '#4a3728' }}>{t.amenities}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {AMENITIES.map((amenity, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ background: '#8b6f47' }}></div>
                  <span style={{ color: '#4a3728' }}>{amenity}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg shadow-lg p-6 mb-12" style={{ background: '#f5ede4' }}>
            <h3 className="text-2xl font-bold mb-6" style={{ color: '#4a3728' }}>{t.dining}</h3>
            <p className="text-sm mb-6" style={{ color: '#8b6f47' }}>All locations are within easy walking distance on Main Street</p>
            <div className="space-y-6">
              {LOCAL_DINING.map((place, idx) => (
                <div key={idx} className="border-l-4 pl-4 pb-4" style={{ borderColor: '#c9885c' }}>
                  <h4 className="text-lg font-bold" style={{ color: '#4a3728' }}>{place.name}</h4>
                  <p className="font-semibold text-sm mb-2" style={{ color: '#8b6f47' }}>{place.type}</p>
                  <p style={{ color: '#6b5844' }}>📍 {place.address}</p>
                  <p style={{ color: '#6b5844' }}>📞 {place.phone}</p>
                  <p style={{ color: '#6b5844' }} className="text-sm">⏰ {place.hours}</p>
                  <p style={{ color: '#8b6f47' }} className="text-sm">🚶 {place.distance}</p>
                  <p className="text-slate-600 italic text-sm mt-2">{place.notes}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg shadow-lg p-6 mb-12" style={{ background: '#f5ede4' }}>
            <h3 className="text-2xl font-bold mb-6" style={{ color: '#4a3728' }}>Guest Reviews</h3>
            <div className="space-y-4">
              {reviews.length === 0 ? (
                <p style={{ color: '#8b6f47' }}>No reviews yet. Be the first to review!</p>
              ) : (
                reviews.map(review => (
                  <div key={review.id} className="p-4 bg-white rounded-lg border-l-4" style={{ borderColor: '#c9885c' }}>
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-semibold" style={{ color: '#4a3728' }}>{review.guestName}</p>
                      <div className="flex">
                        {[...Array(review.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                    </div>
                    <p style={{ color: '#6b5844' }}>{review.review}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </main>

        {showPasswordInput && !isAdminLoggedIn && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="rounded-lg p-8 w-full max-w-sm shadow-2xl" style={{ background: '#f5ede4' }}>
              <h2 className="text-3xl font-bold mb-6" style={{ color: '#4a3728' }}>Admin Login</h2>
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAdminLogin()}
                placeholder="Password"
                className="w-full px-4 py-3 border-2 rounded-lg mb-6 focus:outline-none focus:ring-2 text-lg"
                style={{ borderColor: '#c9885c' }}
                autoFocus
              />
              <div className="flex gap-3">
                <button
                  onClick={handleAdminLogin}
                  className="flex-1 px-4 py-3 text-white font-semibold rounded-lg hover:shadow-lg transition"
                  style={{ background: 'linear-gradient(135deg, #c9885c 0%, #a0653d 100%)' }}
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    setShowPasswordInput(false);
                    setAdminPassword('');
                  }}
                  className="flex-1 px-4 py-3 font-semibold rounded-lg hover:opacity-80 transition"
                  style={{ background: '#d4a574', color: '#4a3728' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        <footer className="text-center py-6 mt-12 text-amber-100" style={{ background: '#3d2817' }}>
          <p>OutSide Inn © 2024 | 117 S Grand Ave, Rangely, CO 81648</p>
        </footer>
      </div>
    );
  }

  // ADMIN LOGIN SCREEN
  if (!isAdminLoggedIn) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="rounded-lg p-6 w-full max-w-sm" style={{ background: '#f5ede4' }}>
          <h2 className="text-2xl font-bold mb-4" style={{ color: '#4a3728' }}>Admin Login</h2>
          <input
            type="password"
            value={adminPassword}
            onChange={(e) => setAdminPassword(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAdminLogin()}
            placeholder="Enter admin password"
            className="w-full px-4 py-2 border rounded-lg mb-4 focus:outline-none focus:ring-2"
            style={{ borderColor: '#c9885c' }}
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={handleAdminLogin}
              className="flex-1 px-4 py-2 text-white font-semibold rounded-lg"
              style={{ background: 'linear-gradient(135deg, #c9885c 0%, #a0653d 100%)' }}
            >
              Login
            </button>
            <button
              onClick={() => {
                setCurrentView('public');
                setAdminPassword('');
              }}
              className="flex-1 px-4 py-2 font-semibold rounded-lg"
              style={{ background: '#d4a574', color: '#4a3728' }}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ADMIN DASHBOARD
  return (
    <div className="min-h-screen" style={{ background: '#f0f2f5' }}>
      {/* Top Navigation */}
      <div style={{ background: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)' }} className="shadow-lg sticky top-0 z-50">
        <div className="max-w-full mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-white">Admin Dashboard</h1>
              {notifications.filter(n => !n.read).length > 0 && (
                <div className="flex items-center gap-1 px-2 py-1 bg-red-600 text-white rounded text-xs font-semibold">
                  <Bell className="w-3 h-3" />
                  {notifications.filter(n => !n.read).length}
                </div>
              )}
            </div>
            <button
              onClick={() => {
                setIsAdminLoggedIn(false);
                setCurrentView('public');
              }}
              className="flex items-center gap-2 px-3 py-1 bg-red-600 text-white rounded text-sm font-semibold hover:bg-red-700"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-1 overflow-x-auto pb-2">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: Home },
              { id: 'bookings', label: 'Bookings', icon: Calendar },
              { id: 'rooms', label: 'Room Status', icon: Key },
              { id: 'checkin', label: 'Check-in/Out', icon: Clock },
              { id: 'guests', label: 'Guests', icon: Users },
              { id: 'reviews', label: 'Reviews', icon: Star },
              { id: 'payments', label: 'Payments', icon: CreditCard },
              { id: 'cleaning', label: 'Cleaning', icon: AlertCircle },
              { id: 'income', label: 'Income', icon: DollarSign },
              { id: 'contractors', label: 'Contractors', icon: Users },
            ].map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => { setAdminView(item.id); setIncomeReportView('summary'); }}
                  className={`flex items-center gap-1 px-3 py-2 rounded text-sm font-semibold whitespace-nowrap transition ${
                    adminView === item.id
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-white hover:bg-opacity-10'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-full mx-auto p-6">
        {/* DASHBOARD VIEW */}
        {adminView === 'dashboard' && (
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Dashboard</h2>

            {notifications.filter(n => !n.read).length > 0 && (
              <div className="mb-6 p-4 bg-blue-100 border-l-4 border-blue-500 rounded">
                <h3 className="font-bold text-blue-900 mb-2">Notifications ({notifications.filter(n => !n.read).length})</h3>
                {notifications.filter(n => !n.read).slice(0, 3).map(notif => (
                  <div key={notif.id} className="text-sm text-blue-800 mb-1">
                    • {notif.message}
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="rounded-lg shadow p-6" style={{ background: 'white', borderLeft: '4px solid #3b82f6' }}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Today Revenue</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">${reports.revenueToday.toFixed(2)}</p>
                  </div>
                  <DollarSign className="w-10 h-10 text-blue-500 opacity-50" />
                </div>
              </div>

              <div className="rounded-lg shadow p-6" style={{ background: 'white', borderLeft: '4px solid #10b981' }}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Check-ins Today</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">{getCheckInsToday().length}</p>
                  </div>
                  <Clock className="w-10 h-10 text-green-500 opacity-50" />
                </div>
              </div>

              <div className="rounded-lg shadow p-6" style={{ background: 'white', borderLeft: '4px solid #f59e0b' }}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Occupancy Rate</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">{reports.occupancyRateToday}%</p>
                  </div>
                  <TrendingUp className="w-10 h-10 text-amber-500 opacity-50" />
                </div>
              </div>

              <div className="rounded-lg shadow p-6" style={{ background: 'white', borderLeft: '4px solid #8b5cf6' }}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Total Bookings</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">{reports.totalBookings}</p>
                  </div>
                  <Calendar className="w-10 h-10 text-purple-500 opacity-50" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                <h2 className="text-xl font-bold text-gray-800 mb-4">Today's Check-ins ({getCheckInsToday().length})</h2>
                {getCheckInsToday().length === 0 ? (
                  <p className="text-gray-500 italic">No check-ins scheduled</p>
                ) : (
                  <div className="space-y-3">
                    {getCheckInsToday().map(booking => (
                      <div key={booking.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                        <div>
                          <p className="font-semibold text-gray-800">{booking.guestName}</p>
                          <p className="text-sm text-gray-600">Room {booking.roomNumber}</p>
                        </div>
                        <button
                          onClick={() => handleCheckIn(booking.id)}
                          className="px-3 py-1 bg-blue-600 text-white rounded text-sm font-semibold hover:bg-blue-700"
                        >
                          Check In
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                <h2 className="text-xl font-bold text-gray-800 mb-4">Today's Check-outs ({getCheckOutsToday().length})</h2>
                {getCheckOutsToday().length === 0 ? (
                  <p className="text-gray-500 italic">No check-outs scheduled</p>
                ) : (
                  <div className="space-y-3">
                    {getCheckOutsToday().map(booking => (
                      <div key={booking.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                        <div>
                          <p className="font-semibold text-gray-800">{booking.guestName}</p>
                          <p className="text-sm text-gray-600">Room {booking.roomNumber}</p>
                        </div>
                        <button
                          onClick={() => handleCheckOut(booking.id)}
                          className="px-3 py-1 bg-red-600 text-white rounded text-sm font-semibold hover:bg-red-700"
                        >
                          Check Out
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* BOOKINGS VIEW */}
        {adminView === 'bookings' && (
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Bookings Management</h2>

            <div className="rounded-lg shadow p-6 mb-6" style={{ background: 'white' }}>
              <h3 className="text-lg font-bold text-gray-800 mb-4">Add New Booking</h3>
              <p className="text-xs text-gray-600 mb-3">Only available rooms are shown</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                <input
                  type="text"
                  placeholder="Guest Name"
                  value={currentBooking.guestName}
                  onChange={(e) => setCurrentBooking({ ...currentBooking, guestName: e.target.value })}
                  className="px-3 py-2 border rounded text-sm"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={currentBooking.email}
                  onChange={(e) => setCurrentBooking({ ...currentBooking, email: e.target.value })}
                  className="px-3 py-2 border rounded text-sm"
                />
                <input
                  type="tel"
                  placeholder="Phone"
                  value={currentBooking.phone}
                  onChange={(e) => setCurrentBooking({ ...currentBooking, phone: e.target.value })}
                  className="px-3 py-2 border rounded text-sm"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
                <select
                  value={currentBooking.roomType}
                  onChange={(e) => setCurrentBooking({ ...currentBooking, roomType: e.target.value })}
                  className="px-3 py-2 border rounded text-sm"
                >
                  {Object.entries(ROOM_TYPES).map(([key, room]) => (
                    <option key={key} value={key}>{room.name}</option>
                  ))}
                </select>
                <select
                  value={currentBooking.roomNumber}
                  onChange={(e) => setCurrentBooking({ ...currentBooking, roomNumber: e.target.value })}
                  className="px-3 py-2 border rounded text-sm"
                >
                  <option value="">Select Room</option>
                  {getAvailableRooms().sort((a, b) => parseInt(a.num) - parseInt(b.num)).map(room => (
                    <option key={room.num} value={room.num}>Room {room.num}</option>
                  ))}
                </select>
                <input
                  type="date"
                  value={currentBooking.checkIn}
                  onChange={(e) => setCurrentBooking({ ...currentBooking, checkIn: e.target.value })}
                  className="px-3 py-2 border rounded text-sm"
                />
                <input
                  type="date"
                  value={currentBooking.checkOut}
                  onChange={(e) => setCurrentBooking({ ...currentBooking, checkOut: e.target.value })}
                  className="px-3 py-2 border rounded text-sm"
                />
              </div>
              <button
                onClick={handleCreateBooking}
                className="px-4 py-2 bg-blue-600 text-white rounded text-sm font-semibold hover:bg-blue-700"
              >
                Create Booking
              </button>
            </div>

            <div className="rounded-lg shadow overflow-hidden" style={{ background: 'white' }}>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead style={{ background: '#f3f4f6' }}>
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Guest</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Room</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Check-in</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Check-out</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Total</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Paid</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Payment</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {bookings.map(booking => (
                      <tr key={booking.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2 text-gray-800">{booking.guestName}</td>
                        <td className="px-4 py-2 text-gray-800">#{booking.roomNumber}</td>
                        <td className="px-4 py-2 text-gray-800">{booking.checkIn}</td>
                        <td className="px-4 py-2 text-gray-800">{booking.checkOut}</td>
                        <td className="px-4 py-2 font-semibold text-gray-800">${booking.total.toFixed(2)}</td>
                        <td className="px-4 py-2">
                          <span className={`px-2 py-1 rounded text-xs font-semibold text-white ${booking.paid ? 'bg-green-500' : 'bg-yellow-500'}`}>
                            ${booking.paymentAmount.toFixed(2)}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-xs text-gray-600">
                          {booking.paymentMethod === 'credit-card' ? '💳 Card' : booking.paymentMethod === 'cash' ? '💵 Cash' : booking.paymentMethod === 'check' ? '✓ Check' : booking.paymentMethod}
                        </td>
                        <td className="px-4 py-2 flex gap-2">
                          <button
                            onClick={() => handleTakePayment(booking.id)}
                            className="text-green-600 hover:text-green-800 text-xs font-semibold"
                          >
                            Take Pay
                          </button>
                          <button
                            onClick={() => handleDeleteBooking(booking.id)}
                            className="text-red-600 hover:text-red-800 text-xs font-semibold"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ROOM STATUS VIEW */}
        {adminView === 'rooms' && (
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Room Status Board</h2>
            
            {Object.entries(ROOM_TYPES).map(([typeKey, typeInfo]) => {
              const roomsOfType = Object.entries(ROOM_NUMBERS)
                .filter(([_, type]) => type === typeKey)
                .sort((a, b) => parseInt(a[0]) - parseInt(b[0]));

              return (
                <div key={typeKey} className="mb-8">
                  <h3 className="text-lg font-bold text-gray-800 mb-4 px-2 py-2" style={{ background: '#e5e7eb', borderRadius: '4px' }}>
                    {typeInfo.name}
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {roomsOfType.map(([roomNum, _]) => {
                      const booking = bookings.find(b => b.roomNumber === roomNum);
                      const isOccupied = booking && new Date(booking.checkIn) <= new Date() && new Date(booking.checkOut) > new Date();
                      
                      return (
                        <div key={roomNum} className="rounded-lg shadow p-3" style={{ background: 'white' }}>
                          <h4 className="font-bold text-sm text-gray-800 mb-2">Room {roomNum}</h4>
                          <div className={`px-2 py-1 rounded text-xs font-semibold text-white text-center ${
                            isOccupied ? 'bg-yellow-500' : 'bg-green-500'
                          }`}>
                            {isOccupied ? 'Occupied' : 'Available'}
                          </div>
                          {isOccupied && (
                            <div className="text-xs text-gray-600 mt-2">
                              <p className="font-semibold">{booking?.guestName}</p>
                              <p>In: {booking?.checkIn}</p>
                              <p>Out: {booking?.checkOut}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* CHECK-IN/CHECK-OUT VIEW */}
        {adminView === 'checkin' && (
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Check-in / Check-out</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                <h3 className="text-xl font-bold text-gray-800 mb-4 text-green-600">Check-ins Today ({getCheckInsToday().length})</h3>
                {getCheckInsToday().length === 0 ? (
                  <p className="text-gray-500 italic">No check-ins scheduled</p>
                ) : (
                  <div className="space-y-3">
                    {getCheckInsToday().map(booking => (
                      <div key={booking.id} className="p-4 border-2 border-green-200 rounded-lg bg-green-50">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-bold text-gray-800">{booking.guestName}</p>
                            <p className="text-sm text-gray-600">Room {booking.roomNumber}</p>
                            <p className="text-sm text-gray-600">{booking.phone}</p>
                          </div>
                          <button
                            onClick={() => handleCheckIn(booking.id)}
                            className="px-3 py-2 bg-green-600 text-white rounded text-sm font-semibold hover:bg-green-700"
                          >
                            Check In
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                <h3 className="text-xl font-bold text-gray-800 mb-4 text-red-600">Check-outs Today ({getCheckOutsToday().length})</h3>
                {getCheckOutsToday().length === 0 ? (
                  <p className="text-gray-500 italic">No check-outs scheduled</p>
                ) : (
                  <div className="space-y-3">
                    {getCheckOutsToday().map(booking => (
                      <div key={booking.id} className="p-4 border-2 border-red-200 rounded-lg bg-red-50">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-bold text-gray-800">{booking.guestName}</p>
                            <p className="text-sm text-gray-600">Room {booking.roomNumber}</p>
                            <p className="text-sm text-gray-600">{booking.phone}</p>
                          </div>
                          <button
                            onClick={() => handleCheckOut(booking.id)}
                            className="px-3 py-1 bg-red-600 text-white rounded text-sm font-semibold hover:bg-red-700"
                          >
                            Check Out
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* GUEST LIST VIEW */}
        {adminView === 'guests' && (
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Guest Management</h2>
            <div className="rounded-lg shadow overflow-hidden" style={{ background: 'white' }}>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead style={{ background: '#f3f4f6' }}>
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Guest Name</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Email</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Phone</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Total Stays</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Preferences</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {guests.map(guest => (
                      <tr key={guest.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2 font-semibold text-gray-800">{guest.name}</td>
                        <td className="px-4 py-2 text-gray-800">{guest.email}</td>
                        <td className="px-4 py-2 text-gray-800">{guest.phone}</td>
                        <td className="px-4 py-2 text-gray-800">{guest.totalStays}</td>
                        <td className="px-4 py-2 text-gray-800 text-xs">{guest.preferences || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* REVIEWS VIEW */}
        {adminView === 'reviews' && (
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Guest Reviews & Feedback</h2>

            <div className="rounded-lg shadow p-6 mb-6" style={{ background: 'white' }}>
              <h3 className="text-lg font-bold text-gray-800 mb-4">Add Review</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                <input
                  type="text"
                  placeholder="Guest Name"
                  value={newReview.guestName}
                  onChange={(e) => setNewReview({ ...newReview, guestName: e.target.value })}
                  className="px-3 py-2 border rounded text-sm"
                />
                <select
                  value={newReview.rating}
                  onChange={(e) => setNewReview({ ...newReview, rating: parseInt(e.target.value) })}
                  className="px-3 py-2 border rounded text-sm"
                >
                  {[5, 4, 3, 2, 1].map(rating => (
                    <option key={rating} value={rating}>{rating} Stars</option>
                  ))}
                </select>
              </div>
              <textarea
                placeholder="Guest review"
                value={newReview.review}
                onChange={(e) => setNewReview({ ...newReview, review: e.target.value })}
                className="w-full px-3 py-2 border rounded text-sm mb-4"
                rows="3"
              />
              <button
                onClick={handleAddReview}
                className="px-4 py-2 bg-blue-600 text-white rounded text-sm font-semibold hover:bg-blue-700"
              >
                Add Review
              </button>
            </div>

            <div className="space-y-4">
              {reviews.length === 0 ? (
                <p className="text-gray-500">No reviews yet</p>
              ) : (
                reviews.map(review => (
                  <div key={review.id} className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-gray-800">{review.guestName}</h3>
                      <div className="flex">
                        {[...Array(review.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-700">{review.review}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* PAYMENTS VIEW */}
        {adminView === 'payments' && (
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Payment Management</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="rounded-lg shadow p-6" style={{ background: 'white', borderTop: '4px solid #10b981' }}>
                <p className="text-gray-600 text-sm font-semibold">Total Paid</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">${bookings.filter(b => b.paid).reduce((sum, b) => sum + b.total, 0).toFixed(2)}</p>
              </div>
              <div className="rounded-lg shadow p-6" style={{ background: 'white', borderTop: '4px solid #f59e0b' }}>
                <p className="text-gray-600 text-sm font-semibold">Pending Payment</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">${bookings.filter(b => !b.paid).reduce((sum, b) => sum + (b.total - b.paymentAmount), 0).toFixed(2)}</p>
              </div>
              <div className="rounded-lg shadow p-6" style={{ background: 'white', borderTop: '4px solid #3b82f6' }}>
                <p className="text-gray-600 text-sm font-semibold">Payment Methods</p>
                <p className="text-2xl font-bold text-gray-800 mt-2">Stripe, PayPal, Cash</p>
              </div>
            </div>

            <div className="rounded-lg shadow p-6" style={{ background: 'white' }}>
              <h3 className="text-lg font-bold text-gray-800 mb-4">Payment Records</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead style={{ background: '#f3f4f6' }}>
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Guest</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Total</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Paid</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Method</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {bookings.map(booking => (
                      <tr key={booking.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2 text-gray-800">{booking.guestName}</td>
                        <td className="px-4 py-2 font-semibold text-gray-800">${booking.total.toFixed(2)}</td>
                        <td className="px-4 py-2 font-semibold text-gray-800">${booking.paymentAmount.toFixed(2)}</td>
                        <td className="px-4 py-2 text-gray-800">{PAYMENT_METHODS.find(m => m.id === booking.paymentMethod)?.name || booking.paymentMethod}</td>
                        <td className="px-4 py-2">
                          <span className={`px-2 py-1 rounded text-xs font-semibold text-white ${booking.paid ? 'bg-green-500' : 'bg-yellow-500'}`}>
                            {booking.paid ? 'PAID' : 'PENDING'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* CLEANING VIEW */}
        {adminView === 'cleaning' && (
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Housekeeping</h2>

            <div className="rounded-lg shadow p-6 mb-6" style={{ background: 'white' }}>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">Rooms to Clean Today</h3>
                  <p className="text-sm text-gray-600">Checkouts: {getCheckOutsToday().length}</p>
                </div>
              </div>

              {getCheckOutsToday().length === 0 ? (
                <p className="text-gray-500 italic">No rooms to clean today</p>
              ) : (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="space-y-2 font-mono text-sm text-gray-800">
                    {getCheckOutsToday().sort((a, b) => parseInt(a.roomNumber) - parseInt(b.roomNumber)).map((booking, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded">
                        <input type="checkbox" className="w-4 h-4" />
                        <span>{idx + 1}. Room {booking.roomNumber} ({ROOM_TYPES[booking.roomType].name})</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* INCOME VIEW - WITH CHARTS */}
        {adminView === 'income' && (
          <div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <h2 className="text-3xl font-bold text-gray-800">Income & Reports</h2>
              <div className="flex gap-3">
                <button
                  onClick={handlePrintIncome}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 text-sm"
                >
                  <Printer className="w-4 h-4" />
                  Print Report
                </button>
                <button
                  onClick={handleDownloadExcel}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 text-sm"
                >
                  <Download className="w-4 h-4" />
                  Download Excel
                </button>
              </div>
            </div>

            {/* Report View Tabs */}
            <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-300 pb-0">
              {[
                { id: 'comprehensive', label: '📑 Comprehensive Report' },
                { id: 'summary', label: 'Summary' },
                { id: 'performance', label: '📋 Performance Report' },
                { id: 'source', label: '📊 Revenue by Source' },
                { id: 'rooms', label: '🏨 Room Performance' },
                { id: 'expenses', label: '💰 Expenses & Profit' },
                { id: 'charts', label: '📈 Charts' },
                { id: 'monthly', label: 'Monthly Breakdown' },
                { id: 'yoy', label: 'Year-over-Year' },
                { id: 'metrics', label: 'Key Metrics' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setIncomeReportView(tab.id)}
                  className={`px-4 py-3 font-semibold text-sm border-b-2 transition ${
                    incomeReportView === tab.id
                      ? 'text-blue-600 border-blue-600'
                      : 'text-gray-600 border-transparent hover:text-gray-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* COMPREHENSIVE BUSINESS REPORT VIEW */}
            {incomeReportView === 'comprehensive' && (
              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-6">📑 Comprehensive Business Report</h3>
                <p className="text-sm text-gray-600 mb-6">Complete overview of all operations across the entire admin dashboard</p>

                {/* Overall Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  <div className="rounded-lg shadow p-4" style={{ background: 'white', borderTop: '4px solid #10b981' }}>
                    <p className="text-gray-600 text-xs font-semibold uppercase">Total Bookings</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">{generateComprehensiveBusinessReport().bookingMetrics.totalBookings}</p>
                    <p className="text-xs text-gray-500 mt-1">{generateComprehensiveBusinessReport().bookingMetrics.paidBookings} paid, {generateComprehensiveBusinessReport().bookingMetrics.pendingPayments} pending</p>
                  </div>

                  <div className="rounded-lg shadow p-4" style={{ background: 'white', borderTop: '4px solid #3b82f6' }}>
                    <p className="text-gray-600 text-xs font-semibold uppercase">Total Guests</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">{generateComprehensiveBusinessReport().guestMetrics.totalGuests}</p>
                    <p className="text-xs text-gray-500 mt-1">{generateComprehensiveBusinessReport().guestMetrics.repeatGuests} repeat, {generateComprehensiveBusinessReport().guestMetrics.newGuests} new</p>
                  </div>

                  <div className="rounded-lg shadow p-4" style={{ background: 'white', borderTop: '4px solid #f59e0b' }}>
                    <p className="text-gray-600 text-xs font-semibold uppercase">Gross Revenue</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">${generateComprehensiveBusinessReport().financialSummary.grossRevenue}</p>
                    <p className="text-xs text-gray-500 mt-1">All time total</p>
                  </div>

                  <div className="rounded-lg shadow p-4" style={{ background: 'white', borderTop: '4px solid #8b5cf6' }}>
                    <p className="text-gray-600 text-xs font-semibold uppercase">Net Profit</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">${generateComprehensiveBusinessReport().financialSummary.netProfit}</p>
                    <p className="text-xs text-gray-500 mt-1">{generateComprehensiveBusinessReport().financialSummary.profitMargin}% margin</p>
                  </div>
                </div>

                {/* Booking Overview */}
                <div className="rounded-lg shadow p-6 mb-8" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">📅 Booking Overview</h3>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="bg-blue-50 p-4 rounded text-center">
                      <p className="text-2xl font-bold text-blue-600">{generateComprehensiveBusinessReport().bookingMetrics.upcomingBookings}</p>
                      <p className="text-xs text-gray-600 mt-1">Upcoming</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded text-center">
                      <p className="text-2xl font-bold text-green-600">{generateComprehensiveBusinessReport().bookingMetrics.activeBookings}</p>
                      <p className="text-xs text-gray-600 mt-1">Active Now</p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded text-center">
                      <p className="text-2xl font-bold text-purple-600">{generateComprehensiveBusinessReport().bookingMetrics.completedBookings}</p>
                      <p className="text-xs text-gray-600 mt-1">Completed</p>
                    </div>
                    <div className="bg-amber-50 p-4 rounded text-center">
                      <p className="text-2xl font-bold text-amber-600">${generateComprehensiveBusinessReport().bookingMetrics.totalPaymentCollected.toFixed(0)}</p>
                      <p className="text-xs text-gray-600 mt-1">Collected</p>
                    </div>
                    <div className="bg-red-50 p-4 rounded text-center">
                      <p className="text-2xl font-bold text-red-600">${generateComprehensiveBusinessReport().bookingMetrics.totalPaymentPending.toFixed(0)}</p>
                      <p className="text-xs text-gray-600 mt-1">Pending</p>
                    </div>
                  </div>
                </div>

                {/* Guest Analytics */}
                <div className="rounded-lg shadow p-6 mb-8" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">👥 Guest Analytics</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Guest Satisfaction (Average Review)</p>
                      <div className="flex items-center gap-3">
                        <p className="text-4xl font-bold text-yellow-500">{generateComprehensiveBusinessReport().guestMetrics.customerSatisfaction !== 'N/A' ? generateComprehensiveBusinessReport().guestMetrics.customerSatisfaction : '—'}</p>
                        <div className="flex">
                          {generateComprehensiveBusinessReport().guestMetrics.customerSatisfaction !== 'N/A' && [...Array(Math.round(parseFloat(generateComprehensiveBusinessReport().guestMetrics.customerSatisfaction)))].map((_, i) => (
                            <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                          ))}
                          {generateComprehensiveBusinessReport().guestMetrics.customerSatisfaction === 'N/A' && <p className="text-sm text-gray-500">No reviews yet</p>}
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">{generateComprehensiveBusinessReport().guestMetrics.totalReviews} reviews</p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded">
                      <p className="text-sm font-semibold text-gray-700 mb-2">Repeat Guest Rate</p>
                      <p className="text-3xl font-bold text-blue-600">{generateComprehensiveBusinessReport().guestMetrics.repeatGuestPercentage}%</p>
                      <p className="text-xs text-gray-600 mt-2">{generateComprehensiveBusinessReport().guestMetrics.repeatGuests} out of {generateComprehensiveBusinessReport().guestMetrics.totalGuests} guests</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded">
                      <p className="text-sm font-semibold text-gray-700 mb-2">Average Booking Value</p>
                      <p className="text-3xl font-bold text-green-600">${generateComprehensiveBusinessReport().bookingMetrics.averageBookingValue}</p>
                      <p className="text-xs text-gray-600 mt-2">Per booking</p>
                    </div>
                  </div>
                </div>

                {/* Revenue Breakdown */}
                <div className="rounded-lg shadow p-6 mb-8" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">💰 Revenue Breakdown by Source</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-4 bg-amber-50 rounded border-l-4 border-amber-500">
                      <p className="text-sm font-semibold text-gray-700">🎉 ROAR Events</p>
                      <p className="text-2xl font-bold text-gray-800 mt-2">${generateComprehensiveBusinessReport().revenueBreakdown.roar.toFixed(2)}</p>
                      <p className="text-xs text-gray-600 mt-1">{generateComprehensiveBusinessReport().revenueBySource.roar.bookings} bookings</p>
                    </div>
                    <div className="p-4 bg-blue-50 rounded border-l-4 border-blue-500">
                      <p className="text-sm font-semibold text-gray-700">💼 Oil Company B2B</p>
                      <p className="text-2xl font-bold text-gray-800 mt-2">${generateComprehensiveBusinessReport().revenueBreakdown.oilCompany.toFixed(2)}</p>
                      <p className="text-xs text-gray-600 mt-1">{generateComprehensiveBusinessReport().revenueBySource['oil-company'].bookings} bookings</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded border-l-4 border-green-500">
                      <p className="text-sm font-semibold text-gray-700">🏖️ Leisure/Tourism</p>
                      <p className="text-2xl font-bold text-gray-800 mt-2">${generateComprehensiveBusinessReport().revenueBreakdown.leisure.toFixed(2)}</p>
                      <p className="text-xs text-gray-600 mt-1">{generateComprehensiveBusinessReport().revenueBySource.leisure.bookings} bookings</p>
                    </div>
                  </div>
                </div>

                {/* Room Performance */}
                <div className="rounded-lg shadow p-6 mb-8" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">🏨 Room Performance Summary</h3>
                  <p className="text-sm text-gray-600 mb-4">Average Occupancy: {generateComprehensiveBusinessReport().avgOccupancy}%</p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead style={{ background: '#f3f4f6' }}>
                        <tr>
                          <th className="px-4 py-2 text-left font-semibold text-gray-700">Room Type</th>
                          <th className="px-4 py-2 text-right font-semibold text-gray-700">Occupancy</th>
                          <th className="px-4 py-2 text-right font-semibold text-gray-700">Revenue</th>
                          <th className="px-4 py-2 text-right font-semibold text-gray-700">Bookings</th>
                          <th className="px-4 py-2 text-right font-semibold text-gray-700">ADR</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {Object.entries(generateComprehensiveBusinessReport().roomMetrics).map(([key, room]) => (
                          <tr key={key} className="hover:bg-gray-50">
                            <td className="px-4 py-2 font-semibold text-gray-800">{room.name}</td>
                            <td className="px-4 py-2 text-right text-gray-800">{room.occupancy}%</td>
                            <td className="px-4 py-2 text-right font-semibold text-gray-800">${room.revenue.toFixed(2)}</td>
                            <td className="px-4 py-2 text-right text-gray-800">{room.bookings}</td>
                            <td className="px-4 py-2 text-right text-gray-800">${room.adr}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Payment Methods */}
                <div className="rounded-lg shadow p-6 mb-8" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">💳 Payment Methods Used</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(generateComprehensiveBusinessReport().paymentMethodBreakdown).map(([key, method]) => (
                      <div key={key} className="p-4 bg-gray-50 rounded">
                        <p className="font-semibold text-gray-800">{method.name}</p>
                        <div className="flex justify-between mt-2">
                          <span className="text-sm text-gray-600">{method.count} bookings</span>
                          <span className="font-bold text-gray-800">${method.total.toFixed(2)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Contractor Summary */}
                <div className="rounded-lg shadow p-6 mb-8" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">👨‍💼 Contractor Summary</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="bg-blue-50 p-4 rounded">
                      <p className="text-sm text-gray-600">Total Contractors</p>
                      <p className="text-3xl font-bold text-blue-600 mt-2">{generateComprehensiveBusinessReport().contractorMetrics.totalContractors}</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded">
                      <p className="text-sm text-gray-600">Total Hours Worked</p>
                      <p className="text-3xl font-bold text-green-600 mt-2">{generateComprehensiveBusinessReport().contractorMetrics.totalHoursWorked}</p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded">
                      <p className="text-sm text-gray-600">Total Payroll</p>
                      <p className="text-3xl font-bold text-purple-600 mt-2">${generateComprehensiveBusinessReport().contractorMetrics.totalPaymentToContractors}</p>
                    </div>
                  </div>
                  
                  {generateComprehensiveBusinessReport().topContractors.length > 0 && (
                    <div>
                      <p className="font-semibold text-gray-800 mb-3">Top Contractors</p>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead style={{ background: '#f3f4f6' }}>
                            <tr>
                              <th className="px-4 py-2 text-left font-semibold text-gray-700">Name</th>
                              <th className="px-4 py-2 text-left font-semibold text-gray-700">Role</th>
                              <th className="px-4 py-2 text-right font-semibold text-gray-700">Hours</th>
                              <th className="px-4 py-2 text-right font-semibold text-gray-700">Total Paid</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y">
                            {generateComprehensiveBusinessReport().topContractors.map((contractor, idx) => (
                              <tr key={idx} className="hover:bg-gray-50">
                                <td className="px-4 py-2 font-semibold text-gray-800">{contractor.name}</td>
                                <td className="px-4 py-2 text-gray-800">{contractor.role}</td>
                                <td className="px-4 py-2 text-right text-gray-800">{contractor.hoursWorked}</td>
                                <td className="px-4 py-2 text-right font-semibold text-gray-800">${contractor.totalPaid}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>

                {/* Top Guests */}
                <div className="rounded-lg shadow p-6 mb-8" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">⭐ Top Guests</h3>
                  {generateComprehensiveBusinessReport().topGuests.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead style={{ background: '#f3f4f6' }}>
                          <tr>
                            <th className="px-4 py-2 text-left font-semibold text-gray-700">Guest Name</th>
                            <th className="px-4 py-2 text-left font-semibold text-gray-700">Email</th>
                            <th className="px-4 py-2 text-right font-semibold text-gray-700">Number of Stays</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {generateComprehensiveBusinessReport().topGuests.map((guest, idx) => (
                            <tr key={idx} className="hover:bg-gray-50">
                              <td className="px-4 py-2 font-semibold text-gray-800">{guest.name}</td>
                              <td className="px-4 py-2 text-gray-800">{guest.email}</td>
                              <td className="px-4 py-2 text-right font-bold text-gray-800">{guest.stays}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-500 italic">No guest data available</p>
                  )}
                </div>

                {/* Financial Summary */}
                <div className="rounded-lg shadow p-6 mb-8" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">📊 Financial Summary</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-gray-600">Gross Revenue (All Time)</span>
                        <span className="font-bold text-gray-800">${generateComprehensiveBusinessReport().financialSummary.grossRevenue}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-gray-600">This Month Revenue</span>
                        <span className="font-bold text-gray-800">${generateComprehensiveBusinessReport().financialSummary.monthlyRevenue}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-gray-600">Monthly Expenses</span>
                        <span className="font-bold text-gray-800">${generateComprehensiveBusinessReport().financialSummary.expenses}</span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between py-2 border-b bg-green-50 px-3 rounded">
                        <span className="text-gray-700 font-semibold">Monthly Net Profit</span>
                        <span className="font-bold text-green-600">${generateComprehensiveBusinessReport().financialSummary.netProfit}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b bg-blue-50 px-3 rounded">
                        <span className="text-gray-700 font-semibold">Profit Margin</span>
                        <span className="font-bold text-blue-600">{generateComprehensiveBusinessReport().financialSummary.profitMargin}%</span>
                      </div>
                      <div className="flex justify-between py-2 px-3">
                        <span className="text-gray-700 font-semibold">Contractor Costs</span>
                        <span className="font-bold text-gray-800">${generateComprehensiveBusinessReport().financialSummary.contractorCosts}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Print & Download */}
                <div className="flex gap-3">
                  <button
                    onClick={handlePrintIncome}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
                  >
                    <Printer className="w-5 h-5" />
                    Print Comprehensive Report
                  </button>
                  <button
                    onClick={handleDownloadExcel}
                    className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700"
                  >
                    <Download className="w-5 h-5" />
                    Download Excel
                  </button>
                </div>
              </div>
            )}

            {/* PERFORMANCE REPORT VIEW */}
            {incomeReportView === 'performance' && (
              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-6">📋 Detailed Performance Report</h3>

                {/* Legend Section */}
                <div className="rounded-lg shadow p-6 mb-8" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">📚 Booking Type Categories (Legend)</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-4 border-l-4 border-amber-500 bg-amber-50 rounded">
                      <h4 className="text-lg font-bold text-gray-800 mb-2">🎉 ROAR Events/Groups</h4>
                      <p className="text-sm text-gray-700 mb-3">Bookings from attendees of the annual ROAR (Rangely Outdoor Adventure Retreat) event or group events.</p>
                      <div className="bg-white p-3 rounded text-xs text-gray-600">
                        <p><strong>Typical Season:</strong> Summer (peak season)</p>
                        <p><strong>Booking Pattern:</strong> High volume, group rates</p>
                        <p><strong>Strategic Goal:</strong> Maximize occupancy during ROAR event</p>
                      </div>
                    </div>
                    <div className="p-4 border-l-4 border-blue-500 bg-blue-50 rounded">
                      <h4 className="text-lg font-bold text-gray-800 mb-2">💼 Oil Company B2B</h4>
                      <p className="text-sm text-gray-700 mb-3">Corporate/business bookings from oil industry employees, contractors, and company-sponsored stays.</p>
                      <div className="bg-white p-3 rounded text-xs text-gray-600">
                        <p><strong>Typical Season:</strong> Winter & Year-round</p>
                        <p><strong>Booking Pattern:</strong> Extended stays, bulk rates</p>
                        <p><strong>Strategic Goal:</strong> Maintain steady winter occupancy</p>
                      </div>
                    </div>
                    <div className="p-4 border-l-4 border-green-500 bg-green-50 rounded">
                      <h4 className="text-lg font-bold text-gray-800 mb-2">🏖️ Leisure/Tourism</h4>
                      <p className="text-sm text-gray-700 mb-3">Individual travelers, families, and tourists booking personal vacations or travel through tourism channels.</p>
                      <div className="bg-white p-3 rounded text-xs text-gray-600">
                        <p><strong>Typical Season:</strong> Year-round</p>
                        <p><strong>Booking Pattern:</strong> Variable, direct booking</p>
                        <p><strong>Strategic Goal:</strong> Grow year-round tourism presence</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Executive Summary */}
                <div className="rounded-lg shadow p-6 mb-8" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">📊 Executive Summary</h3>
                  <div className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap font-mono text-sm text-gray-800 mb-4">
                    {generateDetailedReport().executiveSummary}
                  </div>
                </div>

                {/* Booking Source Performance */}
                <div className="rounded-lg shadow p-6 mb-8" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">🎯 Booking Source Performance Analysis</h3>
                  <div className="space-y-4">
                    {Object.entries(generatePerformanceSummary()).slice(0, 3).map(([key, analysis]) => (
                      <div key={key} className="p-4 border-l-4 rounded-lg" style={{ 
                        borderColor: key === 'roarAnalysis' ? '#f59e0b' : key === 'oilCompanyAnalysis' ? '#3b82f6' : '#10b981',
                        background: key === 'roarAnalysis' ? '#fef3c7' : key === 'oilCompanyAnalysis' ? '#dbeafe' : '#dcfce7'
                      }}>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-lg font-bold text-gray-800">{analysis.icon} {analysis.name}</h4>
                          <span className={`px-3 py-1 rounded text-xs font-bold text-white ${
                            analysis.status === 'Strong' ? 'bg-green-500' :
                            analysis.status === 'Moderate' ? 'bg-yellow-500' :
                            'bg-gray-500'
                          }`}>
                            {analysis.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700">{analysis.description}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
                    <p className="text-sm font-semibold text-gray-800 mb-2">💡 Strategic Insight:</p>
                    <p className="text-sm text-gray-700">{generateDetailedReport().overallInsight}</p>
                  </div>
                </div>

                {/* Room Performance */}
                <div className="rounded-lg shadow p-6 mb-8" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">🏨 Room Type Performance Analysis</h3>
                  <div className="space-y-4">
                    {Object.entries(generateRoomPerformanceInsights()).map(([key, insight]) => (
                      <div key={key} className="p-4 bg-gray-50 rounded-lg border-l-4 border-purple-500">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-bold text-gray-800">{insight.name}</h4>
                          <span className={`px-3 py-1 rounded text-xs font-bold text-white ${
                            insight.performance === 'Excellent' ? 'bg-green-500' :
                            insight.performance === 'Good' ? 'bg-blue-500' :
                            'bg-orange-500'
                          }`}>
                            {insight.performance}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700">{insight.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Profitability Analysis */}
                <div className="rounded-lg shadow p-6 mb-8" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">💰 Profitability & Expense Analysis</h3>
                  <div className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap font-mono text-sm text-gray-800 mb-4">
                    {generateDetailedReport().profitabilityAnalysis}
                  </div>
                </div>

                {/* Recommendations */}
                <div className="rounded-lg shadow p-6 mb-8" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">🎯 Strategic Recommendations</h3>
                  <div className="bg-indigo-50 p-4 rounded-lg whitespace-pre-wrap font-mono text-sm text-gray-800">
                    {generateDetailedReport().recommendations}
                  </div>
                </div>

                {/* Print & Download Buttons */}
                <div className="flex gap-3 mt-8">
                  <button
                    onClick={handlePrintIncome}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
                  >
                    <Printer className="w-5 h-5" />
                    Print Full Report
                  </button>
                  <button
                    onClick={handleDownloadExcel}
                    className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700"
                  >
                    <Download className="w-5 h-5" />
                    Download Excel
                  </button>
                </div>
              </div>
            )}

            {/* REVENUE BY SOURCE VIEW */}
            {incomeReportView === 'source' && (
              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-6">Revenue by Booking Source</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  {Object.entries(getRevenueByBookingType()).map(([key, data]) => (
                    <div key={key} className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                      <h4 className="text-lg font-bold text-gray-800 mb-4">{data.name}</h4>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm text-gray-600">Total Revenue</p>
                          <p className="text-3xl font-bold text-gray-800">${data.revenue.toFixed(2)}</p>
                        </div>
                        <div className="border-t pt-3">
                          <p className="text-sm text-gray-600">Bookings</p>
                          <p className="text-2xl font-bold text-gray-800">{data.bookings}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Total Nights</p>
                          <p className="text-2xl font-bold text-gray-800">{data.nights}</p>
                        </div>
                        <div className="bg-blue-50 p-3 rounded">
                          <p className="text-xs text-gray-600">% of Total Revenue</p>
                          <p className="text-xl font-bold text-blue-600">
                            {reports.totalIncome > 0 ? ((data.revenue / reports.totalIncome) * 100).toFixed(1) : 0}%
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Detailed Breakdown</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead style={{ background: '#f3f4f6' }}>
                        <tr>
                          <th className="px-4 py-3 text-left font-semibold text-gray-700">Booking Type</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700">Revenue</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700">Bookings</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700">Nights</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700">% of Total</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700">Avg per Booking</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {Object.entries(getRevenueByBookingType()).map(([key, data]) => (
                          <tr key={key} className="hover:bg-gray-50">
                            <td className="px-4 py-3 font-semibold text-gray-800">{data.name}</td>
                            <td className="px-4 py-3 text-right font-semibold text-gray-800">${data.revenue.toFixed(2)}</td>
                            <td className="px-4 py-3 text-right text-gray-800">{data.bookings}</td>
                            <td className="px-4 py-3 text-right text-gray-800">{data.nights}</td>
                            <td className="px-4 py-3 text-right font-semibold text-gray-800">
                              {reports.totalIncome > 0 ? ((data.revenue / reports.totalIncome) * 100).toFixed(1) : 0}%
                            </td>
                            <td className="px-4 py-3 text-right text-gray-800">
                              ${data.bookings > 0 ? (data.revenue / data.bookings).toFixed(2) : '0.00'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-amber-50 rounded-lg border-l-4 border-amber-500">
                  <p className="font-semibold text-gray-800 mb-2">💡 Business Insight:</p>
                  <p className="text-sm text-gray-700">
                    Track which booking sources generate the most revenue. Focus your marketing efforts on the highest-performing channel. Remember: ROAR events fill summer, oil company stays fill winter.
                  </p>
                </div>
              </div>
            )}

            {/* ROOM TYPE PERFORMANCE VIEW */}
            {incomeReportView === 'rooms' && (
              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-6">Room Type Performance Analysis</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  {Object.entries(getRoomTypePerformance()).map(([key, data]) => (
                    <div key={key} className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                      <h4 className="text-lg font-bold text-gray-800 mb-4">{data.name}</h4>
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <p className="text-xs text-gray-600 font-semibold">Rooms Available</p>
                            <p className="text-2xl font-bold text-gray-800">{data.roomCount}</p>
                          </div>
                          <div className="bg-orange-50 p-3 rounded">
                            <p className="text-xs text-gray-600 font-semibold">Occupancy Rate</p>
                            <p className="text-2xl font-bold text-orange-600">{data.occupancy}%</p>
                          </div>
                        </div>
                        <div className="border-t pt-3">
                          <p className="text-sm text-gray-600">Total Revenue</p>
                          <p className="text-3xl font-bold text-gray-800">${data.revenue.toFixed(2)}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <p className="text-gray-600">Bookings</p>
                            <p className="font-bold text-gray-800">{data.bookings}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">ADR</p>
                            <p className="font-bold text-gray-800">${data.adr}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Performance Comparison Table</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead style={{ background: '#f3f4f6' }}>
                        <tr>
                          <th className="px-4 py-3 text-left font-semibold text-gray-700">Room Type</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700">Count</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700">Occupancy %</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700">Revenue</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700">Bookings</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700">ADR</th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700">Rev per Room</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {Object.entries(getRoomTypePerformance()).map(([key, data]) => (
                          <tr key={key} className="hover:bg-gray-50">
                            <td className="px-4 py-3 font-semibold text-gray-800">{data.name}</td>
                            <td className="px-4 py-3 text-right text-gray-800">{data.roomCount}</td>
                            <td className="px-4 py-3 text-right font-semibold text-gray-800">{data.occupancy}%</td>
                            <td className="px-4 py-3 text-right font-semibold text-gray-800">${data.revenue.toFixed(2)}</td>
                            <td className="px-4 py-3 text-right text-gray-800">{data.bookings}</td>
                            <td className="px-4 py-3 text-right text-gray-800">${data.adr}</td>
                            <td className="px-4 py-3 text-right font-bold text-gray-800">${(data.revenue / data.roomCount).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
                  <p className="font-semibold text-gray-800 mb-2">💡 Pricing Insight:</p>
                  <p className="text-sm text-gray-700">
                    Compare ADR (Average Daily Rate) across room types. If remodeled rooms have higher ADR but lower occupancy, consider adjusting pricing strategy. Higher occupancy might be worth more than higher rates.
                  </p>
                </div>
              </div>
            )}

            {/* EXPENSES & NET PROFIT VIEW */}
            {incomeReportView === 'expenses' && (
              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-6">Expenses & Net Profit</h3>

                {/* Add Expense Form */}
                <div className="rounded-lg shadow p-6 mb-6" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Record Expense</h3>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4">
                    <input
                      type="date"
                      value={newExpense.date}
                      onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
                      className="px-3 py-2 border rounded text-sm"
                    />
                    <select
                      value={newExpense.category}
                      onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                      className="px-3 py-2 border rounded text-sm"
                    >
                      <option value="utilities">Utilities</option>
                      <option value="supplies">Supplies</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="payroll">Contractor Payroll</option>
                      <option value="marketing">Marketing</option>
                      <option value="other">Other</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Description"
                      value={newExpense.description}
                      onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                      className="px-3 py-2 border rounded text-sm"
                    />
                    <input
                      type="number"
                      placeholder="Amount"
                      step="0.01"
                      value={newExpense.amount}
                      onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                      className="px-3 py-2 border rounded text-sm"
                    />
                    <button
                      onClick={() => {
                        if (newExpense.amount && newExpense.date) {
                          setExpenseData([...expenseData, { id: Date.now().toString(), ...newExpense }]);
                          setNewExpense({
                            date: new Date().toISOString().split('T')[0],
                            category: 'utilities',
                            description: '',
                            amount: '',
                            notes: '',
                          });
                        }
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded text-sm font-semibold hover:bg-blue-700"
                    >
                      Add Expense
                    </button>
                  </div>
                </div>

                {/* Current Month Summary */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                  <div className="rounded-lg shadow p-6" style={{ background: 'white', borderTop: '4px solid #10b981' }}>
                    <p className="text-gray-600 text-sm font-semibold">Monthly Revenue</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">${getExpensesSummary().monthlyRevenue.toFixed(2)}</p>
                  </div>

                  <div className="rounded-lg shadow p-6" style={{ background: 'white', borderTop: '4px solid #ef4444' }}>
                    <p className="text-gray-600 text-sm font-semibold">Total Expenses</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">${getExpensesSummary().totalExpenses.toFixed(2)}</p>
                  </div>

                  <div className="rounded-lg shadow p-6" style={{ background: 'white', borderTop: '4px solid #3b82f6' }}>
                    <p className="text-gray-600 text-sm font-semibold">Net Profit</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">${getExpensesSummary().netProfit.toFixed(2)}</p>
                  </div>

                  <div className="rounded-lg shadow p-6" style={{ background: 'white', borderTop: '4px solid #8b5cf6' }}>
                    <p className="text-gray-600 text-sm font-semibold">Profit Margin</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">{getExpensesSummary().profitMargin}%</p>
                  </div>
                </div>

                {/* Expense Breakdown */}
                <div className="rounded-lg shadow p-6 mb-6" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Expense Breakdown by Category</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {Object.entries(getExpensesSummary().categories).map(([key, category]) => (
                      <div key={key} className="p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm font-semibold text-gray-700">{category.name}</p>
                        <p className="text-2xl font-bold text-gray-800 mt-2">${category.amount.toFixed(2)}</p>
                        <p className="text-xs text-gray-600 mt-1">
                          {getExpensesSummary().totalExpenses > 0 ? ((category.amount / getExpensesSummary().totalExpenses) * 100).toFixed(1) : 0}% of expenses
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Expense History */}
                <div className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Expenses</h3>
                  {expenseData.length === 0 ? (
                    <p className="text-gray-500 italic">No expenses recorded yet</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead style={{ background: '#f3f4f6' }}>
                          <tr>
                            <th className="px-4 py-3 text-left font-semibold text-gray-700">Date</th>
                            <th className="px-4 py-3 text-left font-semibold text-gray-700">Category</th>
                            <th className="px-4 py-3 text-left font-semibold text-gray-700">Description</th>
                            <th className="px-4 py-3 text-right font-semibold text-gray-700">Amount</th>
                            <th className="px-4 py-3 text-center font-semibold text-gray-700">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {[...expenseData].reverse().map((expense) => (
                            <tr key={expense.id} className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-gray-800">{new Date(expense.date).toLocaleDateString()}</td>
                              <td className="px-4 py-3 text-gray-800">{expense.category.charAt(0).toUpperCase() + expense.category.slice(1)}</td>
                              <td className="px-4 py-3 text-gray-800">{expense.description}</td>
                              <td className="px-4 py-3 text-right font-semibold text-gray-800">${parseFloat(expense.amount).toFixed(2)}</td>
                              <td className="px-4 py-3 text-center">
                                <button
                                  onClick={() => setExpenseData(expenseData.filter(e => e.id !== expense.id))}
                                  className="text-red-600 hover:text-red-800 text-xs font-semibold"
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="mt-6 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                  <p className="font-semibold text-gray-800 mb-2">💡 Profitability Insight:</p>
                  <p className="text-sm text-gray-700">
                    Net Profit = Revenue - Expenses. Track all expenses to understand your true profitability. A high profit margin (20%+) means the business is healthy. Focus on reducing expenses without sacrificing quality.
                  </p>
                </div>
              </div>
            )}

            {incomeReportView === 'charts' && (
              <div>
                {/* Year and Month Selection */}
                <div className="mb-6 rounded-lg shadow p-6" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Select Time Period</h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Select Year</label>
                      <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 text-sm"
                        style={{ borderColor: '#c9885c' }}
                      >
                        {[2023, 2024, 2025, 2026].map(year => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Select Month</label>
                      <select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 text-sm"
                        style={{ borderColor: '#c9885c' }}
                      >
                        <option value="">All Months</option>
                        {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, idx) => (
                          <option key={idx} value={idx}>{month}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col justify-end">
                      <button
                        onClick={() => {
                          setSelectedYear(currentDate.getFullYear());
                          setSelectedMonth('');
                        }}
                        className="px-4 py-2 bg-gray-500 text-white rounded-lg text-sm font-semibold hover:bg-gray-600"
                      >
                        Reset to Today
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* YEARLY COMPARISON CHART - 2024 vs 2025 */}
                  <div className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                    <h3 className="text-xl font-bold text-gray-800 mb-4">Yearly Comparison: 2024 vs 2025</h3>
                    
                    {/* Metric Selection */}
                    <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm font-semibold text-gray-700 mb-3">Select Metrics to Display:</p>
                      <div className="grid grid-cols-2 gap-3">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={chartMetrics2024?.revenue ?? true}
                            onChange={(e) => setChartMetrics2024({ ...chartMetrics2024, revenue: e.target.checked })}
                            className="w-4 h-4"
                          />
                          <span className="text-sm text-gray-700">Revenue ($)</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={chartMetrics2024?.occupancy ?? true}
                            onChange={(e) => setChartMetrics2024({ ...chartMetrics2024, occupancy: e.target.checked })}
                            className="w-4 h-4"
                          />
                          <span className="text-sm text-gray-700">Occupancy (%)</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={chartMetrics2024?.adr ?? false}
                            onChange={(e) => setChartMetrics2024({ ...chartMetrics2024, adr: e.target.checked })}
                            className="w-4 h-4"
                          />
                          <span className="text-sm text-gray-700">ADR ($)</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={chartMetrics2024?.bookings ?? false}
                            onChange={(e) => setChartMetrics2024({ ...chartMetrics2024, bookings: e.target.checked })}
                            className="w-4 h-4"
                          />
                          <span className="text-sm text-gray-700">Bookings (#)</span>
                        </label>
                      </div>
                    </div>

                    {/* Yearly Comparison Chart */}
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={reports.monthlyReports}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip contentStyle={{ background: '#fff', border: '1px solid #ccc', borderRadius: '8px' }} formatter={(value) => value.toFixed(2)} />
                        <Legend />
                        {chartMetrics2024?.revenue && <Line type="monotone" dataKey="revenue" stroke="#10b981" name="Revenue ($)" dot={{ fill: '#10b981', r: 5 }} activeDot={{ r: 7 }} />}
                        {chartMetrics2024?.occupancy && <Line type="monotone" dataKey="occupancy" stroke="#f59e0b" name="Occupancy (%)" dot={{ fill: '#f59e0b', r: 5 }} activeDot={{ r: 7 }} />}
                        {chartMetrics2024?.adr && <Line type="monotone" dataKey="adr" stroke="#3b82f6" name="ADR ($)" dot={{ fill: '#3b82f6', r: 5 }} activeDot={{ r: 7 }} />}
                        {chartMetrics2024?.bookings && <Line type="monotone" dataKey="bookings" stroke="#8b5cf6" name="Bookings (#)" dot={{ fill: '#8b5cf6', r: 5 }} activeDot={{ r: 7 }} />}
                      </LineChart>
                    </ResponsiveContainer>

                    <div className="mt-4 p-3 bg-blue-50 rounded text-sm text-blue-900 border-l-4 border-blue-500">
                      <p className="font-semibold">💡 Tip:</p> Hover over the chart to see exact values.
                    </div>
                  </div>

                  {/* MONTHLY DETAIL CHART - Selected Year */}
                  <div className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                    <h3 className="text-xl font-bold text-gray-800 mb-4">{selectedYear} Monthly Details</h3>
                    
                    {/* Metric Selection */}
                    <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm font-semibold text-gray-700 mb-3">Select Metrics to Display:</p>
                      <div className="grid grid-cols-2 gap-3">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={chartMetrics2025?.revenue ?? true}
                            onChange={(e) => setChartMetrics2025({ ...chartMetrics2025, revenue: e.target.checked })}
                            className="w-4 h-4"
                          />
                          <span className="text-sm text-gray-700">Revenue ($)</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={chartMetrics2025?.occupancy ?? true}
                            onChange={(e) => setChartMetrics2025({ ...chartMetrics2025, occupancy: e.target.checked })}
                            className="w-4 h-4"
                          />
                          <span className="text-sm text-gray-700">Occupancy (%)</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={chartMetrics2025?.adr ?? false}
                            onChange={(e) => setChartMetrics2025({ ...chartMetrics2025, adr: e.target.checked })}
                            className="w-4 h-4"
                          />
                          <span className="text-sm text-gray-700">ADR ($)</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={chartMetrics2025?.bookings ?? false}
                            onChange={(e) => setChartMetrics2025({ ...chartMetrics2025, bookings: e.target.checked })}
                            className="w-4 h-4"
                          />
                          <span className="text-sm text-gray-700">Bookings (#)</span>
                        </label>
                      </div>
                    </div>

                    {/* Monthly Detail Chart */}
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={reports.monthlyReports.filter(r => r.year === selectedYear)}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip contentStyle={{ background: '#fff', border: '1px solid #ccc', borderRadius: '8px' }} formatter={(value) => value.toFixed(2)} />
                        <Legend />
                        {chartMetrics2025?.revenue && <Line type="monotone" dataKey="revenue" stroke="#10b981" name="Revenue ($)" dot={{ fill: '#10b981', r: 5 }} activeDot={{ r: 7 }} />}
                        {chartMetrics2025?.occupancy && <Line type="monotone" dataKey="occupancy" stroke="#f59e0b" name="Occupancy (%)" dot={{ fill: '#f59e0b', r: 5 }} activeDot={{ r: 7 }} />}
                        {chartMetrics2025?.adr && <Line type="monotone" dataKey="adr" stroke="#3b82f6" name="ADR ($)" dot={{ fill: '#3b82f6', r: 5 }} activeDot={{ r: 7 }} />}
                        {chartMetrics2025?.bookings && <Line type="monotone" dataKey="bookings" stroke="#8b5cf6" name="Bookings (#)" dot={{ fill: '#8b5cf6', r: 5 }} activeDot={{ r: 7 }} />}
                      </LineChart>
                    </ResponsiveContainer>

                    <div className="mt-4 p-3 bg-blue-50 rounded text-sm text-blue-900 border-l-4 border-blue-500">
                      <p className="font-semibold">💡 Tip:</p> Select a different year to view historical data.
                    </div>
                  </div>
                </div>

                {/* INSIGHTS */}
                <div className="mt-8 rounded-lg shadow p-6" style={{ background: 'white' }}>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Visual Insights 📊</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
                      <p className="text-sm font-semibold text-gray-700">Revenue Trend</p>
                      <p className="text-sm text-gray-600 mt-2">
                        {selectedYear} Average: ${(reports.monthlyReports.filter(r => r.year === selectedYear).reduce((sum, r) => sum + r.revenue, 0) / 12).toFixed(2)}/month
                      </p>
                    </div>

                    <div className="p-4 bg-amber-50 rounded-lg border-l-4 border-amber-500">
                      <p className="text-sm font-semibold text-gray-700">Occupancy Trend</p>
                      <p className="text-sm text-gray-600 mt-2">
                        {selectedYear} Average: {(reports.monthlyReports.filter(r => r.year === selectedYear).reduce((sum, r) => sum + r.occupancy, 0) / 12).toFixed(1)}%
                      </p>
                    </div>

                    <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                      <p className="text-sm font-semibold text-gray-700">Growth Analysis</p>
                      <p className="text-sm text-gray-600 mt-2">
                        {selectedYear === 2025 ? `${((reports.monthlyReports.filter(r => r.year === 2025).reduce((sum, r) => sum + r.revenue, 0) - reports.monthlyReports.filter(r => r.year === 2024).reduce((sum, r) => sum + r.revenue, 0)) / reports.monthlyReports.filter(r => r.year === 2024).reduce((sum, r) => sum + r.revenue, 0) * 100).toFixed(1)}% YoY growth` : 'Select 2025 for YoY'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUMMARY VIEW */}
            {incomeReportView === 'summary' && (
              <div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                  <div className="rounded-lg shadow p-6" style={{ background: 'white', borderTop: '4px solid #10b981' }}>
                    <p className="text-gray-600 text-sm font-semibold">Weekly Revenue</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">${reports.weekly.toFixed(2)}</p>
                    <p className="text-xs text-gray-500 mt-1">This week</p>
                  </div>

                  <div className="rounded-lg shadow p-6" style={{ background: 'white', borderTop: '4px solid #f59e0b' }}>
                    <p className="text-gray-600 text-sm font-semibold">Monthly Revenue</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">${reports.monthly.toFixed(2)}</p>
                    <p className="text-xs text-gray-500 mt-1">This month</p>
                  </div>

                  <div className="rounded-lg shadow p-6" style={{ background: 'white', borderTop: '4px solid #8b5cf6' }}>
                    <p className="text-gray-600 text-sm font-semibold">Yearly Revenue</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">${reports.yearly.toFixed(2)}</p>
                    <p className="text-xs text-gray-500 mt-1">Year to date</p>
                  </div>

                  <div className="rounded-lg shadow p-6" style={{ background: 'white', borderTop: '4px solid #3b82f6' }}>
                    <p className="text-gray-600 text-sm font-semibold">Monthly Occupancy</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">{reports.monthlyOccupancy}%</p>
                    <p className="text-xs text-gray-500 mt-1">This month</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Best Performing Month</h3>
                    <div className="space-y-2">
                      <p className="text-2xl font-bold text-gray-800">{reports.bestMonth.fullMonth}</p>
                      <p className="text-gray-600">Revenue: <span className="font-bold text-gray-800">${reports.bestMonth.revenue.toFixed(2)}</span></p>
                      <p className="text-gray-600">Occupancy: <span className="font-bold text-gray-800">{reports.bestMonth.occupancy}%</span></p>
                      <p className="text-gray-600">Bookings: <span className="font-bold text-gray-800">{reports.bestMonth.bookings}</span></p>
                    </div>
                  </div>

                  <div className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Lowest Performing Month</h3>
                    <div className="space-y-2">
                      <p className="text-2xl font-bold text-gray-800">{reports.worstMonth.fullMonth}</p>
                      <p className="text-gray-600">Revenue: <span className="font-bold text-gray-800">${reports.worstMonth.revenue.toFixed(2)}</span></p>
                      <p className="text-gray-600">Occupancy: <span className="font-bold text-gray-800">{reports.worstMonth.occupancy}%</span></p>
                      <p className="text-gray-600">Bookings: <span className="font-bold text-gray-800">{reports.worstMonth.bookings}</span></p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* MONTHLY BREAKDOWN VIEW */}
            {incomeReportView === 'monthly' && (
              <div className="rounded-lg shadow overflow-hidden" style={{ background: 'white' }}>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead style={{ background: '#f3f4f6' }}>
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Month</th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-700">Bookings</th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-700">Room Nights</th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-700">Occupancy %</th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-700">Revenue</th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-700">Avg Daily Rate</th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-700">Avg Stay</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {reports.monthlyReports.map((report, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-semibold text-gray-800">{report.fullMonth}</td>
                          <td className="px-4 py-3 text-right text-gray-800">{report.bookings}</td>
                          <td className="px-4 py-3 text-right text-gray-800">{report.occupiedNights} / {report.totalNights}</td>
                          <td className="px-4 py-3 text-right font-semibold text-gray-800">{report.occupancy}%</td>
                          <td className="px-4 py-3 text-right font-semibold text-gray-800">${report.revenue.toFixed(2)}</td>
                          <td className="px-4 py-3 text-right text-gray-800">${report.adr.toFixed(2)}</td>
                          <td className="px-4 py-3 text-right text-gray-800">{report.avgStay} nights</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* YEAR-OVER-YEAR VIEW */}
            {incomeReportView === 'yoy' && (
              <div className="rounded-lg shadow overflow-hidden" style={{ background: 'white' }}>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead style={{ background: '#f3f4f6' }}>
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Month</th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-700">Prior Year Occ.</th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-700">Prior Year Rev.</th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-700">This Year Occ.</th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-700">This Year Rev.</th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-700">Occ. Change</th>
                        <th className="px-4 py-3 text-right font-semibold text-gray-700">Rev. Change</th>
                        <th className="px-4 py-3 text-center font-semibold text-gray-700">Trend</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {reports.yoyComparison.map((comp, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-semibold text-gray-800">{comp.month}</td>
                          <td className="px-4 py-3 text-right text-gray-800">{comp.prevYear.occupancy}%</td>
                          <td className="px-4 py-3 text-right text-gray-800">${comp.prevYear.revenue.toFixed(2)}</td>
                          <td className="px-4 py-3 text-right text-gray-800">{comp.currYear.occupancy}%</td>
                          <td className="px-4 py-3 text-right text-gray-800">${comp.currYear.revenue.toFixed(2)}</td>
                          <td className={`px-4 py-3 text-right font-semibold ${
                            comp.change.occupancy > 0 ? 'text-green-600' : 
                            comp.change.occupancy < 0 ? 'text-red-600' : 'text-gray-600'
                          }`}>
                            {comp.change.occupancy > 0 ? '+' : ''}{comp.change.occupancy}%
                          </td>
                          <td className={`px-4 py-3 text-right font-semibold ${
                            comp.change.revenue > 0 ? 'text-green-600' : 
                            comp.change.revenue < 0 ? 'text-red-600' : 'text-gray-600'
                          }`}>
                            {comp.change.revenue > 0 ? '+' : ''}${comp.change.revenue.toFixed(2)}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`px-3 py-1 rounded text-xs font-bold text-white ${
                              comp.trend === 'up' ? 'bg-green-500' : 
                              comp.trend === 'down' ? 'bg-red-500' : 'bg-gray-500'
                            }`}>
                              {comp.trend === 'up' ? '↑ UP' : comp.trend === 'down' ? '↓ DOWN' : '→ SAME'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* KEY METRICS VIEW */}
            {incomeReportView === 'metrics' && (
              <div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  <div className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                    <p className="text-gray-600 text-xs font-semibold uppercase">Average Daily Rate</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">${reports.adr}</p>
                    <p className="text-xs text-gray-500 mt-1">Per booking</p>
                  </div>

                  <div className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                    <p className="text-gray-600 text-xs font-semibold uppercase">Revenue Per Room</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">${reports.revpar}</p>
                    <p className="text-xs text-gray-500 mt-1">Per available room per day</p>
                  </div>

                  <div className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                    <p className="text-gray-600 text-xs font-semibold uppercase">Average Stay</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">{reports.avgNights} nights</p>
                    <p className="text-xs text-gray-500 mt-1">Average length of stay</p>
                  </div>

                  <div className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                    <p className="text-gray-600 text-xs font-semibold uppercase">Occupancy Today</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">{reports.occupancyRateToday}%</p>
                    <p className="text-xs text-gray-500 mt-1">{reports.occupiedToday} of {TOTAL_ROOMS} rooms</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Summary Statistics</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-gray-600">Total Bookings</span>
                        <span className="font-bold text-gray-800">{reports.totalBookings}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-gray-600">Total Guests</span>
                        <span className="font-bold text-gray-800">{reports.totalGuests}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-gray-600">Total Nights Booked</span>
                        <span className="font-bold text-gray-800">{bookings.reduce((sum, b) => sum + (b.nights || 0), 0)}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-gray-600">Total Revenue (All Time)</span>
                        <span className="font-bold text-gray-800">${reports.totalIncome.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Insights</h3>
                    <div className="space-y-3 text-sm">
                      <div className="p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                        <p className="font-semibold text-gray-800">Monthly Occupancy: {reports.monthlyOccupancy}%</p>
                        <p className="text-gray-600 text-xs mt-1">
                          {reports.monthlyOccupancy >= 80 ? '✓ Strong occupancy this month' : 
                           reports.monthlyOccupancy >= 60 ? '→ Moderate occupancy' : 
                           '⚠ Low occupancy - consider marketing'}
                        </p>
                      </div>
                      <div className="p-3 bg-green-50 rounded border-l-4 border-green-500">
                        <p className="font-semibold text-gray-800">Best Month: {reports.bestMonth.fullMonth}</p>
                        <p className="text-gray-600 text-xs mt-1">
                          {reports.bestMonth.occupancy}% occupancy with ${reports.bestMonth.revenue.toFixed(2)} revenue
                        </p>
                      </div>
                      <div className="p-3 bg-orange-50 rounded border-l-4 border-orange-500">
                        <p className="font-semibold text-gray-800">Lowest Month: {reports.worstMonth.fullMonth}</p>
                        <p className="text-gray-600 text-xs mt-1">
                          {reports.worstMonth.occupancy}% occupancy with ${reports.worstMonth.revenue.toFixed(2)} revenue
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* CONTRACTOR MANAGEMENT VIEW */}
        {adminView === 'contractors' && (
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Contractor Management & Scheduling</h2>

            <div className="rounded-lg shadow p-6 mb-6" style={{ background: 'white' }}>
              <h3 className="text-lg font-bold text-gray-800 mb-4">Add Contractor</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={newContractor.name}
                  onChange={(e) => setNewContractor({ ...newContractor, name: e.target.value })}
                  className="px-3 py-2 border rounded text-sm"
                />
                <input
                  type="text"
                  placeholder="Role/Position"
                  value={newContractor.role}
                  onChange={(e) => setNewContractor({ ...newContractor, role: e.target.value })}
                  className="px-3 py-2 border rounded text-sm"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={newContractor.email}
                  onChange={(e) => setNewContractor({ ...newContractor, email: e.target.value })}
                  className="px-3 py-2 border rounded text-sm"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                <input
                  type="tel"
                  placeholder="Phone"
                  value={newContractor.phone}
                  onChange={(e) => setNewContractor({ ...newContractor, phone: e.target.value })}
                  className="px-3 py-2 border rounded text-sm"
                />
                <input
                  type="number"
                  placeholder="Hourly Rate ($)"
                  value={newContractor.hourlyRate}
                  onChange={(e) => setNewContractor({ ...newContractor, hourlyRate: e.target.value })}
                  className="px-3 py-2 border rounded text-sm"
                />
              </div>
              <button
                onClick={handleAddContractor}
                className="px-4 py-2 bg-blue-600 text-white rounded text-sm font-semibold hover:bg-blue-700 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Contractor
              </button>
            </div>

            <div className="space-y-6">
              {contractors.length === 0 ? (
                <p className="text-gray-500">No contractors added yet</p>
              ) : (
                contractors.map(contractor => (
                  <div key={contractor.id} className="rounded-lg shadow p-6" style={{ background: 'white' }}>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-800">{contractor.name}</h3>
                        <p className="text-sm text-gray-600">{contractor.role}</p>
                        <p className="text-sm text-gray-600">📧 {contractor.email} | 📞 {contractor.phone}</p>
                        <p className="text-sm font-semibold text-gray-800 mt-1">Hourly Rate: ${contractor.hourlyRate}/hr</p>
                      </div>
                      <button
                        onClick={() => handleDeleteContractor(contractor.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Schedule Section */}
                    <div className="border-t pt-4 mt-4">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-bold text-gray-800">Work Schedule</h4>
                        <button
                          onClick={() => setSelectedContractorSchedule(selectedContractorSchedule === contractor.id ? null : contractor.id)}
                          className="text-blue-600 hover:text-blue-800 text-sm font-semibold flex items-center gap-1"
                        >
                          <Edit2 className="w-3 h-3" />
                          {selectedContractorSchedule === contractor.id ? 'Hide' : 'Edit'}
                        </button>
                      </div>

                      {selectedContractorSchedule === contractor.id && (
                        <div className="bg-gray-50 p-4 rounded-lg mb-4">
                          <h5 className="font-semibold text-gray-800 mb-3">Add Work Entry</h5>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                            <input
                              type="date"
                              value={newScheduleEntry.date}
                              onChange={(e) => setNewScheduleEntry({ ...newScheduleEntry, date: e.target.value })}
                              className="px-3 py-2 border rounded text-sm"
                            />
                            <input
                              type="number"
                              placeholder="Hours Worked"
                              step="0.5"
                              value={newScheduleEntry.hoursWorked}
                              onChange={(e) => setNewScheduleEntry({ ...newScheduleEntry, hoursWorked: e.target.value })}
                              className="px-3 py-2 border rounded text-sm"
                            />
                            <input
                              type="text"
                              placeholder="Description (optional)"
                              value={newScheduleEntry.description}
                              onChange={(e) => setNewScheduleEntry({ ...newScheduleEntry, description: e.target.value })}
                              className="px-3 py-2 border rounded text-sm"
                            />
                          </div>
                          <button
                            onClick={() => handleAddScheduleEntry(contractor.id)}
                            className="px-3 py-1 bg-green-600 text-white rounded text-xs font-semibold hover:bg-green-700"
                          >
                            Add Entry
                          </button>
                        </div>
                      )}

                      {/* Schedule Table */}
                      {contractor.schedule && contractor.schedule.length > 0 ? (
                        <div className="overflow-x-auto mb-4">
                          <table className="w-full text-xs">
                            <thead>
                              <tr style={{ background: '#f3f4f6' }}>
                                <th className="px-2 py-2 text-left font-semibold">Date</th>
                                <th className="px-2 py-2 text-left font-semibold">Hours</th>
                                <th className="px-2 py-2 text-left font-semibold">Pay</th>
                                <th className="px-2 py-2 text-left font-semibold">Description</th>
                                <th className="px-2 py-2 text-left font-semibold">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y">
                              {contractor.schedule.map(entry => (
                                <tr key={entry.id} className="hover:bg-gray-50">
                                  <td className="px-2 py-2">{new Date(entry.date).toLocaleDateString()}</td>
                                  <td className="px-2 py-2 font-semibold">{entry.hoursWorked}h</td>
                                  <td className="px-2 py-2 font-semibold">${(entry.hoursWorked * contractor.hourlyRate).toFixed(2)}</td>
                                  <td className="px-2 py-2">{entry.description || '—'}</td>
                                  <td className="px-2 py-2">
                                    <button
                                      onClick={() => handleDeleteScheduleEntry(contractor.id, entry.id)}
                                      className="text-red-600 hover:text-red-800 text-xs"
                                    >
                                      Delete
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <p className="text-gray-500 text-sm italic mb-4">No work entries yet</p>
                      )}

                      {/* Summary */}
                      <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                        <div className="bg-blue-50 p-3 rounded">
                          <p className="text-gray-600 font-semibold">Total Hours</p>
                          <p className="text-2xl font-bold text-gray-800">{getTotalHoursForContractor(contractor)}</p>
                        </div>
                        <div className="bg-green-50 p-3 rounded">
                          <p className="text-gray-600 font-semibold">Total Payment Due</p>
                          <p className="text-2xl font-bold text-gray-800">${getTotalPayForContractor(contractor)}</p>
                        </div>
                      </div>

                      {/* Mark as Paid Button */}
                      {contractor.schedule && contractor.schedule.length > 0 && (
                        <button
                          onClick={() => handleMarkContractorAsPaid(contractor.id)}
                          className="w-full mb-4 px-4 py-2 bg-green-600 text-white rounded text-sm font-semibold hover:bg-green-700"
                        >
                          ✓ Mark as Paid (${getTotalPayForContractor(contractor)})
                        </button>
                      )}

                      {/* Payment History */}
                      {contractor.paymentHistory && contractor.paymentHistory.length > 0 && (
                        <div className="mt-4 pt-4 border-t">
                          <h5 className="font-bold text-gray-800 mb-3">Payment History</h5>
                          <div className="space-y-2">
                            {contractor.paymentHistory.map((payment, idx) => (
                              <div key={payment.id} className="bg-gray-50 p-3 rounded border-l-4 border-green-500">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <p className="text-xs text-gray-500">Paid on {new Date(payment.date).toLocaleDateString()}</p>
                                    <p className="text-sm font-semibold text-gray-800">${payment.amount.toFixed(2)}</p>
                                    <p className="text-xs text-gray-600">{payment.hours} hours</p>
                                  </div>
                                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded">PAID</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* PAYMENT DIALOG */}
      {paymentDialog.open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="rounded-lg p-8 w-full max-w-md" style={{ background: '#f5ede4' }}>
            <h2 className="text-2xl font-bold mb-6" style={{ color: '#4a3728' }}>Record Payment</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#4a3728' }}>Amount</label>
                <input
                  type="number"
                  value={paymentDialog.amount}
                  onChange={(e) => setPaymentDialog({ ...paymentDialog, amount: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  step="0.01"
                  style={{ borderColor: '#c9885c' }}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" style={{ color: '#4a3728' }}>Payment Method</label>
                <select
                  value={paymentDialog.method}
                  onChange={(e) => setPaymentDialog({ ...paymentDialog, method: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  style={{ borderColor: '#c9885c' }}
                >
                  {PAYMENT_METHODS.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleSubmitPayment}
                className="flex-1 px-4 py-2 text-white font-semibold rounded-lg"
                style={{ background: 'linear-gradient(135deg, #c9885c 0%, #a0653d 100%)' }}
              >
                Submit Payment
              </button>
              <button
                onClick={() => setPaymentDialog({ open: false, bookingId: null, amount: 0, method: 'credit-card' })}
                className="flex-1 px-4 py-2 font-semibold rounded-lg"
                style={{ background: '#d4a574', color: '#4a3728' }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OutsideInnApp;
