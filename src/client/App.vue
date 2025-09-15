<template>
  <div class="home-dashboard">
    <header class="dashboard-header">
      <h1>Home Dashboard</h1>
      <p class="date">{{ currentDate }}</p>
    </header>
    
    <div class="cards-container">
      <WeatherCard 
        :is-expanded="expandedCard === 'weather'"
        @expand="expandCard('weather')"
        @collapse="collapseCard"
      />
      
      <TaskListCard 
        :is-expanded="expandedCard === 'tasks'"
        @expand="expandCard('tasks')"
        @collapse="collapseCard"
      />
      
      <ShoppingListCard 
        :is-expanded="expandedCard === 'shopping'"
        @expand="expandCard('shopping')"
        @collapse="collapseCard"
      />
    </div>
  </div>
</template>

<script>
import WeatherCard from './components/WeatherCard.vue'
import TaskListCard from './components/TaskListCard.vue'
import ShoppingListCard from './components/ShoppingListCard.vue'

export default {
  name: 'App',
  components: {
    WeatherCard,
    TaskListCard,
    ShoppingListCard
  },
  data() {
    return {
      expandedCard: null
    }
  },
  computed: {
    currentDate() {
      return new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    }
  },
  methods: {
    expandCard(cardType) {
      this.expandedCard = cardType
    },
    collapseCard() {
      this.expandedCard = null
    }
  }
}
</script>

<style scoped>
.home-dashboard {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  font-family: 'Noto Sans', sans-serif;
}

.dashboard-header {
  text-align: center;
  margin-bottom: 30px;
  color: white;
}

.dashboard-header h1 {
  font-size: 2.5rem;
  margin: 0 0 10px 0;
  font-weight: 300;
}

.date {
  font-size: 1.1rem;
  margin: 0;
  opacity: 0.9;
}

.cards-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

@media (max-width: 768px) {
  .cards-container {
    grid-template-columns: 1fr;
  }
  
  .home-dashboard {
    padding: 15px;
  }
  
  .dashboard-header h1 {
    font-size: 2rem;
  }
}
</style>