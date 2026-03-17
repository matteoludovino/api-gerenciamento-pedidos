const { DataTypes, Model } = require('sequelize');

/**
 * Allowed order statuses and the valid transition map.
 *
 * State machine:
 *   PENDING → PREPARING → READY → DELIVERED
 */
const ORDER_STATUS = Object.freeze({
  PENDING:   'PENDING',
  PREPARING: 'PREPARING',
  READY:     'READY',
  DELIVERED: 'DELIVERED',
});

const STATUS_TRANSITIONS = Object.freeze({
  [ORDER_STATUS.PENDING]:   ORDER_STATUS.PREPARING,
  [ORDER_STATUS.PREPARING]: ORDER_STATUS.READY,
  [ORDER_STATUS.READY]:     ORDER_STATUS.DELIVERED,
  [ORDER_STATUS.DELIVERED]: null, // terminal state
});

/**
 * Order model — represents a customer's purchase session.
 */
module.exports = (sequelize) => {
  class Order extends Model {
    /**
     * Returns the next allowed status, or null if the order is terminal.
     */
    get nextStatus() {
      return STATUS_TRANSITIONS[this.status] || null;
    }

    /**
     * Validates whether transitioning to `newStatus` is allowed.
     * @param {string} newStatus
     */
    canTransitionTo(newStatus) {
      return STATUS_TRANSITIONS[this.status] === newStatus;
    }
  }

  Order.init(
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      clientId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'clients', key: 'id' },
      },
      status: {
        type: DataTypes.ENUM(...Object.values(ORDER_STATUS)),
        allowNull: false,
        defaultValue: ORDER_STATUS.PENDING,
      },
      total: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.0,
        validate: {
          min: { args: [0], msg: 'Order total cannot be negative.' },
        },
      },
    },
    {
      sequelize,
      modelName: 'Order',
      tableName: 'orders',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['client_id'] },
        { fields: ['status'] },
        { fields: ['created_at'] },
      ],
    },
  );

  // Expose constants on the class for use in services/controllers
  Order.STATUS = ORDER_STATUS;
  Order.STATUS_TRANSITIONS = STATUS_TRANSITIONS;

  return Order;
};
