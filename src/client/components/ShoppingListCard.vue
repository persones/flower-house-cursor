<template>
  <div class="card" :class="{ 'expanded': isExpanded }" @click="handleCardClick">
    <div class="card-header">
      <div class="card-icon">🛒</div>
      <h3>Shopping List</h3>
      <button v-if="isExpanded" class="close-btn" @click.stop="$emit('collapse')">×</button>
    </div>
    
    <div class="card-content">
      <div v-if="!isExpanded" class="summary-view">
        <div class="shopping-summary">
          <div class="item-count">
            <span class="total-items">{{ totalItems }}</span>
            <span class="label">items on list</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: completionPercentage + '%' }"></div>
          </div>
        </div>
        <div class="recent-items">
          <div v-for="item in recentItems" :key="item.id" class="item-preview">
            <span class="item-checkbox" :class="{ 'checked': item.completed }">
              {{ item.completed ? '✓' : '○' }}
            </span>
            <span class="item-text" :class="{ 'completed': item.completed }">{{ item.name }}</span>
          </div>
        </div>
        <div v-if="!isGoogleKeepConnected" class="connection-notice">
          <div class="notice-icon">🔗</div>
          <div class="notice-text">
            <strong>Connect to Google Keep</strong>
            <p>Sync with your "shopping list" note</p>
          </div>
        </div>
      </div>
      
      <div v-else class="detailed-view">
        <div class="connection-section" v-if="!isGoogleKeepConnected">
          <div class="connection-card">
            <div class="connection-icon">📝</div>
            <h4>Google Keep Integration</h4>
            <p>Connect to your Google Keep "shopping list" note to automatically sync items.</p>
            <button @click="connectGoogleKeep" class="connect-btn" :disabled="isConnecting">
              {{ isConnecting ? 'Connecting...' : 'Connect to Google Keep' }}
            </button>
          </div>
        </div>
        
        <div v-else class="shopping-details">
          <div class="list-controls">
            <div class="input-group">
              <input 
                v-model="newItemName" 
                @keyup.enter="addItem"
                placeholder="Add item to shopping list..."
                class="item-input"
              />
              <button @click="addItem" class="add-btn" :disabled="!newItemName.trim()">
                Add
              </button>
            </div>
            <div class="sync-status">
              <span class="sync-indicator" :class="{ 'synced': lastSyncTime }">
                {{ lastSyncTime ? `Synced ${lastSyncTime}` : 'Not synced' }}
              </span>
              <button @click="syncWithGoogleKeep" class="sync-btn" :disabled="isSyncing">
                {{ isSyncing ? 'Syncing...' : 'Sync' }}
              </button>
            </div>
          </div>
          
          <div class="list-filters">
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
          
          <div class="shopping-list">
            <div v-if="filteredItems.length === 0" class="empty-state">
              <div class="empty-icon">🛒</div>
              <p>No items in your shopping list</p>
            </div>
            <div v-else>
              <div v-for="item in filteredItems" :key="item.id" class="shopping-item">
                <div class="item-main">
                  <button 
                    @click="toggleItem(item.id)"
                    class="item-checkbox"
                    :class="{ 'checked': item.completed }"
                  >
                    {{ item.completed ? '✓' : '○' }}
                  </button>
                  <span class="item-text" :class="{ 'completed': item.completed }">
                    {{ item.name }}
                  </span>
                  <span v-if="item.quantity" class="item-quantity">{{ item.quantity }}</span>
                </div>
                <div class="item-actions">
                  <button @click="editItem(item)" class="edit-btn">✏️</button>
                  <button @click="deleteItem(item.id)" class="delete-btn">🗑️</button>
                </div>
              </div>
            </div>
          </div>
          
          <div class="list-stats">
            <div class="stat-item">
              <span class="stat-number">{{ totalItems }}</span>
              <span class="stat-label">Total Items</span>
            </div>
            <div class="stat-item">
              <span class="stat-number">{{ completedItems }}</span>
              <span class="stat-label">Completed</span>
            </div>
            <div class="stat-item">
              <span class="stat-number">{{ Math.round(completionPercentage) }}%</span>
              <span class="stat-label">Progress</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ShoppingListCard',
  props: {
    isExpanded: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      items: [
        { id: 1, name: 'Milk', completed: false, quantity: '1 gallon', createdAt: new Date() },
        { id: 2, name: 'Bread', completed: true, quantity: '2 loaves', createdAt: new Date() },
        { id: 3, name: 'Eggs', completed: false, quantity: '1 dozen', createdAt: new Date() },
        { id: 4, name: 'Bananas', completed: false, quantity: '1 bunch', createdAt: new Date() },
        { id: 5, name: 'Chicken breast', completed: false, quantity: '2 lbs', createdAt: new Date() }
      ],
      newItemName: '',
      currentFilter: 'all',
      filters: [
        { key: 'all', label: 'All' },
        { key: 'pending', label: 'Pending' },
        { key: 'completed', label: 'Completed' }
      ],
      isGoogleKeepConnected: false, // In real app, this would be determined by auth state
      isConnecting: false,
      isSyncing: false,
      lastSyncTime: null
    }
  },
  computed: {
    totalItems() {
      return this.items.length
    },
    completedItems() {
      return this.items.filter(item => item.completed).length
    },
    completionPercentage() {
      if (this.items.length === 0) return 0
      return (this.completedItems / this.items.length) * 100
    },
    recentItems() {
      return this.items.slice(0, 3)
    },
    filteredItems() {
      switch (this.currentFilter) {
        case 'completed':
          return this.items.filter(item => item.completed)
        case 'pending':
          return this.items.filter(item => !item.completed)
        default:
          return this.items
      }
    }
  },
  methods: {
    handleCardClick() {
      if (!this.isExpanded) {
        this.$emit('expand')
      }
    },
    addItem() {
      if (this.newItemName.trim()) {
        const newItem = {
          id: Date.now(),
          name: this.newItemName.trim(),
          completed: false,
          quantity: '',
          createdAt: new Date()
        }
        this.items.unshift(newItem)
        this.newItemName = ''
        this.syncWithGoogleKeep()
      }
    },
    toggleItem(itemId) {
      const item = this.items.find(i => i.id === itemId)
      if (item) {
        item.completed = !item.completed
        this.syncWithGoogleKeep()
      }
    },
    editItem(item) {
      const newName = prompt('Edit item name:', item.name)
      if (newName && newName.trim() && newName !== item.name) {
        item.name = newName.trim()
        this.syncWithGoogleKeep()
      }
    },
    deleteItem(itemId) {
      if (confirm('Are you sure you want to delete this item?')) {
        const index = this.items.findIndex(i => i.id === itemId)
        if (index > -1) {
          this.items.splice(index, 1)
          this.syncWithGoogleKeep()
        }
      }
    },
    async connectGoogleKeep() {
      this.isConnecting = true
      try {
        // Simulate Google Keep API connection
        await new Promise(resolve => setTimeout(resolve, 2000))
        this.isGoogleKeepConnected = true
        this.lastSyncTime = 'just now'
        // In a real app, you would:
        // 1. Redirect to Google OAuth
        // 2. Get access token
        // 3. Fetch the "shopping list" note
        // 4. Parse and populate items
      } catch (error) {
        console.error('Failed to connect to Google Keep:', error)
        alert('Failed to connect to Google Keep. Please try again.')
      } finally {
        this.isConnecting = false
      }
    },
    async syncWithGoogleKeep() {
      if (!this.isGoogleKeepConnected) return
      
      this.isSyncing = true
      try {
        // Simulate sync with Google Keep
        await new Promise(resolve => setTimeout(resolve, 1000))
        this.lastSyncTime = 'just now'
        // In a real app, you would:
        // 1. Convert items to Google Keep note format
        // 2. Update the note via Google Keep API
        // 3. Handle any conflicts or errors
      } catch (error) {
        console.error('Failed to sync with Google Keep:', error)
        alert('Failed to sync with Google Keep. Please try again.')
      } finally {
        this.isSyncing = false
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
  background: linear-gradient(135deg, #fd79a8, #e84393);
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

.shopping-summary {
  text-align: center;
}

.item-count {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  margin-bottom: 15px;
}

.total-items {
  font-size: 2.5rem;
  font-weight: 600;
  color: #e84393;
}

.label {
  color: #636e72;
  font-size: 1rem;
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
  background: linear-gradient(90deg, #fd79a8, #e84393);
  transition: width 0.3s ease;
}

.recent-items {
  border-top: 1px solid #ddd;
  padding-top: 15px;
}

.item-preview {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
}

.item-checkbox {
  font-size: 18px;
  color: #ddd;
  transition: color 0.2s ease;
}

.item-checkbox.checked {
  color: #e84393;
}

.item-text {
  color: #2d3436;
  transition: all 0.2s ease;
}

.item-text.completed {
  text-decoration: line-through;
  color: #636e72;
}

.connection-notice {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #fd79a8;
}

.notice-icon {
  font-size: 24px;
}

.notice-text strong {
  color: #2d3436;
  display: block;
  margin-bottom: 5px;
}

.notice-text p {
  margin: 0;
  color: #636e72;
  font-size: 0.9rem;
}

.detailed-view {
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 1;
}

.connection-section {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
}

.connection-card {
  text-align: center;
  padding: 40px;
  background: #f8f9fa;
  border-radius: 12px;
  max-width: 400px;
}

.connection-icon {
  font-size: 4rem;
  margin-bottom: 20px;
}

.connection-card h4 {
  margin: 0 0 15px 0;
  color: #2d3436;
  font-size: 1.5rem;
}

.connection-card p {
  margin: 0 0 25px 0;
  color: #636e72;
  line-height: 1.5;
}

.connect-btn {
  padding: 12px 24px;
  background: #e84393;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.2s ease;
}

.connect-btn:hover:not(:disabled) {
  background: #d63031;
}

.connect-btn:disabled {
  background: #ddd;
  cursor: not-allowed;
}

.shopping-details {
  display: flex;
  flex-direction: column;
  gap: 20px;
  flex: 1;
}

.list-controls {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 8px;
}

.input-group {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.item-input {
  flex: 1;
  padding: 12px 15px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 1rem;
  outline: none;
  transition: border-color 0.2s ease;
}

.item-input:focus {
  border-color: #e84393;
}

.add-btn {
  padding: 12px 20px;
  background: #e84393;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.2s ease;
}

.add-btn:hover:not(:disabled) {
  background: #d63031;
}

.add-btn:disabled {
  background: #ddd;
  cursor: not-allowed;
}

.sync-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sync-indicator {
  font-size: 0.9rem;
  color: #636e72;
}

.sync-indicator.synced {
  color: #00b894;
}

.sync-btn {
  padding: 6px 12px;
  background: #6c757d;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background 0.2s ease;
}

.sync-btn:hover:not(:disabled) {
  background: #5a6268;
}

.sync-btn:disabled {
  background: #ddd;
  cursor: not-allowed;
}

.list-filters {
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
  background: #e84393;
  color: white;
  border-color: #e84393;
}

.shopping-list {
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

.shopping-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
  margin-bottom: 10px;
}

.item-main {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.item-checkbox {
  font-size: 20px;
  color: #ddd;
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.2s ease;
  padding: 5px;
}

.item-checkbox:hover {
  color: #e84393;
}

.item-checkbox.checked {
  color: #e84393;
}

.item-text {
  color: #2d3436;
  font-size: 1rem;
  transition: all 0.2s ease;
}

.item-text.completed {
  text-decoration: line-through;
  color: #636e72;
}

.item-quantity {
  background: #e84393;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 500;
}

.item-actions {
  display: flex;
  gap: 10px;
}

.edit-btn, .delete-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 16px;
  padding: 5px;
  border-radius: 4px;
  transition: background 0.2s ease;
}

.edit-btn:hover {
  background: #e3f2fd;
}

.delete-btn:hover {
  background: #ffe6e6;
}

.list-stats {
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
  
  .input-group {
    flex-direction: column;
  }
  
  .list-filters {
    flex-wrap: wrap;
  }
  
  .sync-status {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }
}
</style>
