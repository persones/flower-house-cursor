<template>
  <div class="card" :class="{ 'expanded': isExpanded }" @click="handleCardClick">
    <div class="card-header">
      <div class="card-icon">🌤️</div>
      <h3>Weather</h3>
      <button v-if="isExpanded" class="close-btn" @click.stop="$emit('collapse')">×</button>
    </div>
    
    <div class="card-content">
      <div v-if="!isExpanded" class="summary-view">
        <div v-if="loading" class="loading">Loading weather...</div>
        <div v-else-if="weatherData" class="weather-summary">
          <div class="current-weather">
            <div class="temperature">{{ Math.round(weatherData.current.temp) }}°</div>
            <div class="description">{{ weatherData.current.weather[0].description }}</div>
          </div>
          <div class="forecast-preview">
            <div class="forecast-item">
              <span>Tomorrow</span>
              <span>{{ Math.round(weatherData.forecast[0].temp.max) }}° / {{ Math.round(weatherData.forecast[0].temp.min) }}°</span>
            </div>
          </div>
        </div>
        <div v-else class="error">Unable to load weather data</div>
      </div>
      
      <div v-else class="detailed-view">
        <div v-if="loading" class="loading">Loading weather...</div>
        <div v-else-if="weatherData" class="weather-details">
          <div class="current-weather-detail">
            <h4>Current Weather</h4>
            <div class="weather-main">
              <div class="temp-large">{{ Math.round(weatherData.current.temp) }}°</div>
              <div class="weather-info">
                <div class="description">{{ weatherData.current.weather[0].description }}</div>
                <div class="feels-like">Feels like {{ Math.round(weatherData.current.feels_like) }}°</div>
                <div class="humidity">Humidity: {{ weatherData.current.humidity }}%</div>
              </div>
            </div>
          </div>
          
          <div class="forecast-section">
            <h4>2-Day Forecast</h4>
            <div class="forecast-list">
              <div v-for="(day, index) in weatherData.forecast" :key="index" class="forecast-day">
                <div class="day-name">{{ getDayName(index) }}</div>
                <div class="day-weather">
                  <div class="day-temp">
                    <span class="max-temp">{{ Math.round(day.temp.max) }}°</span>
                    <span class="min-temp">{{ Math.round(day.temp.min) }}°</span>
                  </div>
                  <div class="day-precipitation">
                    <span>💧 {{ Math.round(day.pop * 100) }}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="clothing-recommendations">
            <h4>Clothing Recommendations</h4>
            <div class="clothing-list">
              <div v-for="item in clothingRecommendations" :key="item" class="clothing-item">
                {{ item }}
              </div>
            </div>
          </div>
        </div>
        <div v-else class="error">Unable to load weather data</div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { API_CONFIG, WEATHER_ENDPOINTS } from '../config/api.js'

export default {
  name: 'WeatherCard',
  props: {
    isExpanded: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      weatherData: null,
      loading: true,
      error: null
    }
  },
  computed: {
    clothingRecommendations() {
      if (!this.weatherData) return []
      
      const current = this.weatherData.current
      const forecast = this.weatherData.forecast[0]
      const recommendations = []
      
      // Temperature-based recommendations
      const avgTemp = (current.temp + forecast.temp.max + forecast.temp.min) / 3
      
      if (avgTemp < 0) {
        recommendations.push('Heavy winter coat', 'Warm gloves', 'Winter boots', 'Thermal underwear')
      } else if (avgTemp < 10) {
        recommendations.push('Winter jacket', 'Warm sweater', 'Long pants', 'Closed shoes')
      } else if (avgTemp < 20) {
        recommendations.push('Light jacket', 'Long sleeves', 'Jeans or trousers', 'Sneakers')
      } else if (avgTemp < 30) {
        recommendations.push('T-shirt', 'Shorts or light pants', 'Sneakers or sandals', 'Light cardigan')
      } else {
        recommendations.push('Tank top or t-shirt', 'Shorts', 'Sandals', 'Sun hat')
      }
      
      // Precipitation-based recommendations
      if (forecast.pop > 0.3) {
        recommendations.push('Umbrella', 'Waterproof jacket', 'Waterproof shoes')
      }
      
      // Wind-based recommendations
      if (current.wind_speed > 15) {
        recommendations.push('Windbreaker', 'Secure hat')
      }
      
      return recommendations.slice(0, 6) // Limit to 6 items
    }
  },
  async mounted() {
    await this.fetchWeatherData()
  },
  methods: {
    handleCardClick() {
      if (!this.isExpanded) {
        this.$emit('expand')
      }
    },
    async fetchWeatherData() {
      try {
        this.loading = true
        
        // Get user's location
        const position = await this.getCurrentPosition()
        const { latitude, longitude } = position.coords
        
        // For demo purposes, using a fallback location if geolocation fails
        const lat = latitude || API_CONFIG.DEFAULT_LOCATION.lat
        const lon = longitude || API_CONFIG.DEFAULT_LOCATION.lon
        
        // Using OpenWeatherMap API
        try {
          const API_KEY = API_CONFIG.OPENWEATHER_API_KEY
          
          // Check if API key is configured
          if (API_KEY === 'your_openweathermap_api_key_here') {
            throw new Error('API key not configured')
          }
          
          // Fetch current weather and 5-day forecast
          const [currentResponse, forecastResponse] = await Promise.all([
            axios.get(`${WEATHER_ENDPOINTS.CURRENT}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`),
            axios.get(`${WEATHER_ENDPOINTS.FORECAST}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`)
          ])
          
          this.weatherData = {
            current: {
              temp: currentResponse.data.main.temp,
              feels_like: currentResponse.data.main.feels_like,
              humidity: currentResponse.data.main.humidity,
              wind_speed: currentResponse.data.wind.speed,
              weather: currentResponse.data.weather
            },
            forecast: this.processForecastData(forecastResponse.data.list)
          }
        } catch (apiError) {
          console.warn('Weather API not available, using demo data:', apiError)
          // Fallback to demo data if API fails
          this.weatherData = this.getDemoWeatherData()
        }
      } catch (error) {
        this.error = error.message
        console.error('Error fetching weather data:', error)
        // Fallback to demo data
        this.weatherData = this.getDemoWeatherData()
      } finally {
        this.loading = false
      }
    },
    
    getCurrentPosition() {
      return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
          reject(new Error('Geolocation is not supported by this browser'))
          return
        }
        
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          timeout: 10000,
          enableHighAccuracy: true
        })
      })
    },
    
    processForecastData(forecastList) {
      // Group forecast by day and get min/max temps
      const dailyForecast = {}
      
      forecastList.forEach(item => {
        const date = new Date(item.dt * 1000).toDateString()
        if (!dailyForecast[date]) {
          dailyForecast[date] = {
            temp: { max: item.main.temp_max, min: item.main.temp_min },
            pop: item.pop,
            weather: item.weather
          }
        } else {
          dailyForecast[date].temp.max = Math.max(dailyForecast[date].temp.max, item.main.temp_max)
          dailyForecast[date].temp.min = Math.min(dailyForecast[date].temp.min, item.main.temp_min)
          dailyForecast[date].pop = Math.max(dailyForecast[date].pop, item.pop)
        }
      })
      
      return Object.values(dailyForecast).slice(0, 2) // Return next 2 days
    },
    
    getDemoWeatherData() {
      return {
        current: {
          temp: 22,
          feels_like: 24,
          humidity: 65,
          wind_speed: 12,
          weather: [{ description: 'Partly cloudy' }]
        },
        forecast: [
          {
            temp: { max: 25, min: 18 },
            pop: 0.2,
            weather: [{ description: 'Sunny' }]
          },
          {
            temp: { max: 23, min: 16 },
            pop: 0.4,
            weather: [{ description: 'Light rain' }]
          }
        ]
      }
    },
    getDayName(index) {
      const days = ['Today', 'Tomorrow']
      return days[index] || `Day ${index + 1}`
    }
  }
}
</script>

<style scoped>
.card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
  min-height: 200px;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
}

.card.expanded {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 90vw;
  max-width: 800px;
  height: 80vh;
  z-index: 1000;
  cursor: default;
}

.card-header {
  display: flex;
  align-items: center;
  padding: 20px;
  background: linear-gradient(135deg, #74b9ff, #0984e3);
  color: white;
  position: relative;
}

.card-icon {
  font-size: 24px;
  margin-right: 12px;
}

.card-header h3 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 500;
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 20px;
  background: none;
  border: none;
  color: white;
  font-size: 24px;
  cursor: pointer;
  padding: 5px;
  line-height: 1;
}

.card-content {
  padding: 20px;
  height: calc(100% - 80px);
  overflow-y: auto;
}

.summary-view {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.current-weather {
  text-align: center;
}

.temperature {
  font-size: 3rem;
  font-weight: 300;
  color: #2d3436;
  margin-bottom: 5px;
}

.description {
  font-size: 1.1rem;
  color: #636e72;
  text-transform: capitalize;
}

.forecast-preview {
  border-top: 1px solid #ddd;
  padding-top: 15px;
}

.forecast-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.forecast-item span:first-child {
  color: #636e72;
}

.forecast-item span:last-child {
  font-weight: 500;
  color: #2d3436;
}

.detailed-view {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.weather-details h4 {
  margin: 0 0 15px 0;
  color: #2d3436;
  font-size: 1.3rem;
  font-weight: 500;
}

.weather-main {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.temp-large {
  font-size: 4rem;
  font-weight: 300;
  color: #2d3436;
}

.weather-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.weather-info .description {
  font-size: 1.2rem;
  text-transform: capitalize;
}

.feels-like, .humidity {
  color: #636e72;
  font-size: 0.95rem;
}

.forecast-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.forecast-day {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
}

.day-name {
  font-weight: 500;
  color: #2d3436;
}

.day-weather {
  display: flex;
  align-items: center;
  gap: 15px;
}

.day-temp {
  display: flex;
  gap: 8px;
}

.max-temp {
  font-weight: 600;
  color: #2d3436;
}

.min-temp {
  color: #636e72;
}

.day-precipitation {
  font-size: 0.9rem;
  color: #0984e3;
}

.clothing-recommendations {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
}

.clothing-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
  margin-top: 15px;
}

.clothing-item {
  background: white;
  padding: 10px 15px;
  border-radius: 6px;
  font-size: 0.9rem;
  color: #2d3436;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.loading, .error {
  text-align: center;
  padding: 40px 20px;
  color: #636e72;
}

.error {
  color: #e17055;
}

@media (max-width: 768px) {
  .card.expanded {
    width: 95vw;
    height: 85vh;
  }
  
  .weather-main {
    flex-direction: column;
    text-align: center;
  }
  
  .clothing-list {
    grid-template-columns: 1fr;
  }
}
</style>
