import { ReactNode } from 'react'
import './Layout.css'

interface LayoutProps {
  left: ReactNode
  center: ReactNode
  right: ReactNode
  graphOpen: boolean
}

export default function Layout({ left, center, right, graphOpen }: LayoutProps) {
  return (
    <div className={`layout ${graphOpen ? 'graph-open' : ''}`}>
      <div className="panel left-panel">
        {left}
      </div>
      <div className="panel center-panel">
        {center}
      </div>
      <div className={`panel right-panel ${graphOpen ? 'open' : ''}`}>
        {right}
      </div>
    </div>
  )
}
