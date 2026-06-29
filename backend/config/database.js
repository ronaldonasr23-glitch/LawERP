const { Sequelize } = require('sequelize');
require('dotenv').config();

const dialect = process.env.DB_DIALECT || 'sqlite';
const storage = process.env.DB_STORAGE || './database.sqlite';

let sequelize;

if (dialect === 'sqlite') {
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: storage,
    logging: false, // Set to console.log to see SQL queries in dev
    define: {
      timestamps: true,
      underscored: true // converts camelCase to snake_case in tables
    }
  });
} else {
  // Configured for PostgreSQL or MySQL
  sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASS,
    {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || (dialect === 'postgres' ? 5432 : 3306),
      dialect: dialect,
      logging: false,
      define: {
        timestamps: true,
        underscored: true
      }
    }
  );
}

module.exports = sequelize;
