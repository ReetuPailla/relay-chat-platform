import { create } from 'zustand'

export const usePresenceStore = create((set) => ({
  presence: {},
  update: (userId, data) =>
    set((s) => ({ presence: { ...s.presence, [userId]: { ...s.presence[userId], ...data } } })),
  isOnline: (userId) => (s) => s.presence[userId]?.isOnline === true,
}))
