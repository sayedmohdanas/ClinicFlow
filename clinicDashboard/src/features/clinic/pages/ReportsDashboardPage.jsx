import { useGetReportsDashboardQuery } from '../../../services/reportsApi';
import { useSearchParams } from 'react-router-dom';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  Users, Calendar, TrendingUp, AlertCircle, DollarSign, 
  CreditCard, Smartphone, Banknote, FileText, Pill, 
  Heart, Filter, RefreshCw, Printer, Download
} from 'lucide-react';

const StatCard = ({ icon: Icon, label, value, color, bg }) => (
  <div className="glass-card" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
    <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Icon size={24} style={{ color }} />
    </div>
    <div>
      <p style={{ margin: '0 0 4px', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>{label}</p>
      <h3 style={{ margin: 0, fontSize: '24px', fontWeight: 800, color: 'var(--text)' }}>{value}</h3>
    </div>
  </div>
);

const DetailRow = ({ label, value, isCurrency = false, color = 'var(--text)' }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
    <span style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</span>
    <span style={{ fontSize: '14px', fontWeight: 700, color }}>
      {isCurrency ? `₹${parseFloat(value || 0).toFixed(2)}` : value}
    </span>
  </div>
);

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#ef4444'];

export const ReportsDashboardPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const dateRange = searchParams.get('range') || 'this_month';

  const handleDateRangeChange = (e) => {
    setSearchParams({ range: e.target.value });
  };
  
  // Define date ranges based on selection
  const getDates = () => {
    const today = new Date();
    const start = new Date(today);
    const end = new Date(today);
    end.setHours(23, 59, 59, 999);

    if (dateRange === 'today') {
      start.setHours(0, 0, 0, 0);
    } else if (dateRange === 'yesterday') {
      start.setDate(start.getDate() - 1);
      start.setHours(0, 0, 0, 0);
      end.setDate(end.getDate() - 1);
    } else if (dateRange === 'last_7_days') {
      start.setDate(start.getDate() - 6);
      start.setHours(0, 0, 0, 0);
    } else if (dateRange === 'this_month') {
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
    } else if (dateRange === 'last_month') {
      start.setMonth(start.getMonth() - 1);
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      end.setDate(0); // last day of previous month
    }
    
    return {
      startDate: start.toISOString(),
      endDate: end.toISOString()
    };
  };

  const { startDate, endDate } = getDates();
  
  const { data: response, isLoading, isFetching, refetch } = useGetReportsDashboardQuery({
    startDate,
    endDate
  });

  const data = response?.data;

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    if (!data) return;
    
    // Create a simple CSV representation of the top level metrics
    const rows = [
      ["ClinicFlow Reports Dashboard", `Date Range: ${dateRange}`],
      [],
      ["--- OVERVIEW ---"],
      ["Total Patients", data.overview.totalPatients],
      ["New Patients", data.overview.newPatients],
      ["Total Visits", data.overview.totalVisits],
      ["Total Appointments", data.overview.totalAppointments],
      [],
      ["--- REVENUE ---"],
      ["Net Revenue", data.revenue.netRevenue],
      ["Consultation", data.revenue.consultation],
      ["Medicines", data.revenue.medicines],
      ["Procedures", data.revenue.procedures],
      ["Lab Tests", data.revenue.labTests],
      [],
      ["--- PAYMENTS ---"],
      ["Cash", data.payments.cash],
      ["UPI", data.payments.upi],
      ["Card", data.payments.card],
      ["Pending", data.payments.pending]
    ];

    const csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `clinic_report_${dateRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Prepare data for pie/donut charts
  const paymentMethodData = data ? [
    { name: 'Cash', value: data.payments.cash },
    { name: 'UPI', value: data.payments.upi },
    { name: 'Card', value: data.payments.card },
    { name: 'Other', value: data.payments.other }
  ].filter(d => d.value > 0) : [];

  const appointmentStatusData = data ? [
    { name: 'Scheduled', value: data.appointments.scheduled },
    { name: 'Completed', value: data.appointments.completed },
    { name: 'Cancelled', value: data.appointments.cancelled },
    { name: 'No Show', value: data.appointments.noShow }
  ].filter(d => d.value > 0) : [];

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <style>{`
        @media print {
          body { background: white !important; color: black !important; }
          .no-print, .sidebar, .header-actions { display: none !important; }
          .glass-card { box-shadow: none !important; border: 1px solid #ccc !important; break-inside: avoid; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>
      {/* Header & Filters */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text)', margin: '0 0 4px' }}>Reports Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '14px' }}>Comprehensive overview of clinic performance.</p>
        </div>
        
        <div className="no-print" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button onClick={handlePrint} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--surface)', border: '1px solid var(--border)', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', color: 'var(--text)' }}>
            <Printer size={16} /> <span style={{ fontSize: '13px', fontWeight: 600 }}>Print</span>
          </button>
          <button onClick={handleExportCSV} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--surface)', border: '1px solid var(--border)', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', color: 'var(--text)' }}>
            <Download size={16} /> <span style={{ fontSize: '13px', fontWeight: 600 }}>CSV</span>
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--surface)', padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border)' }}>
            <Filter size={16} color="var(--text-secondary)" />
            <select 
              value={dateRange} 
              onChange={handleDateRangeChange}
              style={{ background: 'transparent', border: 'none', color: 'var(--text)', fontSize: '14px', outline: 'none', cursor: 'pointer' }}
            >
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="last_7_days">Last 7 Days</option>
              <option value="this_month">This Month</option>
              <option value="last_month">Last Month</option>
            </select>
          </div>
          <button 
            onClick={refetch}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', background: 'var(--primary-glow)', color: 'var(--primary)', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
          >
            <RefreshCw size={16} className={isFetching ? "spin" : ""} />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading dashboard data...</div>
      ) : !data ? (
        <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>Failed to load data.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Overview Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <StatCard 
              icon={Users} label="Total Patients" value={data.overview.totalPatients} 
              color="#3b82f6" bg="rgba(59,130,246,0.1)" 
            />
            <StatCard 
              icon={Calendar} label="Total Visits" value={data.overview.totalVisits} 
              color="#8b5cf6" bg="rgba(139,92,246,0.1)" 
            />
            <StatCard 
              icon={TrendingUp} label="Net Revenue" value={`₹${parseFloat(data.revenue.netRevenue).toFixed(0)}`} 
              color="#10b981" bg="rgba(16,185,129,0.1)" 
            />
            <StatCard 
              icon={AlertCircle} label="Pending Payments" value={`₹${parseFloat(data.payments.pending).toFixed(0)}`} 
              color="#f59e0b" bg="rgba(245,158,11,0.1)" 
            />
            <StatCard 
              icon={Calendar} label="Appointments" value={data.overview.totalAppointments} 
              color="#ec4899" bg="rgba(236,72,153,0.1)" 
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
            
            {/* Revenue Section */}
            <div className="glass-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                <DollarSign size={20} color="#10b981" />
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>Revenue Breakdown</h3>
              </div>
              <DetailRow label="Consultation" value={data.revenue.consultation} isCurrency />
              <DetailRow label="Medicine" value={data.revenue.medicines} isCurrency />
              <DetailRow label="Procedure" value={data.revenue.procedures} isCurrency />
              <DetailRow label="Lab Tests" value={data.revenue.labTests} isCurrency />
              <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '2px dashed var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '16px', fontWeight: 800 }}>Total Revenue</span>
                <span style={{ fontSize: '18px', fontWeight: 800, color: '#10b981' }}>₹{parseFloat(data.revenue.netRevenue).toFixed(2)}</span>
              </div>
            </div>

            {/* Payments Section */}
            <div className="glass-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                <CreditCard size={20} color="#3b82f6" />
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>Payments Summary</h3>
              </div>
              <DetailRow label="Cash Collection" value={data.payments.cash} isCurrency />
              <DetailRow label="UPI Collection" value={data.payments.upi} isCurrency />
              <DetailRow label="Card Collection" value={data.payments.card} isCurrency />
              <DetailRow label="Other Methods" value={data.payments.other} isCurrency />
              <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '2px dashed var(--border)' }}>
                <DetailRow label="Outstanding (Pending)" value={data.payments.pending} isCurrency color="#ef4444" />
                <DetailRow label="Partial Pending" value={data.payments.partial} isCurrency color="#f59e0b" />
              </div>
            </div>

            {/* Medical Section */}
            <div className="glass-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                <Heart size={20} color="#ec4899" />
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>Medical Activity</h3>
              </div>
              <DetailRow label="New Patients" value={data.overview.newPatients} />
              <DetailRow label="Follow-up Patients" value={data.overview.returningPatients} />
              <DetailRow label="Completed Visits" value={data.overview.completedVisits} />
              <DetailRow label="Medicines Dispensed" value={data.pharmacy.medicinesDispensed} />
              <DetailRow label="Pending Medicines" value={data.pharmacy.pendingMedicines} color="#f59e0b" />
            </div>

          </div>

          {/* Charts Section */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
            
            <div className="glass-card" style={{ padding: '24px' }}>
              <h3 style={{ margin: '0 0 20px', fontSize: '16px', fontWeight: 700 }}>Revenue Trend</h3>
              <div style={{ height: '300px', width: '100%' }}>
                {data.trends.revenue.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.trends.revenue}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                      <XAxis dataKey="date" tick={{fontSize: 12, fill: 'var(--text-secondary)'}} tickMargin={10} axisLine={false} tickLine={false} />
                      <YAxis tick={{fontSize: 12, fill: 'var(--text-secondary)'}} tickFormatter={(val) => `₹${val}`} axisLine={false} tickLine={false} />
                      <RechartsTooltip cursor={{fill: 'var(--surface)'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                      <Line type="monotone" dataKey="amount" name="Revenue" stroke="#10b981" strokeWidth={3} dot={{r: 4, fill: '#10b981', strokeWidth: 2}} activeDot={{r: 6}} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>No revenue data for this period</div>
                )}
              </div>
            </div>

            <div className="glass-card" style={{ padding: '24px' }}>
              <h3 style={{ margin: '0 0 20px', fontSize: '16px', fontWeight: 700 }}>Visits per Day</h3>
              <div style={{ height: '300px', width: '100%' }}>
                {data.trends.visits.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.trends.visits}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                      <XAxis dataKey="date" tick={{fontSize: 12, fill: 'var(--text-secondary)'}} tickMargin={10} axisLine={false} tickLine={false} />
                      <YAxis tick={{fontSize: 12, fill: 'var(--text-secondary)'}} allowDecimals={false} axisLine={false} tickLine={false} />
                      <RechartsTooltip cursor={{fill: 'var(--surface)'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                      <Bar dataKey="count" name="Visits" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>No visit data for this period</div>
                )}
              </div>
            </div>

            <div className="glass-card" style={{ padding: '24px' }}>
              <h3 style={{ margin: '0 0 20px', fontSize: '16px', fontWeight: 700 }}>Payment Methods</h3>
              <div style={{ height: '300px', width: '100%' }}>
                {paymentMethodData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={paymentMethodData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                        {paymentMethodData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                      </Pie>
                      <RechartsTooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} formatter={(val) => `₹${val}`} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>No payments recorded</div>
                )}
              </div>
            </div>

            <div className="glass-card" style={{ padding: '24px' }}>
              <h3 style={{ margin: '0 0 20px', fontSize: '16px', fontWeight: 700 }}>Appointment Status</h3>
              <div style={{ height: '300px', width: '100%' }}>
                {appointmentStatusData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={appointmentStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} label>
                        {appointmentStatusData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />)}
                      </Pie>
                      <RechartsTooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>No appointments recorded</div>
                )}
              </div>
            </div>

            <div className="glass-card" style={{ padding: '24px' }}>
              <h3 style={{ margin: '0 0 20px', fontSize: '16px', fontWeight: 700 }}>Top Diagnoses</h3>
              <div style={{ height: '300px', width: '100%' }}>
                {data.trends.topDiagnoses?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.trends.topDiagnoses} layout="vertical" margin={{ left: 40 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                      <XAxis type="number" tick={{fontSize: 12, fill: 'var(--text-secondary)'}} allowDecimals={false} axisLine={false} tickLine={false} />
                      <YAxis dataKey="name" type="category" tick={{fontSize: 12, fill: 'var(--text)'}} width={100} axisLine={false} tickLine={false} />
                      <RechartsTooltip cursor={{fill: 'var(--surface)'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                      <Bar dataKey="count" name="Cases" fill="#ec4899" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>No diagnosis data available</div>
                )}
              </div>
            </div>

            <div className="glass-card" style={{ padding: '24px' }}>
              <h3 style={{ margin: '0 0 20px', fontSize: '16px', fontWeight: 700 }}>Top Medicines</h3>
              <div style={{ height: '300px', width: '100%' }}>
                {data.trends.topMedicines?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.trends.topMedicines} layout="vertical" margin={{ left: 40 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                      <XAxis type="number" tick={{fontSize: 12, fill: 'var(--text-secondary)'}} allowDecimals={false} axisLine={false} tickLine={false} />
                      <YAxis dataKey="name" type="category" tick={{fontSize: 12, fill: 'var(--text)'}} width={100} axisLine={false} tickLine={false} />
                      <RechartsTooltip cursor={{fill: 'var(--surface)'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                      <Bar dataKey="count" name="Quantity Sold" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>No medicine data available</div>
                )}
              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
};

export default ReportsDashboardPage;
