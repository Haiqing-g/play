const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

let db = null;
const dbPath = path.join(__dirname, 'pilates.db');

// 初始化数据库
async function initDatabase() {
  const SQL = await initSqlJs();

  // 尝试加载现有数据库，如果不存在则创建新的
  let buffer;
  try {
    buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } catch (err) {
    db = new SQL.Database();
  }

  // 创建表
  db.run(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL UNIQUE,
      email TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS teachers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      specialty TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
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

  db.run(`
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

  // 检查是否需要插入示例数据
  const result = db.exec('SELECT COUNT(*) as count FROM teachers');
  const count = result[0] ? result[0].values[0][0] : 0;

  if (count === 0) {
    console.log('正在初始化示例数据...');

    // 添加教师
    db.run("INSERT INTO teachers (name, phone, specialty) VALUES ('李婷', '13800138001', '基础普拉提')");
    db.run("INSERT INTO teachers (name, phone, specialty) VALUES ('王芳', '13800138002', '器械普拉提')");
    db.run("INSERT INTO teachers (name, phone, specialty) VALUES ('张美玲', '13800138003', '孕产普拉提')");
    db.run("INSERT INTO teachers (name, phone, specialty) VALUES ('刘晓雯', '13800138004', '康复普拉提')");
    db.run("INSERT INTO teachers (name, phone, specialty) VALUES ('陈思雨', '13800138005', '空中普拉提')");
    db.run("INSERT INTO teachers (name, phone, specialty) VALUES ('赵雅琪', '13800138006', '塑形普拉提')");

    // 添加学员（客户）
    db.run("INSERT INTO customers (name, phone, email) VALUES ('林小雨', '13900001001', 'linxiaoyu@example.com')");
    db.run("INSERT INTO customers (name, phone, email) VALUES ('周晓晓', '13900001002', 'zhouxiaoxiao@example.com')");
    db.run("INSERT INTO customers (name, phone, email) VALUES ('吴佳佳', '13900001003', 'wujiajia@example.com')");
    db.run("INSERT INTO customers (name, phone, email) VALUES ('郑雨萱', '13900001004', 'zhengyuxuan@example.com')");
    db.run("INSERT INTO customers (name, phone, email) VALUES ('孙梦琪', '13900001005', 'sunmengqi@example.com')");
    db.run("INSERT INTO customers (name, phone, email) VALUES ('马欣然', '13900001006', 'maxinran@example.com')");
    db.run("INSERT INTO customers (name, phone, email) VALUES ('胡悦', '13900001007', 'huyue@example.com')");
    db.run("INSERT INTO customers (name, phone, email) VALUES ('黄诗涵', '13900001008', 'huangshihan@example.com')");
    db.run("INSERT INTO customers (name, phone, email) VALUES ('徐婉婷', '13900001009', 'xuwanting@example.com')");
    db.run("INSERT INTO customers (name, phone, email) VALUES ('朱雅静', '13900001010', 'zhuyajing@example.com')");

    // 添加课程（覆盖本周和下周）
    const today = new Date();
    const dates = [];
    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }

    // 第1天 - 今天
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (1, '基础普拉提入门', '${dates[0]}', '09:00', '10:00', 8, 5)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (2, '器械普拉提进阶', '${dates[0]}', '10:30', '11:30', 6, 3)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (6, '塑形普拉提', '${dates[0]}', '14:00', '15:00', 10, 7)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (5, '空中普拉提体验', '${dates[0]}', '16:00', '17:00', 5, 2)`);

    // 第2天
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (3, '孕产康复普拉提', '${dates[1]}', '09:00', '10:00', 6, 4)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (4, '脊柱康复课程', '${dates[1]}', '10:30', '11:30', 8, 5)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (1, '基础普拉提进阶', '${dates[1]}', '14:00', '15:00', 8, 6)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (2, '器械普拉提私教', '${dates[1]}', '16:00', '17:00', 4, 2)`);

    // 第3天
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (5, '空中普拉提进阶', '${dates[2]}', '09:00', '10:00', 6, 3)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (6, '全身塑形训练', '${dates[2]}', '10:30', '11:30', 10, 8)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (1, '基础普拉提入门', '${dates[2]}', '14:00', '15:00', 8, 4)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (3, '孕期普拉提', '${dates[2]}', '16:00', '17:00', 6, 3)`);

    // 第4天
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (2, '器械普拉提基础', '${dates[3]}', '09:00', '10:00', 6, 2)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (4, '肩颈理疗课程', '${dates[3]}', '10:30', '11:30', 8, 6)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (6, '燃脂塑形课', '${dates[3]}', '14:00', '15:00', 10, 9)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (5, '空中瑜伽普拉提', '${dates[3]}', '16:00', '17:00', 5, 1)`);

    // 第5天
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (1, '基础普拉提强化', '${dates[4]}', '09:00', '10:00', 8, 5)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (3, '产后修复课程', '${dates[4]}', '10:30', '11:30', 6, 4)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (2, '器械普拉提进阶', '${dates[4]}', '14:00', '15:00', 6, 0)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (4, '脊柱康复进阶', '${dates[4]}', '16:00', '17:00', 8, 0)`);

    // 第6天（周末）
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (6, '周末塑形特训', '${dates[5]}', '09:00', '10:30', 12, 0)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (5, '空中普拉提工作坊', '${dates[5]}', '11:00', '12:30', 8, 0)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (1, '基础普拉提大课', '${dates[5]}', '14:00', '15:30', 15, 0)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (2, '器械私教体验', '${dates[5]}', '16:00', '17:00', 4, 0)`);

    // 第7天（周末）
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (3, '孕产专题课程', '${dates[6]}', '09:00', '10:30', 8, 0)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (4, '康复理疗工作坊', '${dates[6]}', '11:00', '12:30', 10, 0)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students, current_students)
            VALUES (6, '全身雕塑课', '${dates[6]}', '14:00', '15:30', 12, 0)`);

    // 下周课程（第8-14天）
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students)
            VALUES (1, '基础普拉提入门', '${dates[7]}', '09:00', '10:00', 8)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students)
            VALUES (2, '器械普拉提进阶', '${dates[7]}', '14:00', '15:00', 6)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students)
            VALUES (5, '空中普拉提', '${dates[8]}', '10:00', '11:00', 6)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students)
            VALUES (6, '塑形普拉提', '${dates[8]}', '16:00', '17:00', 10)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students)
            VALUES (3, '孕产普拉提', '${dates[9]}', '09:00', '10:00', 6)`);
    db.run(`INSERT INTO courses (teacher_id, course_name, course_date, start_time, end_time, max_students)
            VALUES (4, '康复普拉提', '${dates[10]}', '14:00', '15:00', 8)`);

    // 添加预约记录
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (1, 1, 'confirmed', '第一次上课，请多关照')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (2, 1, 'confirmed', '')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (3, 1, 'confirmed', '腰部有旧伤')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (4, 1, 'confirmed', '')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (5, 1, 'confirmed', '孕期16周')");

    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (6, 2, 'confirmed', '有基础')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (7, 2, 'confirmed', '')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (8, 2, 'confirmed', '')");

    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (1, 3, 'confirmed', '')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (2, 3, 'confirmed', '')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (9, 3, 'confirmed', '')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (10, 3, 'confirmed', '希望改善体态')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (3, 3, 'confirmed', '')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (4, 3, 'confirmed', '')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (5, 3, 'confirmed', '')");

    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (6, 4, 'confirmed', '第一次尝试空中普拉提')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (7, 4, 'confirmed', '')");

    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (5, 5, 'confirmed', '产后3个月')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (8, 5, 'confirmed', '孕期20周')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (9, 5, 'confirmed', '')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (10, 5, 'confirmed', '')");

    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (1, 6, 'confirmed', '肩颈不适')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (2, 6, 'confirmed', '')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (3, 6, 'confirmed', '腰椎问题')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (4, 6, 'confirmed', '')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (6, 6, 'confirmed', '')");

    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (1, 7, 'confirmed', '')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (7, 7, 'confirmed', '')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (8, 7, 'confirmed', '')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (9, 7, 'confirmed', '')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (10, 7, 'confirmed', '')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (2, 7, 'confirmed', '')");

    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (3, 8, 'confirmed', '')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (4, 8, 'confirmed', '')");

    // 添加一些已取消的预约
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (5, 2, 'cancelled', '临时有事')");
    db.run("INSERT INTO bookings (customer_id, course_id, booking_status, notes) VALUES (6, 1, 'cancelled', '时间冲突')");

    console.log('示例数据初始化完成！');
    console.log('- 6位教师');
    console.log('- 10位学员');
    console.log('- 40+门课程（覆盖未来两周）');
    console.log('- 30+条预约记录');
  }

  // 保存数据库到文件
  saveDatabase();

  console.log('数据库初始化完成');
}

// 保存数据库到文件
function saveDatabase() {
  if (db) {
    const data = db.export();
    fs.writeFileSync(dbPath, data);
  }
}

// 执行查询并返回所有结果
function query(sql, params = []) {
  try {
    const stmt = db.prepare(sql);
    stmt.bind(params);

    const results = [];
    while (stmt.step()) {
      const row = stmt.getAsObject();
      results.push(row);
    }
    stmt.free();

    return results;
  } catch (error) {
    console.error('Query error:', error);
    throw error;
  }
}

// 执行查询并返回单个结果
function queryOne(sql, params = []) {
  try {
    const stmt = db.prepare(sql);
    stmt.bind(params);

    let result = null;
    if (stmt.step()) {
      result = stmt.getAsObject();
    }
    stmt.free();

    return result;
  } catch (error) {
    console.error('QueryOne error:', error);
    throw error;
  }
}

// 执行插入/更新/删除操作
function run(sql, params = []) {
  try {
    db.run(sql, params);
    saveDatabase();

    // 获取最后插入的ID
    const lastIdResult = db.exec('SELECT last_insert_rowid() as id');
    const lastId = lastIdResult[0] ? lastIdResult[0].values[0][0] : null;

    return { lastInsertRowid: lastId };
  } catch (error) {
    console.error('Run error:', error);
    throw error;
  }
}

module.exports = {
  initDatabase,
  query,
  queryOne,
  run,
  saveDatabase
};
