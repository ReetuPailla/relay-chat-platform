import { create } from 'zustand'
import api from '@/api/axiosClient'

export const useContactStore = create((set) => ({
  contacts: [],
  loading:  false,

  fetchContacts: async () => {
    set({ loading: true })
    try {
      const { data } = await api.get('/api/users/contacts')
      set({ contacts: data, loading: false })
    } catch (e) {
      console.error('fetchContacts', e)
      set({ loading: false })
    }
  },

  addContact: async (contactId) => {
    await api.post('/api/users/contacts', { contactId })
  },
}))
