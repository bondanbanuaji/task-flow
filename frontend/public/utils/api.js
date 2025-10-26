const API_BASE_URL = typeof window !== 'undefined' && window.BACKEND_URL 
  ? window.BACKEND_URL 
  : 'http://localhost:3001/api';

// Function to make API requests without authentication
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const config = {
    headers,
    ...options,
  };

  try {
    console.log(`Sending request to ${url} with headers:`, headers);
    const response = await fetch(url, config);
    console.log(`API Response for ${url}:`, response.status);
    
    // If the response is not ok, throw an error with the message
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = errorData.error || `API request failed: ${response.status}`;
      console.error(`API Error: ${errorMessage} at ${url}`);
      throw new Error(errorMessage);
    }
    
    return response;
  } catch (error) {
    console.error(`Network error when calling ${url}:`, error);
    throw error;
  }
}



// Tasks API functions
export const tasksAPI = {
  async getAll() {
    console.log('Fetching all tasks');
    const response = await apiRequest('/tasks');
    const data = await response.json();
    console.log('Fetched tasks:', data);
    return data;
  },

  async create(title, description = null, priority = 'medium', due_date = null) {
    console.log('Creating task:', { title, description, priority, due_date });
    const response = await apiRequest('/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        title,
        description,
        priority,
        due_date
      }),
    });
    const data = await response.json();
    console.log('Created task:', data);
    return data;
  },

  async update(id, updates) {
    const response = await apiRequest(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    return response.json();
  },

  async delete(id) {
    const response = await apiRequest(`/tasks/${id}`, {
      method: 'DELETE',
    });
    return response;
  }
};
