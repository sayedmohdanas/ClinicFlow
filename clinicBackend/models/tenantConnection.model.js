const { DataTypes } = require("sequelize");
const masterSequelize = require("../config/db.config");
const Clinic = require("./clinic.model");
const { uuidv7 } = require("../utils/uuidv7");
const { encrypt, decrypt } = require("../utils/crypto");

const TenantConnection = masterSequelize.define("TenantConnection", {
  id: {
    type: DataTypes.UUID,
    defaultValue: () => uuidv7(),
    primaryKey: true,
  },
  clinic_id: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true,
    references: {
      model: Clinic,
      key: "id",
    },
    onDelete: "CASCADE",
  },
  database_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
  },
  database_host: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  database_port: {
    type: DataTypes.INTEGER,
    defaultValue: 5432,
    allowNull: false,
  },
  database_username: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  database_password_encrypted: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  ssl_enabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    allowNull: false,
  },
  secret_provider: {
    type: DataTypes.ENUM("LOCAL_DATABASE", "AWS_SECRETS_MANAGER", "HASHICORP_VAULT"),
    defaultValue: "LOCAL_DATABASE",
    allowNull: false,
  },
  secret_reference: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  connection_status: {
    type: DataTypes.ENUM("ACTIVE", "FAILED", "DISCONNECTED"),
    defaultValue: "ACTIVE",
    allowNull: false,
  },
  created_by: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  updated_by: {
    type: DataTypes.UUID,
    allowNull: true,
  }
}, {
  timestamps: true,
  paranoid: true,
  underscored: true,
  tableName: "tenant_connections",
  defaultScope: {
    attributes: { exclude: ["database_password_encrypted"] } // Exclude password from standard API responses
  },
  scopes: {
    withPassword: {
      attributes: {} // Allow retrieval for connection manager only
    }
  }
});

// Instance method to decrypt password for db connections
TenantConnection.prototype.getDecryptedPassword = function() {
  if (!this.database_password_encrypted) return null;
  return decrypt(this.database_password_encrypted);
};

// Instance method to encrypt password securely
TenantConnection.prototype.setEncryptedPassword = function(plainPassword) {
  if (plainPassword) {
    this.database_password_encrypted = encrypt(plainPassword);
  }
};

// Define association
Clinic.hasOne(TenantConnection, { foreignKey: "clinic_id", as: "connection", onDelete: "CASCADE" });
TenantConnection.belongsTo(Clinic, { foreignKey: "clinic_id", as: "clinic" });

module.exports = TenantConnection;
