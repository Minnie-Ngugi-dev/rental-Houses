import jwt from 'jsonwebtoken'

export const generateToken = (userId, role) =>
  jwt.sign({ userId, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '15m' })

export const generateResetToken = () => {
  const token = Math.random().toString(36).slice(2) + Date.now().toString(36)
  const hashed = Buffer.from(token).toString('base64')
  return { raw: token, hashed }
}
