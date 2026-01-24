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
    db.run("INSERT INTO teachers (name, phone, specialty) VALUES ('李老师', '13800138001', '基础普拉提')");
    db.run("INSERT INTO teachers (name, phone, specialty) VALUES ('王老师', '13800138002', '器械普拉提')");
    db.run("INSERT INTO teachers (name, phone, specialty) VALUES ('张老师', '13800138003', '孕产普拉提')");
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
