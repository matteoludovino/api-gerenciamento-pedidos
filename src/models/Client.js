const { DataTypes, Model } = require('sequelize');

/**
 * Client model — represents a restaurant customer.
 */
module.exports = (sequelize) => {
  class Client extends Model {}

  Client.init(
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(120),
        allowNull: false,
        validate: {
          notEmpty: { msg: 'Name cannot be empty.' },
          len: { args: [2, 120], msg: 'Name must be between 2 and 120 characters.' },
        },
      },
      email: {
        type: DataTypes.STRING(180),
        allowNull: false,
        unique: { name: 'clients_email_unique', msg: 'E-mail already registered.' },
        validate: {
          isEmail: { msg: 'Must be a valid e-mail address.' },
        },
      },
      phone: {
        type: DataTypes.STRING(20),
        allowNull: true,
        validate: {
          // Accepts formats: +55 11 91234-5678 | (11) 91234-5678 | 11912345678
          is: {
            args: /^[+\d][\d\s\-()+]{6,19}$/,
            msg: 'Phone number format is invalid.',
          },
        },
      },
    },
    {
      sequelize,
      modelName: 'Client',
      tableName: 'clients',
      timestamps: true,
      underscored: true,
      indexes: [
        { unique: true, fields: ['email'] },
        { fields: ['name'] },
      ],
    },
  );

  return Client;
};
