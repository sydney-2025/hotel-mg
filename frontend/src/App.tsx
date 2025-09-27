import { useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className="App">
      <header className="App-header">
        <h1>🏨 HotelSmart</h1>
        <p>酒店民宿智能管理系统</p>
        <div className="status-check">
          <p>✅ 前端服务正常运行</p>
          <p>🌍 环境: 开发环境</p>
          <p>📊 版本: 1.0.0</p>
        </div>
        <div className="counter">
          <button onClick={() => setCount(count + 1)}>
            点击计数: {count}
          </button>
        </div>
      </header>
    </div>
  )
}

export default App