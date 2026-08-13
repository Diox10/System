module.exports = {
  super_admin: [
    '*'
  ],
  hotel_admin: [
    'room_types.create','room_types.update','room_types.delete',
    'rooms.create','rooms.update','rooms.delete',
    'bookings.create','bookings.update','bookings.delete',
    'customers.manage','payments.manage','staff.manage','housekeeping.manage','inventory.manage','reports.view','settings.manage'
  ],
  manager: [
    'room_types.create','room_types.update',
    'rooms.create','rooms.update',
    'bookings.create','bookings.update',
    'customers.manage','reports.view'
  ],
  receptionist: [
    'bookings.create','bookings.update','customers.manage','payments.create'
  ],
  accountant: [
    'payments.manage','reports.view'
  ],
  bookkeeper: [
    'payments.create','payments.update'
  ],
  housekeeping: [
    'housekeeping.manage'
  ],
  staff: []
};
