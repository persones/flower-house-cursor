// API Configuration
// Replace these with your actual API keys

export const API_CONFIG = {
  // OpenWeatherMap API - Get your free key at https://openweathermap.org/api
  OPENWEATHER_API_KEY: 'your_openweathermap_api_key_here',
  
  // Google Keep API - For shopping list integration
  // You'll need to set up Google OAuth and Keep API
  GOOGLE_CLIENT_ID: 'your_google_client_id_here',
  
  // Fallback coordinates (New York City)
  DEFAULT_LOCATION: {
    lat: 40.7128,
    lon: -74.0060
  }
}

// Weather API endpoints
export const WEATHER_ENDPOINTS = {
  CURRENT: 'https://api.openweathermap.org/data/2.5/weather',
  FORECAST: 'https://api.openweathermap.org/data/2.5/forecast'
}

// Instructions for setting up APIs:
// 
// 1. OpenWeatherMap (Weather data):
//    - Go to https://openweathermap.org/api
//    - Sign up for a free account
//    - Get your API key
//    - Replace 'your_openweathermap_api_key_here' with your actual key
//
// 2. Google Keep (Shopping list):
//    - Go to https://console.developers.google.com/
//    - Create a new project or select existing
//    - Enable Google Keep API
//    - Create OAuth 2.0 credentials
//    - Replace 'your_google_client_id_here' with your actual client ID
