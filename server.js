require('dotenv').config();

const express = require('express');
const cors = require('cors');
const supabase = require('./lib/db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// --- HELPER ---
const handleError = (res, error, status = 400) => {
  console.error('API Error:', error.message || error);
  res.status(status).json({ error: error.message || error });
};

// ==========================================
// 1. PRODUCTS
// ==========================================
app.get('/api/products', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (err) { handleError(res, err); }
});

app.post('/api/products', async (req, res) => {
  try {
    const { name, category, price, stock } = req.body;
    if (!name || !category || !price || !stock)
      return res.status(400).json({ error: 'All fields are required' });
    const { data, error } = await supabase
      .from('products')
      .insert([{ name, category, price: parseFloat(price), stock: parseInt(stock) }])
      .select();
    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (err) { handleError(res, err); }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const { name, category, price, stock } = req.body;
    const { data, error } = await supabase
      .from('products')
      .update({ name, category, price: parseFloat(price), stock: parseInt(stock) })
      .eq('id', req.params.id)
      .select();
    if (error) throw error;
    res.json(data[0]);
  } catch (err) { handleError(res, err); }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) { handleError(res, err); }
});


// ==========================================
// 2. ORDERS
// ==========================================
app.get('/api/orders', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (err) { handleError(res, err); }
});

app.post('/api/orders', async (req, res) => {
  try {
    const { customer_name, email, address, total_amount, items, status } = req.body;

    if (!customer_name || !total_amount) {
      return res.status(400).json({ error: 'Customer name and total amount are required' });
    }

    // 1. Save order
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert([{
        customer_name,
        email,
        address,
        total_amount: parseFloat(total_amount),
        items,
        status: status || 'Pending'
      }])
      .select();

    if (orderError) throw orderError;

    // 2. Auto-save customer
    if (email) {
      await supabase
        .from('customers')
        .upsert({ full_name: customer_name, email }, { onConflict: 'email' });
    }

    // 3. Create Notification
    await supabase
      .from('notifications')
      .insert([{
        title: 'New Order Received!',
        desc: `${customer_name} just spent $${parseFloat(total_amount).toFixed(2)}`,
        icon: '🛍️',
        unread: true,
        type: 'order'
      }]);

    res.status(201).json(orderData[0]);
  } catch (err) { handleError(res, err); }
});

app.put('/api/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', req.params.id)
      .select();
    if (error) throw error;
    res.json(data[0]);
  } catch (err) { handleError(res, err); }
});

// ==========================================
// 3. CUSTOMERS
// ==========================================
app.get('/api/customers', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (err) { handleError(res, err); }
});

// ==========================================
// 4. NOTIFICATIONS ✅ FIXED: added .select('*')
// ==========================================
app.get('/api/notifications', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*') // <--- This was missing and caused the error
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (err) { handleError(res, err); }
});

app.put('/api/notifications/:id/read', async (req, res) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ unread: false })
      .eq('id', req.params.id);
    if (error) throw error;
    res.sendStatus(200);
  } catch (err) { handleError(res, err); }
});

app.put('/api/notifications/read-all', async (req, res) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ unread: false })
      .eq('unread', true);
    if (error) throw error;
    res.sendStatus(200);
  } catch (err) { handleError(res, err); }
});

// ==========================================
// 5. DASHBOARD STATS
// ==========================================
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    const { data: salesData, error: salesError } = await supabase
      .from('orders').select('total_amount');
    if (salesError) throw salesError;

    const totalSales = salesData?.reduce((acc, curr) => acc + Number(curr.total_amount), 0) || 0;

    const { count: pendingOrders } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'Pending');

    const { count: customerCount } = await supabase
      .from('customers')
      .select('*', { count: 'exact', head: true });

    const { data: recentOrders } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5);

    res.json({
      stats: [
        { title: 'Total Sales',   value: `$${totalSales.toLocaleString()}`, growth: '+12%',      color: 'text-info'    },
        { title: 'Active Orders', value: pendingOrders || 0,                growth: 'Pending',   color: 'text-warning' },
        { title: 'Customers',     value: customerCount || 0,                growth: 'Total',     color: 'text-success' },
      ],
      recentOrders,
    });
  } catch (err) { handleError(res, err, 500); }
});

// ==========================================
// 6. SETTINGS & PROFILE
// ==========================================
app.get('/api/settings/profile', async (req, res) => {
  try {
    const { data, error } = await supabase.from('profiles').select('*').limit(1).single();
    if (error && error.code !== 'PGRST116') throw error; // Ignore "no rows found" error
    res.json(data || {});
  } catch (err) { handleError(res, err); }
});

app.put('/api/settings/profile', async (req, res) => {
  try {
    const { full_name, email, bio } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const { data, error } = await supabase
      .from('profiles')
      .upsert({ full_name, email, bio }, { onConflict: 'email' })
      .select();

    if (error) throw error;
    res.json({ message: 'Profile updated', data: data[0] });
  } catch (err) { handleError(res, err); }
});

// ==========================================
// 7. BILLING
// ==========================================
app.get('/api/billing/invoices', async (req, res) => {
  try {
    // Fetch orders that are completed/paid to show as invoices
    const { data, error } = await supabase
      .from('orders')
      .select('id, created_at, total_amount, status')
      .or('status.eq.Delivered,status.eq.Paid') // Only show "finalized" orders
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Transform the data to match the Frontend UI format
    const formattedInvoices = data.map(order => ({
      id: `INV-${order.id.toString().split('-')[0].toUpperCase()}`, // Shortens UUID for UI
      date: new Date(order.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
      }),
      amount: `$${parseFloat(order.total_amount).toFixed(2)}`,
      status: 'Paid' // If it's in this list, we consider it paid
    }));

    res.json(formattedInvoices);
  } catch (err) {
    handleError(res, err);
  }
});

app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.url} not found` });
});

app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});