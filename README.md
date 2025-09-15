# Home Dashboard

A beautiful, responsive home dashboard built with Vue.js featuring weather, task management, and shopping list cards.

## Features

- **Weather Card**: Current weather and 2-day forecast with clothing recommendations
- **Task List Card**: Add, complete, and manage your daily tasks
- **Shopping List Card**: Manage your shopping list with Google Keep integration
- **Responsive Design**: Works perfectly on desktop and mobile devices
- **Card Expansion**: Tap any card to view detailed information

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure API Keys

1. **Weather Data (OpenWeatherMap)**:
   - Go to [OpenWeatherMap API](https://openweathermap.org/api)
   - Sign up for a free account
   - Get your API key
   - Open `src/client/config/api.js`
   - Replace `your_openweathermap_api_key_here` with your actual API key

2. **Google Keep Integration (Optional)**:
   - Go to [Google Cloud Console](https://console.developers.google.com/)
   - Create a new project or select existing
   - Enable Google Keep API
   - Create OAuth 2.0 credentials
   - Replace `your_google_client_id_here` with your actual client ID

### 3. Run the Application

```bash
# Development mode
npm run dev

# Production mode
npm run build
npm start
```

The application will be available at `http://localhost:3000`

## Project Structure

```
src/
├── client/
│   ├── components/
│   │   ├── WeatherCard.vue      # Weather information and forecasts
│   │   ├── TaskListCard.vue     # Task management
│   │   └── ShoppingListCard.vue # Shopping list with Google Keep sync
│   ├── config/
│   │   └── api.js              # API configuration
│   ├── assets/
│   │   └── styles.css          # Global styles
│   ├── App.vue                 # Main application component
│   └── main.js                 # Application entry point
└── server/
    └── main.js                 # Express server
```

## Features Details

### Weather Card
- **Summary View**: Current temperature and tomorrow's forecast
- **Detailed View**: 2-day forecast, humidity, wind speed, and clothing recommendations
- **Smart Recommendations**: Clothing suggestions based on temperature, precipitation, and wind
- **Location-based**: Uses your current location for accurate weather data

### Task List Card
- **Summary View**: Progress bar and recent tasks
- **Detailed View**: Full task management with filtering
- **Features**: Add, complete, delete, and filter tasks
- **Statistics**: Track completion progress

### Shopping List Card
- **Summary View**: Item count and recent items
- **Detailed View**: Full shopping list management
- **Google Keep Integration**: Sync with your "shopping list" note
- **Features**: Add, complete, edit, and delete items

## Customization

### Adding New Cards
1. Create a new component in `src/client/components/`
2. Import and add it to `App.vue`
3. Follow the same pattern as existing cards

### Styling
- Global styles are in `src/client/assets/styles.css`
- Each component has its own scoped styles
- Uses CSS Grid for responsive layout
- Modern gradient backgrounds and smooth animations

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## License

MIT License - feel free to use this project for personal or commercial purposes.
