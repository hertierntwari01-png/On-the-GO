// In-memory user storage (simple array)
// In production, this would be a database
export const usersStore = []

// Find user by email
export const findUserByEmail = (email) => {
  return usersStore.find(user => user.email === email)
}

// Find user by ID
export const findUserById = (id) => {
  return usersStore.find(user => user.id === id)
}

// Add user to store
export const addUser = (user) => {
  usersStore.push(user)
  return user
}

// Update user
export const updateUser = (id, updates) => {
  const user = findUserById(id)
  if (user) {
    Object.assign(user, updates)
  }
  return user
}

// Get all users (for debugging only)
export const getAllUsers = () => {
  return usersStore
}
