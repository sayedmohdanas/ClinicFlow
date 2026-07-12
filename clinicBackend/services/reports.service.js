const { Op } = require("sequelize");
const sequelize = require("sequelize");

exports.getDashboardData = async (models, startDate, endDate) => {
  const { Patient, Appointment, Visit, Invoice, InvoiceItem, Payment, Prescription, Medicine } = models;

  // Set default dates if not provided
  const start = startDate ? new Date(startDate) : new Date(new Date().setHours(0, 0, 0, 0));
  const end = endDate ? new Date(endDate) : new Date(new Date().setHours(23, 59, 59, 999));

  // For models with dateonly fields (like appointment_date, visit_date), we format
  const startStr = start.toISOString().split("T")[0];
  const endStr = end.toISOString().split("T")[0];

  const dateFilter = { [Op.between]: [start, end] };
  const dateOnlyFilter = { [Op.between]: [startStr, endStr] };

  // --- OVERVIEW ---
  const totalPatients = await Patient.count();
  const newPatients = await Patient.count({ where: { created_at: dateFilter } });
  const returningPatients = totalPatients - newPatients;

  const totalVisits = await Visit.count({ where: { visit_date: dateOnlyFilter } });
  // Since we are filtering by start and end, today's visits within this range is just totalVisits for the range.
  // To strictly get "Today's Visits" based on the current real day regardless of filter:
  const todayStr = new Date().toISOString().split("T")[0];
  const todaysVisits = await Visit.count({ where: { visit_date: todayStr } });
  
  const completedVisits = await Visit.count({ where: { visit_date: dateOnlyFilter, status: "COMPLETED" } });
  
  const appointments = await Appointment.findAll({ 
    where: { appointment_date: dateOnlyFilter },
    attributes: ["status"]
  });
  let scheduledAppts = 0, completedAppts = 0, cancelledAppts = 0, noShowAppts = 0;
  appointments.forEach(a => {
    if (a.status === "SCHEDULED") scheduledAppts++;
    if (a.status === "CHECKED_IN" || a.status === "COMPLETED") completedAppts++;
    if (a.status === "CANCELLED") cancelledAppts++;
    if (a.status === "NO_SHOW") noShowAppts++;
  });
  const totalAppointments = appointments.length;

  // --- REVENUE ---
  const invoices = await Invoice.findAll({
    where: { created_at: dateFilter },
    include: [{ model: InvoiceItem, as: "items" }]
  });

  let consultation = 0, medicines = 0, procedures = 0, labTests = 0, others = 0;
  let totalDiscount = 0, totalTax = 0, netRevenue = 0;

  invoices.forEach(inv => {
    totalDiscount += parseFloat(inv.discount || 0);
    totalTax += parseFloat(inv.tax || 0);
    netRevenue += parseFloat(inv.total_amount || 0);

    if (inv.items && inv.items.length > 0) {
      inv.items.forEach(item => {
        const amount = parseFloat(item.amount || 0);
        switch(item.item_type) {
          case "CONSULTATION": consultation += amount; break;
          case "MEDICINE":
          case "PHARMACY": medicines += amount; break;
          case "PROCEDURE": procedures += amount; break;
          case "LAB_TEST":
          case "LAB": labTests += amount; break;
          default: others += amount; break;
        }
      });
    }
  });

  // --- PAYMENTS ---
  const payments = await Payment.findAll({
    where: { payment_date: dateFilter }
  });

  let cash = 0, upi = 0, card = 0, otherPayment = 0;
  payments.forEach(p => {
    const amount = parseFloat(p.amount || 0);
    switch(p.payment_method) {
      case "CASH": cash += amount; break;
      case "UPI": upi += amount; break;
      case "CARD": card += amount; break;
      default: otherPayment += amount; break;
    }
  });

  // For pending/partial we look at invoices in the period
  let pending = 0, partial = 0, paid = 0;
  invoices.forEach(inv => {
    const bal = parseFloat(inv.total_amount || 0) - parseFloat(inv.paid_amount || 0);
    if (inv.status === "PENDING") pending += bal;
    if (inv.status === "PARTIAL") partial += bal;
    if (inv.status === "PAID") paid += parseFloat(inv.total_amount || 0);
  });

  // --- PHARMACY ---
  let medicinesDispensed = 0;
  let pendingMedicines = 0;
  
  if (Prescription) {
    const prescriptions = await Prescription.findAll({
      where: { created_at: dateFilter }
    });
    
    prescriptions.forEach(p => {
      if (p.status === "DISPENSED") medicinesDispensed++;
      if (p.status === "PENDING") pendingMedicines++;
    });
  }

  // --- TRENDS ---
  // Simple grouping by date for the period
  const revenueTrend = {};
  const visitsPerDay = {};
  
  invoices.forEach(inv => {
    const d = inv.created_at.toISOString().split("T")[0];
    if (!revenueTrend[d]) revenueTrend[d] = 0;
    revenueTrend[d] += parseFloat(inv.total_amount || 0);
  });

  const visitsList = await Visit.findAll({ where: { visit_date: dateOnlyFilter }, attributes: ["visit_date", "diagnosis"] });
  
  const diagCount = {};
  visitsList.forEach(v => {
    const d = v.visit_date;
    if (!visitsPerDay[d]) visitsPerDay[d] = 0;
    visitsPerDay[d]++;

    if (v.diagnosis) {
      const diagStr = v.diagnosis.trim();
      if (diagStr) {
        // Just take the first part if it's a long comma separated string
        const mainDiag = diagStr.split(",")[0].trim();
        diagCount[mainDiag] = (diagCount[mainDiag] || 0) + 1;
      }
    }
  });

  const medCount = {};
  invoices.forEach(inv => {
    if (inv.items) {
      inv.items.forEach(item => {
        if ((item.item_type === "MEDICINE" || item.item_type === "PHARMACY") && item.item_name) {
          const m = item.item_name.trim();
          medCount[m] = (medCount[m] || 0) + item.quantity;
        }
      });
    }
  });

  // Format trends for Recharts
  const trends = {
    revenue: Object.keys(revenueTrend).sort().map(date => ({ date, amount: revenueTrend[date] })),
    visits: Object.keys(visitsPerDay).sort().map(date => ({ date, count: visitsPerDay[date] })),
    topDiagnoses: Object.keys(diagCount).map(name => ({ name, count: diagCount[name] })).sort((a,b) => b.count - a.count).slice(0, 5),
    topMedicines: Object.keys(medCount).map(name => ({ name, count: medCount[name] })).sort((a,b) => b.count - a.count).slice(0, 5)
  };

  return {
    overview: {
      totalPatients,
      newPatients,
      returningPatients,
      totalVisits,
      todaysVisits,
      completedVisits,
      totalAppointments
    },
    appointments: {
      scheduled: scheduledAppts,
      completed: completedAppts,
      cancelled: cancelledAppts,
      noShow: noShowAppts
    },
    revenue: {
      consultation,
      medicines,
      procedures,
      labTests,
      others,
      discount: totalDiscount,
      tax: totalTax,
      netRevenue
    },
    payments: {
      cash,
      upi,
      card,
      other: otherPayment,
      pending,
      partial,
      paid
    },
    pharmacy: {
      medicinesDispensed,
      pendingMedicines
    },
    trends
  };
};
