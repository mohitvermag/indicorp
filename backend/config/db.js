const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  dialect: 'mysql',
  logging: false,
  dialectOptions: {
    // Aiven requires SSL. rejectUnauthorized:false keeps setup simple for this
    // test project without needing to download/manage the CA certificate file.
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('MySQL connected successfully');
  } catch (err) {
    console.error('Unable to connect to MySQL:', err.message);
    console.error(err);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
