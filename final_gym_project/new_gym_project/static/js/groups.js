// Groups JavaScript
class GroupsManager {
    constructor() {
        this.groups = [];
        this.userGroups = [];
        this.init();
    }

    init() {
        this.loadGroups();
        this.loadUserGroups();
        this.setupEventListeners();
        this.updateGroupStats();
    }

    setupEventListeners() {
        const createGroupForm = document.getElementById('create-group-form');
        if (createGroupForm) {
            createGroupForm.addEventListener('submit', (e) => this.handleCreateGroup(e));
        }

        const groupFilter = document.getElementById('group-filter');
        if (groupFilter) {
            groupFilter.addEventListener('change', () => this.filterGroups());
        }
    }

    async loadGroups() {
        try {
            const response = await fetch('/api/groups');
            const data = await response.json();
            
            if (data.groups) {
                this.groups = data.groups;
                this.displayAvailableGroups(this.groups);
            } else {
                this.showError('available-groups', 'No groups available');
            }
        } catch (error) {
            console.error('Error loading groups:', error);
            this.showError('available-groups', 'Error loading groups');
        }
    }

    async loadUserGroups() {
        try {
            const response = await fetch('/api/user/groups');
            const data = await response.json();
            
            if (data.user_groups) {
                this.userGroups = data.user_groups;
                this.displayUserGroups(this.userGroups);
            } else {
                this.userGroups = [];
                this.displayUserGroups([]);
            }
        } catch (error) {
            console.error('Error loading user groups:', error);
            this.userGroups = [];
            this.displayUserGroups([]);
        }
    }

    displayAvailableGroups(groups) {
        const container = document.getElementById('available-groups');
        if (!container) return;

        if (groups.length === 0) {
            container.innerHTML = '<p class="text-gray-400 col-span-3">No groups available</p>';
            return;
        }

        container.innerHTML = '';
        groups.forEach(group => {
            container.appendChild(this.createGroupCard(group));
        });
    }

    createGroupCard(group) {
        const div = document.createElement('div');
        div.className = 'bg-gray-700 p-6 rounded-lg cursor-pointer hover:bg-gray-600 transition-all';
        
        const typeColors = {
            'beginner': 'text-green-400',
            'intermediate': 'text-yellow-400',
            'advanced': 'text-red-400',
            'weight_loss': 'text-blue-400',
            'strength': 'text-purple-400',
            'cardio': 'text-orange-400',
            'general': 'text-gray-400'
        };

        const activityColors = {
            'very_high': 'text-green-400',
            'high': 'text-blue-400',
            'medium': 'text-yellow-400',
            'low': 'text-gray-400'
        };

        div.innerHTML = `
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h3 class="text-xl font-bold ${typeColors[group.type] || 'text-gray-400'}">${group.name}</h3>
                    <div class="flex items-center space-x-2 mt-1">
                        <span class="${typeColors[group.type] || 'text-gray-300'} text-sm">${group.type.replace('_', ' ').charAt(0).toUpperCase() + group.type.slice(1)}</span>
                        <span class="text-xs text-gray-400">${group.privacy === 'private' ? 'Private' : 'Public'}</span>
                    </div>
                </div>
                <div class="text-right">
                    <div class="text-lg font-bold text-blue-400">${group.members}</div>
                    <div class="text-xs text-gray-400">members</div>
                </div>
            </div>
            
            <p class="text-sm text-gray-300 mb-4">${group.description}</p>
            
            <div class="space-y-2 mb-4">
                <div class="flex justify-between text-sm">
                    <span class="text-gray-400">Activity:</span>
                    <span class="${activityColors[group.activity_level] || 'text-gray-400'}">${group.activity_level.replace('_', ' ').charAt(0).toUpperCase() + group.activity_level.slice(1)}</span>
                </div>
                <div class="flex justify-between text-sm">
                    <span class="text-gray-400">Admin:</span>
                    <span>${group.admin}</span>
                </div>
            </div>
            
            <div class="mb-4">
                <div class="flex flex-wrap gap-1">
                    ${group.tags.map(tag => 
                        `<span class="bg-gray-600 px-2 py-1 rounded text-xs">${tag}</span>`
                    ).join('')}
                </div>
            </div>
            
            <div class="flex space-x-2">
                <button onclick="groupsManager.joinGroup(${group.id})" class="bg-green-600 hover:bg-green-700 px-3 py-1 rounded text-sm">
                    Join Group
                </button>
                <button onclick="groupsManager.viewGroupDetails(${group.id})" class="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm">
                    Details
                </button>
            </div>
        `;
        
        return div;
    }

    displayUserGroups(userGroups) {
        const container = document.getElementById('your-groups-list');
        if (!container) return;

        if (userGroups.length === 0) {
            container.innerHTML = '<p class="text-gray-400 col-span-2">No groups yet. Join one to get started!</p>';
            return;
        }

        container.innerHTML = '';
        userGroups.forEach(userGroup => {
            const group = this.groups.find(g => g.id === userGroup.group_id);
            if (group) {
                container.appendChild(this.createUserGroupElement(userGroup, group));
            }
        });
    }

    createUserGroupElement(userGroup, group) {
        const div = document.createElement('div');
        div.className = 'bg-gray-700 p-6 rounded-lg';
        
        div.innerHTML = `
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h3 class="text-xl font-bold text-green-400">${userGroup.group_name || group.name}</h3>
                    <div class="text-sm text-gray-400 mt-1">
                        Role: ${userGroup.role.charAt(0).toUpperCase() + userGroup.role.slice(1)}
                    </div>
                </div>
                <div class="flex items-center space-x-2">
                    ${userGroup.unread_messages > 0 ? `
                        <span class="bg-red-600 px-2 py-1 rounded text-xs">
                            ${userGroup.unread_messages} new
                        </span>
                    ` : ''}
                    <button onclick="groupsManager.viewGroupDetails(${userGroup.group_id})" class="text-blue-400 hover:text-blue-300">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                    </button>
                </div>
            </div>
            
            <p class="text-sm text-gray-300 mb-4">${userGroup.group_description || group.description}</p>
            
            <div class="flex justify-between text-sm mb-4">
                <span class="text-gray-400">Members:</span>
                <span>${userGroup.group_members || group.members}</span>
            </div>
            
            <div class="flex justify-between text-sm mb-4">
                <span class="text-gray-400">Joined:</span>
                <span>${new Date(userGroup.joined_date).toLocaleDateString()}</span>
            </div>
            
            <div class="flex space-x-2">
                <button onclick="groupsManager.openGroupChat(${userGroup.group_id})" class="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm">
                    Open Chat
                </button>
                <button onclick="groupsManager.leaveGroup(${userGroup.id})" class="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm">
                    Leave Group
                </button>
            </div>
        `;
        
        return div;
    }

    updateGroupStats() {
        const yourGroupsCount = this.userGroups.length;
        const groupActivities = this.userGroups.length * 5; // Simulated activity count
        const friendsOnline = Math.floor(Math.random() * 50) + 10; // Simulated online friends
        const groupRank = yourGroupsCount > 0 ? Math.floor(Math.random() * 100) + 1 : '--';

        document.getElementById('your-groups').textContent = yourGroupsCount;
        document.getElementById('group-activities').textContent = groupActivities;
        document.getElementById('friends-online').textContent = friendsOnline;
        document.getElementById('group-rank').textContent = groupRank;
    }

    filterGroups() {
        const filter = document.getElementById('group-filter').value;
        const filtered = filter ? this.groups.filter(g => g.type === filter) : this.groups;
        this.displayAvailableGroups(filtered);
    }

    async handleCreateGroup(e) {
        e.preventDefault();

        const nameEl = document.getElementById('group-name');
        const descEl = document.getElementById('group-description');
        const typeEl = document.getElementById('group-type');
        const privacyEl = document.getElementById('group-privacy');

        const groupData = {
            name: nameEl ? nameEl.value : null,
            description: descEl ? descEl.value : null,
            type: typeEl ? typeEl.value : null,
            privacy: privacyEl ? privacyEl.value : null
        };

        if (!groupData.name || !groupData.description || !groupData.type || !groupData.privacy) {
            showNotification('Please fill all group details', 'error');
            return;
        }
        
        try {
            const response = await fetch('/api/groups/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(groupData)
            });
            
            const data = await response.json();
            
            if (data.success) {
                showNotification(data.message, 'success');
                await this.loadGroups();
                await this.loadUserGroups();
                this.updateGroupStats();
                closeModal('create-group-modal');
                e.target.reset();
            } else {
                showNotification(data.message || 'Error creating group', 'error');
            }
        } catch (error) {
            console.error('Error creating group:', error);
            showNotification('Error creating group', 'error');
        }
    }

    async joinGroup(groupId) {
        const group = this.groups.find(g => g.id === groupId);
        if (!group) return;

        if (!confirm(`Are you sure you want to join "${group.name}"?`)) return;

        try {
            const response = await fetch('/api/groups/join', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ group_id: groupId })
            });
            
            const data = await response.json();
            
            if (data.success) {
                showNotification(data.message, 'success');
                await this.loadGroups();
                await this.loadUserGroups();
                this.updateGroupStats();
            } else {
                showNotification(data.message || 'Error joining group', 'error');
            }
        } catch (error) {
            console.error('Error joining group:', error);
            showNotification('Error joining group', 'error');
        }
    }

    async leaveGroup(userGroupId) {
        if (!confirm('Are you sure you want to leave this group?')) return;

        try {
            const response = await fetch('/api/groups/leave', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_group_id: userGroupId })
            });
            
            const data = await response.json();
            
            if (data.success) {
                showNotification(data.message, 'success');
                await this.loadGroups();
                await this.loadUserGroups();
                this.updateGroupStats();
            } else {
                showNotification(data.message || 'Error leaving group', 'error');
            }
        } catch (error) {
            console.error('Error leaving group:', error);
            showNotification('Error leaving group', 'error');
        }
    }

    joinQuickGroup(groupType) {
        const group = this.groups.find(g => g.type === groupType);
        if (group) {
            this.joinGroup(group.id);
        }
    }

    viewGroupDetails(groupId) {
        const group = this.groups.find(g => g.id === groupId);
        if (!group) return;

        const modal = document.getElementById('group-details-modal');
        const content = document.getElementById('group-details-content');
        
        const typeColors = {
            'beginner': 'text-green-400',
            'intermediate': 'text-yellow-400',
            'advanced': 'text-red-400',
            'weight_loss': 'text-blue-400',
            'strength': 'text-purple-400',
            'cardio': 'text-orange-400',
            'general': 'text-gray-400'
        };

        const isMember = this.userGroups.some(ug => ug.group_id === groupId);

        content.innerHTML = `
            <div class="space-y-4">
                <div>
                    <h4 class="text-xl font-bold ${typeColors[group.type] || 'text-gray-400'}">${group.name}</h4>
                    <p class="text-gray-300 mt-2">${group.description}</p>
                </div>
                
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <span class="text-gray-400">Type:</span>
                        <div class="font-bold">${group.type.replace('_', ' ').charAt(0).toUpperCase() + group.type.slice(1)}</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Privacy:</span>
                        <div class="font-bold">${group.privacy.charAt(0).toUpperCase() + group.privacy.slice(1)}</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Members:</span>
                        <div class="font-bold">${group.members}</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Activity:</span>
                        <div class="font-bold">${group.activity_level.replace('_', ' ').charAt(0).toUpperCase() + group.activity_level.slice(1)}</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Admin:</span>
                        <div class="font-bold">${group.admin}</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Created:</span>
                        <div class="font-bold">${new Date(group.created_date).toLocaleDateString()}</div>
                    </div>
                </div>
                
                <div>
                    <span class="text-gray-400">Tags:</span>
                    <div class="flex flex-wrap gap-2 mt-2">
                        ${group.tags.map(tag => 
                            `<span class="bg-gray-600 px-3 py-1 rounded text-sm">${tag}</span>`
                        ).join('')}
                    </div>
                </div>
                
                <div class="flex space-x-3">
                    ${!isMember ? `
                        <button onclick="groupsManager.joinGroup(${groupId}); closeModal('group-details-modal');" 
                                class="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg">
                            Join Group
                        </button>
                    ` : `
                        <button onclick="groupsManager.openGroupChat(${groupId}); closeModal('group-details-modal');" 
                                class="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg">
                            Open Chat
                        </button>
                    `}
                    <button onclick="closeModal('group-details-modal')" 
                            class="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded-lg">
                        Close
                    </button>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    openGroupChat(groupId) {
        const group = this.groups.find(g => g.id === groupId);
        if (!group) return;

        this.currentGroupId = groupId;
        
        // Set group name in modal
        const groupNameEl = document.getElementById('chat-group-name');
        if (groupNameEl) {
            groupNameEl.textContent = group.name;
        }
        
        // Show modal
        const modal = document.getElementById('group-chat-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
        
        // Load messages
        this.loadMessages(groupId);
        
        // Start polling for new messages
        this.startChatPolling(groupId);
    }

    async loadMessages(groupId) {
        try {
            const response = await fetch(`/api/groups/${groupId}/messages`);
            const data = await response.json();
            
            if (data.messages) {
                this.displayMessages(data.messages);
            }
        } catch (error) {
            console.error('Error loading messages:', error);
        }
    }

    displayMessages(messages) {
        const container = document.getElementById('chat-messages');
        if (!container) return;

        if (messages.length === 0) {
            container.innerHTML = '<p class="text-gray-400 text-center">No messages yet. Start the conversation!</p>';
            return;
        }

        container.innerHTML = '';
        messages.forEach(msg => {
            const messageDiv = document.createElement('div');
            messageDiv.className = 'bg-gray-700 p-3 rounded-lg';
            
            const time = new Date(msg.created_at).toLocaleTimeString();
            messageDiv.innerHTML = `
                <div class="flex justify-between items-start mb-1">
                    <span class="font-bold text-blue-400">${msg.username}</span>
                    <span class="text-xs text-gray-400">${time}</span>
                </div>
                <div class="text-gray-200">${msg.message}</div>
            `;
            
            container.appendChild(messageDiv);
        });

        // Scroll to bottom
        container.scrollTop = container.scrollHeight;
    }

    async sendMessage() {
        const input = document.getElementById('chat-input');
        if (!input || !input.value.trim()) return;

        const message = input.value.trim();
        input.value = '';

        try {
            const response = await fetch(`/api/groups/${this.currentGroupId}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message })
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Reload messages to show the new message
                await this.loadMessages(this.currentGroupId);
            } else {
                showNotification(data.message || 'Error sending message', 'error');
            }
        } catch (error) {
            console.error('Error sending message:', error);
            showNotification('Error sending message', 'error');
        }
    }

    startChatPolling(groupId) {
        // Clear any existing polling
        this.stopChatPolling();
        
        // Poll every 3 seconds for new messages
        this.chatPollingInterval = setInterval(() => {
            this.loadMessages(groupId);
        }, 3000);
    }

    stopChatPolling() {
        if (this.chatPollingInterval) {
            clearInterval(this.chatPollingInterval);
            this.chatPollingInterval = null;
        }
    }

    showError(containerId, message) {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `<p class="text-red-400">${message}</p>`;
        }
    }
}

// Modal functions
function showCreateGroupModal() {
    document.getElementById('create-group-modal').classList.remove('hidden');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
}

// Notification function
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 slide-in ${
        type === 'success' ? 'bg-green-600' :
        type === 'warning' ? 'bg-yellow-600' :
        type === 'error' ? 'bg-red-600' :
        'bg-blue-600'
    }`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Global function for button clicks
function joinQuickGroup(groupType) {
    if (groupsManager) {
        groupsManager.joinQuickGroup(groupType);
    }
}

// Initialize groups manager
let groupsManager;
document.addEventListener('DOMContentLoaded', () => {
    groupsManager = new GroupsManager();
});
