const util = require('../../utils/util.js')

const defaultProjects = ['学习编程', '阅读书籍', '健身锻炼']

Page({
  data: {
    project: '',
    note: '',
    seconds: 0,
    displayTime: '00:00:00',
    running: false,
    intervalId: null,
    startTime: null,
    pauseLabel: '暂停',
    statusText: '准备专注',
    currentDate: '',
    quickProjects: []
  },

  onLoad() {
    const now = new Date()
    this.setData({
      currentDate: `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`
    })
    this.initProjects()
  },

  goCalendar() {
    wx.switchTab({ url: '/pages/calendar/calendar' })
  },
  goStatistics() {
    wx.switchTab({ url: '/pages/statistics/statistics' })
  },
  goIndex() {
    wx.navigateTo({ url: '../index/index' })
  },
  goTimer() {
    wx.switchTab({ url: '/pages/timer/timer' })
  },

  initProjects() {
    let storedProjects = wx.getStorageSync('projects')
    let quickProjects = []
    if (Array.isArray(storedProjects) && storedProjects.length > 0) {
      // if stored as array of strings, convert to objects for consistency
      if (typeof storedProjects[0] === 'string') {
        storedProjects = storedProjects.map((name, idx) => ({ id: Date.now() + idx, name, color: '#5b8dff', goal: 0, order: idx, createdAt: new Date().toISOString(), completed: 0 }))
        wx.setStorageSync('projects', storedProjects)
      }
      quickProjects = storedProjects.map(p => p.name || p)
    } else {
      quickProjects = defaultProjects.slice()
      // save as array of objects for future pages
      const objs = quickProjects.map((name, idx) => ({ id: Date.now() + idx, name, color: '#5b8dff', goal: 0, order: idx, createdAt: new Date().toISOString(), completed: 0 }))
      wx.setStorageSync('projects', objs)
      quickProjects = objs.map(p => p.name)
    }
    this.setData({ quickProjects })
  },

  selectQuickProject(e) {
    const name = e.currentTarget.dataset.name
    this.setData({ project: name })
  },

  onProjectInput(e) {
    this.setData({ project: e.detail.value })
  },

  onNoteInput(e) {
    this.setData({ note: e.detail.value })
  },

  handleStart() {
    const projectName = this.data.project.trim()
    if (!projectName) {
      wx.showToast({ title: '请输入项目名称', icon: 'none' })
      return
    }
    if (this.data.running) return
    if (this.data.seconds === 0) {
      this.setData({ startTime: new Date().toISOString() })
    }
    this.setData({ running: true, pauseLabel: '暂停', statusText: '专注进行中...' })
    this.startInterval()
  },

  startInterval() {
    if (this.data.intervalId) clearInterval(this.data.intervalId)
    const that = this
    const id = setInterval(() => {
      const newSec = that.data.seconds + 1
      that.setData({ seconds: newSec, displayTime: util.secondsToHHMMSS(newSec) })
    }, 1000)
    this.setData({ intervalId: id })
  },

  handlePause() {
    if (this.data.running) {
      if (this.data.intervalId) {
        clearInterval(this.data.intervalId)
      }
      this.setData({ running: false, intervalId: null, pauseLabel: '继续', statusText: '计时已暂停' })
    } else if (this.data.seconds > 0) {
      this.setData({ running: true, pauseLabel: '暂停', statusText: '专注进行中...' })
      this.startInterval()
    }
  },

  handleEnd() {
    if (this.data.intervalId) {
      clearInterval(this.data.intervalId)
    }
    const endTime = new Date().toISOString()
    const duration = this.data.seconds
    const startTime = this.data.startTime || new Date(Date.now() - duration * 1000).toISOString()
    if (duration > 0) {
      const projectName = this.data.project.trim() || '未命名'
      const record = {
        id: Date.now(),
        project: projectName,
        startTime,
        endTime,
        duration,
        note: this.data.note || ''
      }
      const records = wx.getStorageSync('records') || []
      records.unshift(record)
      wx.setStorageSync('records', records)

      // ensure project list stored as objects
      let storedProjects = wx.getStorageSync('projects') || []
      if (Array.isArray(storedProjects)) {
        // check if string array
        if (storedProjects.length === 0 || typeof storedProjects[0] === 'string') {
          // convert and add
          const objs = (storedProjects.length ? storedProjects : []).map((name, idx) => ({ id: Date.now() + idx, name, color: '#5b8dff', goal: 0, order: idx, createdAt: new Date().toISOString(), completed: 0 }))
          // add new if missing
          if (!objs.find(p => p.name === projectName)) objs.unshift({ id: Date.now(), name: projectName, color: '#5b8dff', goal: 0, order: objs.length, createdAt: new Date().toISOString(), completed: duration })
          wx.setStorageSync('projects', objs)
          this.setData({ quickProjects: objs.map(p => p.name) })
        } else {
          // array of objects
          if (!storedProjects.find(p => p.name === projectName)) {
            storedProjects.unshift({ id: Date.now(), name: projectName, color: '#5b8dff', goal: 0, order: storedProjects.length, createdAt: new Date().toISOString(), completed: duration })
            wx.setStorageSync('projects', storedProjects)
          } else {
            // update completed time for existing project
            storedProjects = storedProjects.map(p => p.name === projectName ? Object.assign({}, p, { completed: (Number(p.completed||0) + duration) }) : p)
            wx.setStorageSync('projects', storedProjects)
          }
          this.setData({ quickProjects: storedProjects.map(p => p.name) })
        }
      }
      wx.showToast({ title: '已保存记录', icon: 'success' })
    }
    this.resetAll()
  },

  resetAll() {
    if (this.data.intervalId) clearInterval(this.data.intervalId)
    this.setData({
      project: '',
      note: '',
      seconds: 0,
      displayTime: '00:00:00',
      running: false,
      intervalId: null,
      startTime: null,
      pauseLabel: '暂停',
      statusText: '准备专注'
    })
  },

  onUnload() {
    if (this.data.intervalId) clearInterval(this.data.intervalId)
  }
})
