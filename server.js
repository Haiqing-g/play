const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const { initDatabase, query, queryOne, run } = require('./database');

const app = express();
const PORT = 3000;

// 中间件
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// ==================== API 路由 ====================

// 获取所有教师
app.get('/api/teachers', (req, res) => {
  try {
    const teachers = query('SELECT * FROM teachers ORDER BY id DESC');
    res.json({ success: true, data: teachers });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 添加教师
app.post('/api/teachers', (req, res) => {
  try {
    const { name, phone, specialty } = req.body;
    const result = run('INSERT INTO teachers (name, phone, specialty) VALUES (?, ?, ?)', [name, phone, specialty]);
    res.json({ success: true, data: { id: result.lastInsertRowid } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取所有课程
app.get('/api/courses', (req, res) => {
  try {
    const courses = query(`
      SELECT c.*, t.name as teacher_name
      FROM courses c
      LEFT JOIN teachers t ON c.teacher_id = t.id
      WHERE c.status = 'active'
      ORDER BY c.course_date DESC, c.start_time DESC
    `);
    res.json({ success: true, data: courses });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 添加课程
app.post('/api/courses', (req, res) => {
  try {
    const { teacher_id, course_name, course_date, start_time, end_time, max_students } = req.body;
    const result = run(
      'INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students) VALUES (?, ?, ?, ?, ?, ?)',
      [teacher_id, course_name, course_date, start_time, end_time, max_students || 10]
    );
    res.json({ success: true, data: { id: result.lastInsertRowid } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 删除课程
app.delete('/api/courses/:id', (req, res) => {
  try {
    run('UPDATE courses SET status = ? WHERE id = ?', ['cancelled', req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取可预约的课程（未来的课程）
app.get('/api/courses/available', (req, res) => {
  try {
    const courses = query(`
      SELECT c.*, t.name as teacher_name
      FROM courses c
      LEFT JOIN teachers t ON c.teacher_id = t.id
      WHERE c.status = 'active'
      AND c.course_date >= date('now')
      AND c.current_students < c.max_students
      ORDER BY c.course_date ASC, c.start_time ASC
    `);
    res.json({ success: true, data: courses });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 创建预约
app.post('/api/bookings', (req, res) => {
  try {
    const { customer_name, customer_phone, customer_email, course_id, notes } = req.body;

    // 检查课程是否还有空位
    const course = queryOne('SELECT * FROM courses WHERE id = ? AND status = ?', [course_id, 'active']);
    if (!course) {
      return res.status(400).json({ success: false, error: '课程不存在或已取消' });
    }
    if (course.current_students >= course.max_students) {
      return res.status(400).json({ success: false, error: '课程已满员' });
    }

    // 查找或创建客户
    let customer = queryOne('SELECT * FROM customers WHERE phone = ?', [customer_phone]);
    if (!customer) {
      const result = run('INSERT INTO customers (name, phone, email) VALUES (?, ?, ?)', [customer_name, customer_phone, customer_email]);
      customer = { id: result.lastInsertRowid };
    }

    // 创建预约
    const bookingResult = run('INSERT INTO bookings (customer_id, course_id, notes) VALUES (?, ?, ?)', [customer.id, course_id, notes]);

    // 更新课程人数
    run('UPDATE courses SET current_students = current_students + 1 WHERE id = ?', [course_id]);

    res.json({ success: true, data: { id: bookingResult.lastInsertRowid } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取所有预约
app.get('/api/bookings', (req, res) => {
  try {
    const bookings = query(`
      SELECT b.*,
             c.name as customer_name,
             c.phone as customer_phone,
             co.course_name,
             co.course_date,
             co.start_time,
             co.end_time,
             t.name as teacher_name
      FROM bookings b
      LEFT JOIN customers c ON b.customer_id = c.id
      LEFT JOIN courses co ON b.course_id = co.id
      LEFT JOIN teachers t ON co.teacher_id = t.id
      ORDER BY b.created_at DESC
    `);
    res.json({ success: true, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 取消预约
app.delete('/api/bookings/:id', (req, res) => {
  try {
    const booking = queryOne('SELECT * FROM bookings WHERE id = ?', [req.params.id]);
    if (booking) {
      run('UPDATE bookings SET booking_status = ? WHERE id = ?', ['cancelled', req.params.id]);
      run('UPDATE courses SET current_students = current_students - 1 WHERE id = ?', [booking.course_id]);
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取所有客户
app.get('/api/customers', (req, res) => {
  try {
    const customers = query('SELECT * FROM customers ORDER BY created_at DESC');
    res.json({ success: true, data: customers });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== 页面路由 ====================
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// 异步启动服务器
async function startServer() {
  try {
    // 初始化数据库
    await initDatabase();

    // 启动服务器
    app.listen(PORT, () => {
      console.log(`普拉提管理系统运行在 http://localhost:${PORT}`);
      console.log(`客户端预约页面: http://localhost:${PORT}`);
      console.log(`后台管理页面: http://localhost:${PORT}/admin`);
    });
  } catch (error) {
    console.error('启动服务器失败:', error);
    process.exit(1);
  }
}

startServer();
