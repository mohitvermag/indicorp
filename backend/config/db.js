const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  ssl: {
    rejectUnauthorized: false,
  },
});

const initDB = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS mechanics (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      mobile VARCHAR(10) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      level ENUM('Expert', 'Medium', 'New Recruit', 'Trainee') NOT NULL,
      picture VARCHAR(255) DEFAULT '',
      createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS tools (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      category VARCHAR(255) NOT NULL,
      image VARCHAR(255) DEFAULT '',
      inventoryNumber VARCHAR(255) NOT NULL UNIQUE,
      totalQuantity INT NOT NULL DEFAULT 1,
      availableQuantity INT NOT NULL DEFAULT 1,
      createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS issue_records (
      id INT AUTO_INCREMENT PRIMARY KEY,
      toolId INT NOT NULL,
      mechanicId INT NOT NULL,
      quantityIssued INT NOT NULL DEFAULT 1,
      issueDate DATETIME DEFAULT CURRENT_TIMESTAMP,
      returnDate DATETIME NULL DEFAULT NULL,
      status ENUM('Issued', 'Returned') DEFAULT 'Issued',
      purpose VARCHAR(255) DEFAULT 'Maintenance and support work',
      createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_issue_tool FOREIGN KEY (toolId) REFERENCES tools(id) ON DELETE CASCADE,
      CONSTRAINT fk_issue_mechanic FOREIGN KEY (mechanicId) REFERENCES mechanics(id) ON DELETE CASCADE
    )
  `);
};

const connectDB = async () => {
  try {
    await pool.query('SELECT 1');
    console.log('MySQL connected successfully');
    await initDB();
    console.log('Database tables synced');
  } catch (err) {
    console.error('Unable to connect to MySQL:', err.message);
    process.exit(1);
  }
};

module.exports = { pool, connectDB };
