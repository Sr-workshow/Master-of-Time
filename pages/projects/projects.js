const defaultProjects = [
  { id: 1700000000001, name: '学习编程', color: '#5b8dff', goal: 360000, order: 0, createdAt: new Date().toISOString(), completed: 231000 },
  { id: 1700000000002, name: '阅读书籍', color: '#ff6b9a', goal: 180000, order: 1, createdAt: new Date().toISOString(), completed: 82000 },
  { id: 1700000000003, name: '健身锻炼', color: '#34d399', goal: 288000, order: 2, createdAt: new Date().toISOString(), completed: 163200 }
]

Page({
  data: {
    projects: []
  },
  onLoad() {
    let projects = wx.getStorageSync('projects') || defaultProjects
    // normalize stored format: accept array of strings or objects
    if (Array.isArray(projects) && projects.length > 0 && typeof projects[0] === 'string') {
      projects = projects.map((name, idx) => ({ id: Date.now() + idx, name, color: '#5b8dff', goal: 0, order: idx, createdAt: new Date().toISOString(), completed: 0 }))
      wx.setStorageSync('projects', projects)
    }
    // ensure numeric fields and precompute display strings
    const enriched = (projects || []).map(p => {
      const goal = Number(p.goal || 0)
      const completed = Number(p.completed || 0)
      const percent = goal > 0 ? Math.round((completed / goal) * 100) : 0
      const goalDisplay = goal > 0 ? `${Math.floor(goal / 3600)}h` : '0h'
      const completedDisplay = completed > 0 ? `${Math.floor(completed / 3600)}h` : '0h'
      return Object.assign({}, p, { goal, completed, percent, icon: p.icon || '/images/project-default.png', goalDisplay, completedDisplay })
    })
    this.setData({ projects: enriched })
  },
  
  
  
})
