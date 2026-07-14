const COLORS = ['#5b8dff', '#ff6b9d', '#51cf66', '#ffd43b', '#9775fa']

Page({
  data: {
    viewType: 'bar',
    aggregated: [],
    legend: [],
    noData: false
  },

  onLoad() {
    this.loadAndAggregate()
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

  onReady() {
    this.render()
  },

  onShow() {
    this.loadAndAggregate()
    this.render()
  },

  showBar() {
    this.setData({ viewType: 'bar' }, () => this.render())
  },

  showPie() {
    this.setData({ viewType: 'pie' }, () => this.render())
  },

  loadAndAggregate() {
    const records = wx.getStorageSync('records') || []
    if (!records || records.length === 0) {
      this.setData({ noData: true, aggregated: [], legend: [] })
      return
    }
    const map = {}
    records.forEach(r => {
      const name = r.project || '未命名'
      map[name] = (map[name] || 0) + (r.duration || 0)
    })
    const aggregated = Object.keys(map).map((k, i) => ({ name: k, duration: map[k], color: COLORS[i % COLORS.length] }))
    const legend = aggregated.map(a => ({ name: a.name, color: a.color, minutes: Math.round(a.duration / 60) }))
    this.setData({ aggregated, legend, noData: false })
  },

  render() {
    const { viewType } = this.data
    if (viewType === 'bar') this.drawBar()
    else this.drawPie()
  },

  drawBar() {
    const { aggregated } = this.data
    if (!aggregated || aggregated.length === 0) return
    const ctx = wx.createCanvasContext('barCanvas', this)
    const canvasWidth = 300
    const itemH = 34
    const padding = 20
    const maxW = canvasWidth - 120
    const maxVal = Math.max(...aggregated.map(a => a.duration))
    aggregated.forEach((a, idx) => {
      const y = padding + idx * itemH
      const w = maxVal ? Math.round((a.duration / maxVal) * maxW) : 0
      ctx.setFillStyle(a.color)
      ctx.fillRect(100, y, w, itemH - 8)
      ctx.setFillStyle('#334155')
      ctx.setFontSize(12)
      ctx.fillText(a.name, 4, y + itemH / 2 + 4)
      ctx.fillText(Math.round(a.duration / 60) + ' 分', 110 + w + 8, y + itemH / 2 + 4)
    })
    ctx.draw()
  },

  drawPie() {
    const { aggregated } = this.data
    if (!aggregated || aggregated.length === 0) return
    const ctx = wx.createCanvasContext('pieCanvas', this)
    const cx = 140, cy = 120, r = 80
    const total = aggregated.reduce((s, a) => s + a.duration, 0)
    let start = -Math.PI / 2
    aggregated.forEach(a => {
      const angle = (a.duration / total) * Math.PI * 2
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.setFillStyle(a.color)
      ctx.arc(cx, cy, r, start, start + angle)
      ctx.closePath()
      ctx.fill()
      start += angle
    })
    ctx.draw()
  }
})
