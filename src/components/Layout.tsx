import { ReactNode } from 'react'
import './Layout.css'

interface LayoutProps {
  left: ReactNode
  center: ReactNode
  right: ReactNode
  graphOpen: boolean
  leftPanelOpen: boolean
}

export default function Layout({ left, center, right, graphOpen, leftPanelOpen }: LayoutProps) {
  return (
    <div className={`layout ${graphOpen ? 'graph-open' : ''} ${leftPanelOpen ? '' : 'left-closed'}`}>
      <div className={`panel left-panel ${leftPanelOpen ? '' : 'hidden'}`}>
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
