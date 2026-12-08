// Mirrors the rules in DepartmentRequest.java so mistakes are caught before the round trip.
// The server still validates everything again.

export const NAME_MAX = 50
export const CAPACITY_MAX = 10000
const NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 &,.'()-]*$/

export function validateDepartment({ name, capacity }, currentEmployees = 0) {
  const errors = {}
  const n = name.trim().replace(/\s+/g, ' ')

  if (!n) errors.name = 'Department name is required'
  else if (n.length > NAME_MAX) errors.name = `Department name must be at most ${NAME_MAX} characters`
  else if (!NAME_PATTERN.test(n))
    errors.name = "Start with a letter or digit. Use only letters, digits, spaces and & , . ' ( ) -"

  const c = String(capacity).trim()
  if (c === '') errors.capacity = 'Capacity is required'
  else if (!/^\d+$/.test(c)) errors.capacity = 'Capacity must be a whole number'
  else {
    const v = Number(c)
    if (v < 1) errors.capacity = 'Capacity must be at least 1'
    else if (v > CAPACITY_MAX) errors.capacity = `Capacity must be at most ${CAPACITY_MAX}`
    else if (v < currentEmployees)
      errors.capacity = `Capacity cannot be lower than the ${currentEmployees} employee(s) already in this department`
  }
  return errors
}
