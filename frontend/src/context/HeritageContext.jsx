import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const HeritageContext = createContext()

const API_URL = 'https://heritage-learning-hub-eu21.onrender.com/api/heritage'

// Get Admin authentication token
const getAuthConfig = () => {
  const token = localStorage.getItem('token')

  return {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
}

export function HeritageProvider({ children }) {
  const [topics, setTopics] = useState([])

  // Fetch heritage topics from MongoDB
  useEffect(() => {
    fetchTopics()
  }, [])

  async function fetchTopics() {
    try {
      const response = await axios.get(API_URL)
      setTopics(response.data)
    } catch (error) {
      console.error('Error fetching heritage topics:', error)
    }
  }

  // Add new heritage topic (Admin only)
  async function addTopic(topic) {
    try {
      const response = await axios.post(
        API_URL,
        topic,
        getAuthConfig()
      )

      setTopics((previousTopics) => [
        ...previousTopics,
        response.data
      ])

      return true
    } catch (error) {
      console.error('Error adding heritage topic:', error)
      alert(error.response?.data?.message || 'Failed to add heritage topic')
      return false
    }
  }

  // Update heritage topic (Admin only)
  async function updateTopic(updatedTopic) {
    try {
      const response = await axios.put(
        `${API_URL}/${updatedTopic._id}`,
        updatedTopic,
        getAuthConfig()
      )

      setTopics((previousTopics) =>
        previousTopics.map((topic) =>
          topic._id === response.data._id ? response.data : topic
        )
      )

      return true
    } catch (error) {
      console.error('Error updating heritage topic:', error)
      alert(error.response?.data?.message || 'Failed to update heritage topic')
      return false
    }
  }

  // Delete heritage topic (Admin only)
  async function deleteTopic(id) {
    try {
      await axios.delete(
        `${API_URL}/${id}`,
        getAuthConfig()
      )

      setTopics((previousTopics) =>
        previousTopics.filter((topic) => topic._id !== id)
      )

      return true
    } catch (error) {
      console.error('Error deleting heritage topic:', error)
      alert(error.response?.data?.message || 'Failed to delete heritage topic')
      return false
    }
  }

  return (
    <HeritageContext.Provider
      value={{ topics, addTopic, updateTopic, deleteTopic }}
    >
      {children}
    </HeritageContext.Provider>
  )
}

export function useHeritage() {
  return useContext(HeritageContext)
}