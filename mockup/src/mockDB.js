// src/mockDB.js
export const mockDB = {
  customers: [
    { id: 1, name: "Alice" },
    { id: 2, name: "Bob" },
  ],
  orders: [
    { id: 101, customerId: 1, item: "Pizza" },
    { id: 102, customerId: 2, item: "Burger" },
  ],
};
