Page({
  data: {
    year: 0,
    month: 0,
    days: [],
    monthLabel: '',
    records: [],
    viewType: 'axis',
    grouped: [],
    selectedDate: null,
    dayRecords: []
  },

  onLoad() {
    const now = new Date()
    this.setData({ year: now.getFullYear(), month: now.getMonth() + 1 })
    this.loadRecords()
    this.buildMonth()
  },

  goTimer() {
    wx.switchTab({ url: '/pages/timer/timer' })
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

  loadRecords() {
    const records = wx.getStorageSync('records') || []
    // ensure ISO strings and numeric durations
    const normalized = (records || []).map(r => Object.assign({}, r, { startTime: String(r.startTime || ''), endTime: String(r.endTime || ''), duration: Number(r.duration || 0) }))
    this.setData({ records: normalized }, () => this.groupByDate())
  },

  buildMonth() {
    const { year, month, records } = this.data
    const firstDay = new Date(year, month - 1, 1)
    const startWeek = firstDay.getDay()
    const daysInMonth = new Date(year, month, 0).getDate()
    const days = []
    for (let i = 0; i < startWeek; i++) {
      days.push({ empty: true })
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      const has = records.some(r => r.startTime && r.startTime.slice(0, 10) === dateStr)
      days.push({ empty: false, day: d, date: dateStr, hasRecord: has })
    }
    this.setData({ days, monthLabel: `${year}年${month}月` })
  },

  prevMonth() {
    let { year, month } = this.data
    month--
    if (month < 1) { month = 12; year-- }
    this.setData({ year, month, selectedDate: null, dayRecords: [] })
    this.loadRecords()
    this.buildMonth()
  },

  nextMonth() {
    let { year, month } = this.data
    month++
    if (month > 12) { month = 1; year++ }
    this.setData({ year, month, selectedDate: null, dayRecords: [] })
    this.loadRecords()
    this.buildMonth()
  },

  selectDay(e) {
    const date = e.currentTarget.dataset.date
    if (!date) return
    const { records } = this.data
    const list = records.filter(r => r.startTime && r.startTime.slice(0, 10) === date)
    this.setData({ selectedDate: date, dayRecords: list })
  }

  setView(e) {
    const view = e.currentTarget.dataset.view
    this.setData({ viewType: view }, () => this.groupByDate())
  },

  groupByDate() {
    const { records, year, month, viewType } = this.data
    // focus on current month
    const monthStr = String(month).padStart(2, '0')
    const filtered = (records || []).filter(r => r.startTime && r.startTime.slice(0,7) === `${year}-${monthStr}`)
    const map = {}
    filtered.forEach(r => {
      const d = r.startTime.slice(0,10)
      map[d] = map[d] || []
      map[d].push(r)
    })
    const grouped = Object.keys(map).sort((a,b) => b.localeCompare(a)).map(date => ({ date, items: map[date].sort((x,y)=> x.startTime.localeCompare(y.startTime)) }))
    this.setData({ grouped })
  }
})
