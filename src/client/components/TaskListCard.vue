<template>
  <div class="card" :class="{ 'expanded': isExpanded }" @click="handleCardClick">
    <div class="card-header">
      <div class="card-icon">✅</div>
      <h3>Tasks</h3>
      <button v-if="isExpanded" class="close-btn" @click.stop="$emit('collapse')">×</button>
    </div>
    
    <div class="card-content">
      <div v-if="!isExpanded" class="summary-view">
        <div class="task-summary">
          <div class="task-count">
            <span class="completed">{{ completedTasks }}</span>
            <span class="separator">/</span>
            <span class="total">{{ tasks.length }}</span>
            <span class="label">tasks completed</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: progressPercentage + '%' }"></div>
          </div>
        </div>
        <div class="recent-tasks">
          <div v-for="task in recentTasks" :key="task.id" class="task-item">
            <span class="task-checkbox" :class="{ 'checked': task.completed }">
              {{ task.completed ? '✓' : '○' }}
            </span>
            <span class="task-text" :class="{ 'completed': task.completed }">{{ task.text }}</span>
          </div>
        </div>
      </div>
      
      <div v-else class="detailed-view">
        <div class="task-input-section">
          <div class="input-group">
            <input 
              v-model="newTaskText" 
              @keyup.enter="addTask"
              placeholder="Add a new task..."
              class="task-input"
            />
            <button @click="addTask" class="add-btn" :disabled="!newTaskText.trim()">
              Add
            </button>
          </div>
        </div>
        
        <div class="task-filters">
          <button 
            v-for="filter in filters" 
            :key="filter.key"
            @click="currentFilter = filter.key"
            class="filter-btn"
            :class="{ 'active': currentFilter === filter.key }"
          >
            {{ filter.label }}
          </button>
        </div>
        
        <div class="task-list">
          <div v-if="filteredTasks.length === 0" class="empty-state">
            <div class="empty-icon">📝</div>
            <p>No tasks found</p>
          </div>
          <div v-else>
            <div v-for="task in filteredTasks" :key="task.id" class="task-item-detailed">
              <div class="task-main">
                <button 
                  @click="toggleTask(task.id)"
                  class="task-checkbox-detailed"
                  :class="{ 'checked': task.completed }"
                >
                  {{ task.completed ? '✓' : '○' }}
                </button>
                <span class="task-text-detailed" :class="{ 'completed': task.completed }">
                  {{ task.text }}
                </span>
              </div>
              <div class="task-actions">
                <button @click="deleteTask(task.id)" class="delete-btn">🗑️</button>
              </div>
            </div>
          </div>
        </div>
        
        <div class="task-stats">
          <div class="stat-item">
            <span class="stat-number">{{ completedTasks }}</span>
            <span class="stat-label">Completed</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">{{ pendingTasks }}</span>
            <span class="stat-label">Pending</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">{{ Math.round(progressPercentage) }}%</span>
            <span class="stat-label">Progress</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TaskListCard',
  props: {
    isExpanded: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      tasks: [
        { id: 1, text: 'Buy groceries', completed: false, createdAt: new Date() },
        { id: 2, text: 'Call mom', completed: true, createdAt: new Date() },
        { id: 3, text: 'Finish project report', completed: false, createdAt: new Date() },
        { id: 4, text: 'Schedule dentist appointment', completed: false, createdAt: new Date() },
        { id: 5, text: 'Exercise for 30 minutes', completed: true, createdAt: new Date() }
      ],
      newTaskText: '',
      currentFilter: 'all',
      filters: [
        { key: 'all', label: 'All' },
        { key: 'pending', label: 'Pending' },
        { key: 'completed', label: 'Completed' }
      ]
    }
  },
  computed: {
    completedTasks() {
      return this.tasks.filter(task => task.completed).length
    },
    pendingTasks() {
      return this.tasks.filter(task => !task.completed).length
    },
    progressPercentage() {
      if (this.tasks.length === 0) return 0
      return (this.completedTasks / this.tasks.length) * 100
    },
    recentTasks() {
      return this.tasks.slice(0, 3)
    },
    filteredTasks() {
      switch (this.currentFilter) {
        case 'completed':
          return this.tasks.filter(task => task.completed)
        case 'pending':
          return this.tasks.filter(task => !task.completed)
        default:
          return this.tasks
      }
    }
  },
  methods: {
    handleCardClick() {
      if (!this.isExpanded) {
        this.$emit('expand')
      }
    },
    addTask() {
      if (this.newTaskText.trim()) {
        const newTask = {
          id: Date.now(),
          text: this.newTaskText.trim(),
          completed: false,
          createdAt: new Date()
        }
        this.tasks.unshift(newTask)
        this.newTaskText = ''
      }
    },
    toggleTask(taskId) {
      const task = this.tasks.find(t => t.id === taskId)
      if (task) {
        task.completed = !task.completed
      }
    },
    deleteTask(taskId) {
      const index = this.tasks.findIndex(t => t.id === taskId)
      if (index > -1) {
        this.tasks.splice(index, 1)
      }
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
  max-width: 600px;
  height: 80vh;
  z-index: 1000;
  cursor: default;
}

.card-header {
  display: flex;
  align-items: center;
  padding: 20px;
  background: linear-gradient(135deg, #00b894, #00a085);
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
  display: flex;
  flex-direction: column;
}

.summary-view {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.task-summary {
  text-align: center;
}

.task-count {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  margin-bottom: 15px;
  font-size: 1.2rem;
}

.completed {
  color: #00b894;
  font-weight: 600;
  font-size: 2rem;
}

.separator {
  color: #636e72;
  font-size: 1.5rem;
}

.total {
  color: #2d3436;
  font-weight: 600;
  font-size: 2rem;
}

.label {
  color: #636e72;
  font-size: 1rem;
  margin-left: 10px;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #00b894, #00a085);
  transition: width 0.3s ease;
}

.recent-tasks {
  border-top: 1px solid #ddd;
  padding-top: 15px;
}

.task-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
}

.task-checkbox {
  font-size: 18px;
  color: #ddd;
  transition: color 0.2s ease;
}

.task-checkbox.checked {
  color: #00b894;
}

.task-text {
  color: #2d3436;
  transition: all 0.2s ease;
}

.task-text.completed {
  text-decoration: line-through;
  color: #636e72;
}

.detailed-view {
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 1;
}

.task-input-section {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 8px;
}

.input-group {
  display: flex;
  gap: 10px;
}

.task-input {
  flex: 1;
  padding: 12px 15px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 1rem;
  outline: none;
  transition: border-color 0.2s ease;
}

.task-input:focus {
  border-color: #00b894;
}

.add-btn {
  padding: 12px 20px;
  background: #00b894;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.2s ease;
}

.add-btn:hover:not(:disabled) {
  background: #00a085;
}

.add-btn:disabled {
  background: #ddd;
  cursor: not-allowed;
}

.task-filters {
  display: flex;
  gap: 10px;
}

.filter-btn {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 20px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s ease;
}

.filter-btn:hover {
  background: #f8f9fa;
}

.filter-btn.active {
  background: #00b894;
  color: white;
  border-color: #00b894;
}

.task-list {
  flex: 1;
  overflow-y: auto;
  min-height: 200px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #636e72;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 15px;
}

.task-item-detailed {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
  margin-bottom: 10px;
}

.task-main {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.task-checkbox-detailed {
  font-size: 20px;
  color: #ddd;
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.2s ease;
  padding: 5px;
}

.task-checkbox-detailed:hover {
  color: #00b894;
}

.task-checkbox-detailed.checked {
  color: #00b894;
}

.task-text-detailed {
  color: #2d3436;
  font-size: 1rem;
  transition: all 0.2s ease;
}

.task-text-detailed.completed {
  text-decoration: line-through;
  color: #636e72;
}

.task-actions {
  display: flex;
  gap: 10px;
}

.delete-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 16px;
  padding: 5px;
  border-radius: 4px;
  transition: background 0.2s ease;
}

.delete-btn:hover {
  background: #ffe6e6;
}

.task-stats {
  display: flex;
  justify-content: space-around;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  margin-top: auto;
}

.stat-item {
  text-align: center;
}

.stat-number {
  display: block;
  font-size: 1.5rem;
  font-weight: 600;
  color: #2d3436;
}

.stat-label {
  font-size: 0.9rem;
  color: #636e72;
}

@media (max-width: 768px) {
  .card.expanded {
    width: 95vw;
    height: 85vh;
  }
  
  .task-count {
    flex-direction: column;
    gap: 5px;
  }
  
  .label {
    margin-left: 0;
  }
  
  .input-group {
    flex-direction: column;
  }
  
  .task-filters {
    flex-wrap: wrap;
  }
}
</style>
