// Масив користувачів
let users = [
  {
    id: 1,
    username: "admin",
    email: "admin@example.com",
    password: "admin123", // ⚠️ У реальному проєкті паролі хешуються
    role: "admin",
    createdAt: "2024-01-01T10:00:00Z"
  },
  {
    id: 2,
    username: "user1",
    email: "user1@example.com",
    password: "password123",
    role: "user",
    createdAt: "2024-01-02T11:30:00Z"
  },
  {
    id: 3,
    username: "user2",
    email: "user2@example.com",
    password: "password456",
    role: "user",
    createdAt: "2024-01-03T14:20:00Z"
  }
];

// Проста імітація JWT-токенів
const tokens = {};

// Модель користувачів
const userModel = {

  // Отримати всіх користувачів (без паролів)
  getAll() {
    return users.map(({ password, ...user }) => user);
  },

  // Знайти користувача за ID
  findById(id) {
    const user = users.find(u => u.id === Number(id));
    if (!user) return null;

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },

  // Знайти користувача за email
  findByEmail(email) {
    return users.find(u => u.email === email) || null;
  },

  // Створити нового користувача
  create(userData) {
    const newId =
      users.length > 0
        ? Math.max(...users.map(u => u.id)) + 1
        : 1;

    const newUser = {
      id: newId,
      ...userData,
      role: "user",
      createdAt: new Date().toISOString()
    };

    users.push(newUser);

    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  },

  // Оновити користувача
  update(id, userData) {
    const index = users.findIndex(u => u.id === Number(id));
    if (index === -1) return null;

    users[index] = { ...users[index], ...userData };

    const { password, ...userWithoutPassword } = users[index];
    return userWithoutPassword;
  },

  // Видалити користувача
  delete(id) {
    const index = users.findIndex(u => u.id === Number(id));
    if (index === -1) return false;

    users.splice(index, 1);
    return true;
  },

  // Перевірка пароля
  checkPassword(user, password) {
    return user.password === password;
  },

  // Зберегти токен
  saveToken(userId, token) {
    tokens[userId] = token;
  },

  // Перевірити токен
  verifyToken(token) {
    const userId = Object.keys(tokens).find(
      id => tokens[id] === token
    );

    if (!userId) return null;
    return this.findById(userId);
  }
};

module.exports = userModel;
