require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const port = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

let supabase = null;

if (!supabaseUrl || !supabaseKey) {
  console.warn("⚠️  Missing Supabase credentials in .env file. Database endpoints will fail.");
} else {
  supabase = createClient(supabaseUrl, supabaseKey);
}

// Basic Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'SN-Aarvian Backend is running!' });
});

// --- AUTH / MVP SETUP ENDPOINT ---
// Real Auth Endpoints for Version 1
app.post('/api/auth/login', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase client not initialized.' });
  try {
    const { email, password } = req.body;
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (authError) throw authError;

    const userId = authData.user.id;
    // Fetch profile to get role
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (profileError && profileError.code !== 'PGRST116') throw profileError;

    res.json({ user: authData.user, profile: profile || { role: 'mr' } });
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
});

// Helper to create a dummy MR or Admin for testing (if needed, simplified)
app.post('/api/auth/register-dummy', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase client not initialized.' });
  try {
    const { email, password, role, firstName, lastName } = req.body;
    const { data: authData, error: authError } = await supabase.auth.signUp({ email, password });
    if (authError && authError.message !== 'User already registered') throw authError;
    
    let userId = authData?.user?.id;
    if (!userId) {
      const { data: signinData } = await supabase.auth.signInWithPassword({ email, password });
      userId = signinData?.user?.id;
    }
    if (!userId) return res.status(400).json({ error: 'Could not create or find dummy user.' });

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .upsert({ id: userId, first_name: firstName || 'Test', last_name: lastName || 'User', role: role || 'mr' })
      .select().single();
    if (profileError) throw profileError;
    res.json({ message: 'Dummy User Ready', user: profile });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- PRODUCTS ENDPOINTS ---
app.get('/api/products', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase client not initialized.' });
  try {
    const { data, error } = await supabase.from('products').select('*');
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- DOCTORS ENDPOINTS ---
app.get('/api/doctors', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase client not initialized.' });
  try {
    const { data, error } = await supabase.from('doctors').select('*');
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/doctors', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase client not initialized.' });
  try {
    const { first_name, last_name, specialization, hospital_clinic_name, city, phone } = req.body;
    const { data, error } = await supabase
      .from('doctors')
      .insert([{ first_name, last_name, specialization, hospital_clinic_name, city, phone }])
      .select();
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- VISITS ENDPOINTS ---
app.post('/api/visits', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase client not initialized.' });
  try {
    const { mr_id, doctor_id, notes, follow_up_date, follow_up_notes, products_discussed } = req.body;
    
    // We expect the frontend to pass the date or we use server date
    const visit_date = new Date().toISOString();

    const { data: visitData, error: visitError } = await supabase
      .from('visits')
      .insert([{ 
        mr_id, doctor_id, visit_date, notes, status: 'completed',
        follow_up_date: follow_up_date || null,
        follow_up_notes: follow_up_notes || null
      }])
      .select();
      
    if (visitError) throw visitError;
    
    const newVisitId = visitData[0].id;

    // Handle products discussed
    if (products_discussed && products_discussed.length > 0) {
      const productInserts = products_discussed.map(productId => ({
        visit_id: newVisitId,
        product_id: productId,
        quantity_sampled: 1 // Default
      }));
      const { error: prodError } = await supabase.from('visit_products').insert(productInserts);
      if (prodError) console.warn("Failed to insert visit products:", prodError.message);
    }

    res.json(visitData[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Follow-ups due today or overdue for an MR.
app.get('/api/follow-ups', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase client not initialized.' });
  try {
    const { mr_id, date } = req.query;
    if (!mr_id) return res.status(400).json({ error: 'mr_id is required' });
    const today = date || new Date().toISOString().slice(0, 10);
    const { data, error } = await supabase.from('visits').select(`id, visit_date, follow_up_date, follow_up_notes, follow_up_completed, notes, doctors:doctor_id (first_name, last_name, specialization, phone)`).eq('mr_id', mr_id).eq('follow_up_completed', false).not('follow_up_date', 'is', null).lte('follow_up_date', today).order('follow_up_date', { ascending: true });
    if (error) throw error;
    res.json(data || []);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/follow-ups/:id/complete', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase client not initialized.' });
  try {
    const { data, error } = await supabase.from('visits').update({ follow_up_completed: true }).eq('id', req.params.id).select('id, follow_up_completed').single();
    if (error) throw error;
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// MR daily activity summary, including visits and attendance.
app.get('/api/reports/daily', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase client not initialized.' });
  try {
    const { mr_id } = req.query;
    const date = req.query.date || new Date().toISOString().slice(0, 10);
    if (!mr_id) return res.status(400).json({ error: 'mr_id is required' });
    const start = `${date}T00:00:00.000Z`, end = `${date}T23:59:59.999Z`;
    const [visitsResult, attendanceResult, plansResult] = await Promise.all([
      supabase.from('visits').select('*, doctors:doctor_id (first_name, last_name, specialization)').eq('mr_id', mr_id).gte('visit_date', start).lte('visit_date', end).order('visit_date'),
      supabase.from('attendance').select('*').eq('mr_id', mr_id).eq('date', date).maybeSingle(),
      supabase.from('tour_plans').select('id', { count: 'exact', head: true }).eq('mr_id', mr_id).eq('date', date)
    ]);
    if (visitsResult.error) throw visitsResult.error;
    if (attendanceResult.error) throw attendanceResult.error;
    if (plansResult.error) throw plansResult.error;
    res.json({ date, attendance: attendanceResult.data, planned_visits: plansResult.count || 0, completed_visits: visitsResult.data.length, visits: visitsResult.data });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// --- ATTENDANCE ENDPOINTS ---
app.post('/api/attendance/clock-in', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase client not initialized.' });
  try {
    const { mr_id } = req.body;
    const date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const clock_in_time = new Date().toISOString();

    const { data, error } = await supabase
      .from('attendance')
      .insert([{ mr_id, date, clock_in_time, status: 'clocked_in' }])
      .select();
      
    if (error) throw error;
    res.json(data[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/attendance/clock-out', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase client not initialized.' });
  try {
    const { mr_id } = req.body;
    const date = new Date().toISOString().split('T')[0];
    const clock_out_time = new Date().toISOString();

    const { data, error } = await supabase
      .from('attendance')
      .update({ clock_out_time, status: 'clocked_out' })
      .match({ mr_id, date, status: 'clocked_in' })
      .select();
      
    if (error) throw error;
    if (data.length === 0) return res.status(404).json({ error: 'No active clock-in found for today.' });
    res.json(data[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/attendance/today', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase client not initialized.' });
  try {
    const { mr_id } = req.query;
    if (!mr_id) return res.status(400).json({ error: 'mr_id is required' });
    
    const date = new Date().toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('attendance')
      .select('*')
      .match({ mr_id, date });
      
    if (error) throw error;
    res.json(data.length > 0 ? data[0] : null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- TOUR PLANS ENDPOINTS ---
app.get('/api/tour-plans', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase client not initialized.' });
  try {
    const { mr_id, date } = req.query;
    if (!mr_id) return res.status(400).json({ error: 'mr_id is required' });

    let query = supabase.from('tour_plans').select(`
      *,
      doctors (
        first_name,
        last_name,
        specialization,
        hospital_clinic_name,
        city
      )
    `).eq('mr_id', mr_id);

    if (date) {
      query = query.eq('date', date);
    }

    const { data, error } = await query.order('date', { ascending: true });
    
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/tour-plans', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase client not initialized.' });
  try {
    const { mr_id, doctor_id, date } = req.body;
    if (!mr_id || !doctor_id || !date) return res.status(400).json({ error: 'Missing required fields' });

    const { data, error } = await supabase
      .from('tour_plans')
      .insert([{ mr_id, doctor_id, date, status: 'planned' }])
      .select();
      
    if (error) throw error;
    res.json(data[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- ADMIN ENDPOINTS ---
app.get('/api/admin/dashboard', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase client not initialized.' });
  try {
    // Total Visits
    const { count: totalVisits, error: vError } = await supabase
      .from('visits')
      .select('*', { count: 'exact', head: true });
    
    // Active MRs today
    const date = new Date().toISOString().split('T')[0];
    const { count: activeMRs, error: aError } = await supabase
      .from('attendance')
      .select('*', { count: 'exact', head: true })
      .match({ date, status: 'clocked_in' });

    // Recent reports (Visits)
    const { data: reports, error: rError } = await supabase
      .from('visits')
      .select(`
        *,
        profiles:mr_id (first_name, last_name, employee_id),
        doctors:doctor_id (first_name, last_name, specialization)
      `)
      .order('visit_date', { ascending: false })
      .limit(20);

    if (vError) throw vError;
    if (aError) throw aError;
    if (rError) throw rError;
    const { count: followUpsDue, error: fError } = await supabase.from('visits').select('*', { count: 'exact', head: true }).eq('follow_up_completed', false).not('follow_up_date', 'is', null).lte('follow_up_date', date);
    if (fError) throw fError;
    const { data: representatives, error: pError } = await supabase.from('profiles').select('id, first_name, last_name, employee_id, region').eq('role', 'mr');
    if (pError) throw pError;
    const { data: attendanceToday, error: tError } = await supabase.from('attendance').select('mr_id, status').eq('date', date);
    if (tError) throw tError;
    const attendanceByMr = Object.fromEntries((attendanceToday || []).map((row) => [row.mr_id, row.status]));
    const weekStart = new Date(`${date}T00:00:00.000Z`);
    weekStart.setUTCDate(weekStart.getUTCDate() - 6);
    const weekStartDate = weekStart.toISOString().slice(0, 10);
    const { data: weekVisits, error: wError } = await supabase.from('visits')
      .select('mr_id, visit_date, status, profiles:mr_id (first_name, last_name)')
      .gte('visit_date', `${weekStartDate}T00:00:00.000Z`)
      .lte('visit_date', `${date}T23:59:59.999Z`);
    if (wError) throw wError;
    const dailyCounts = Object.fromEntries(Array.from({ length: 7 }, (_, index) => {
      const day = new Date(`${weekStartDate}T00:00:00.000Z`);
      day.setUTCDate(day.getUTCDate() + index);
      return [day.toISOString().slice(0, 10), 0];
    }));
    const repCounts = {};
    const statusCounts = { completed: 0, approved: 0, rejected: 0 };
    for (const visit of weekVisits || []) {
      const day = visit.visit_date.slice(0, 10);
      if (dailyCounts[day] !== undefined) dailyCounts[day] += 1;
      const rep = repCounts[visit.mr_id] || { id: visit.mr_id, name: `${visit.profiles?.first_name || 'MR'} ${visit.profiles?.last_name || ''}`.trim(), visits: 0 };
      rep.visits += 1;
      repCounts[visit.mr_id] = rep;
      if (statusCounts[visit.status] !== undefined) statusCounts[visit.status] += 1;
    }
    res.json({
      total_visits: totalVisits || 0,
      active_mrs: activeMRs || 0,
      daily_reports: reports || [],
      follow_ups_due: followUpsDue || 0,
      representatives: (representatives || []).map((rep) => ({ ...rep, attendance_status: attendanceByMr[rep.id] || 'not_started' })),
      weekly_activity: Object.entries(dailyCounts).map(([day, visits]) => ({ day, visits })),
      rep_activity: Object.values(repCounts).sort((a, b) => b.visits - a.visits).slice(0, 8),
      weekly_statuses: statusCounts
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Generate an AI brief from aggregate activity only; never send names or visit notes.
app.post('/api/admin/ai-brief', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase client not initialized.' });
  if (!process.env.GEMINI_API_KEY) return res.status(503).json({ error: 'AI is not configured. Add GEMINI_API_KEY to the backend environment.' });
  try {
    const date = new Date().toISOString().slice(0, 10);
    const weekStart = new Date(`${date}T00:00:00.000Z`);
    weekStart.setUTCDate(weekStart.getUTCDate() - 6);
    const weekStartDate = weekStart.toISOString().slice(0, 10);
    const [visitsResult, dueResult, activeResult] = await Promise.all([
      supabase.from('visits').select('visit_date, status').gte('visit_date', `${weekStartDate}T00:00:00.000Z`).lte('visit_date', `${date}T23:59:59.999Z`),
      supabase.from('visits').select('*', { count: 'exact', head: true }).eq('follow_up_completed', false).not('follow_up_date', 'is', null).lte('follow_up_date', date),
      supabase.from('attendance').select('*', { count: 'exact', head: true }).eq('date', date).eq('status', 'clocked_in')
    ]);
    if (visitsResult.error) throw visitsResult.error;
    if (dueResult.error) throw dueResult.error;
    if (activeResult.error) throw activeResult.error;
    const byDay = {};
    const statuses = { completed: 0, approved: 0, rejected: 0 };
    for (const visit of visitsResult.data || []) {
      const day = visit.visit_date.slice(0, 10);
      byDay[day] = (byDay[day] || 0) + 1;
      if (statuses[visit.status] !== undefined) statuses[visit.status] += 1;
    }
    const metrics = { date, visits_last_7_days: (visitsResult.data || []).length, daily_visit_counts: byDay, statuses_last_7_days: statuses, follow_ups_due: dueResult.count || 0, reps_on_shift_today: activeResult.count || 0 };
    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: `Write a concise manager brief from these aggregate field-activity metrics. Give 2-3 factual observations and one practical follow-up action. Do not infer causes, rank individuals, or make compliance/medical claims. State when the data is insufficient.\n\n${JSON.stringify(metrics)}` }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 300 } })
    });
    const result = await response.json();
    if (!response.ok) return res.status(response.status === 429 ? 429 : 502).json({ error: result.error?.message || 'Gemini request failed.' });
    const brief = result.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim();
    if (!brief) return res.status(502).json({ error: 'Gemini returned an empty brief.' });
    res.json({ brief, model, metrics_date: date });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/admin/visits/:id/status', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: 'Supabase client not initialized.' });
  try {
    const { id } = req.params;
    const { status } = req.body; // 'approved' or 'rejected'
    
    const { data, error } = await supabase
      .from('visits')
      .update({ status })
      .eq('id', id)
      .select();
      
    if (error) throw error;
    res.json(data[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, () => {
  console.log(`🚀 Server listening on port ${port}`);
});
