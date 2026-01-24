const Database = require('better-sqlite3');
const path = require('path');

// 创建或连接数据库
const db = new Database(path.join(__dirname, 'pilates.db'));

// 初始化数据库表
function initDatabase() {
  // 客户表
  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL UNIQUE,
      email TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 教师表
  db.exec(`
    CREATE TABLE IF NOT EXISTS teachers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      specialty TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 课程表
  db.exec(`
    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      teacher_id INTEGER NOT NULL,
      course_name TEXT NOT NULL,
      course_date DATE NOT NULL,
      start_time TIME NOT NULL,
      end_time TIME NOT NULL,
      max_students INTEGER DEFAULT 10,
      current_students INTEGER DEFAULT 0,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (teacher_id) REFERENCES teachers(id)
    )
  `);

  // 预约表
  db.exec(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      course_id INTEGER NOT NULL,
      booking_status TEXT DEFAULT 'confirmed',
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      FOREIGN KEY (course_id) REFERENCES courses(id)
    )
  `);

  // 插入一些示例数据
  const teacherCount = db.prepare('SELECT COUNT(*) as count FROM teachers').get();
  if (teacherCount.count === 0) {
    const insertTeacher = db.prepare('INSERT INTO teachers (name, phone, specialty) VALUES (?, ?, ?)');
    insertTeacher.run('李老师', '13800138001', '基础普拉提');
    insertTeacher.run('王老师', '13800138002', '器械普拉提');
    insertTeacher.run('张老师', '13800138003', '孕产普拉提');
  }

  console.log('数据库初始化完成');
}

module.exports = {
  db,
  initDatabase
};
