import { ReactNode } from 'react'
import './Layout.css'

interface LayoutProps {
  left: ReactNode
  center: ReactNode
  right: ReactNode
  graphOpen: boolean
  leftPanelOpen: boolean
  editorOpen: boolean
}

export default function Layout({ left, center, right, graphOpen, leftPanelOpen, editorOpen }: LayoutProps) {
  const classes = [
    'layout',
    graphOpen ? 'graph-open' : '',
    leftPanelOpen ? '' : 'left-closed',
    editorOpen ? '' : 'editor-closed',
  ].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      <div className={`panel left-panel ${leftPanelOpen ? '' : 'hidden'}`}>
        {left}
      </div>
      <div className={`panel center-panel ${editorOpen ? '' : 'hidden'}`}>
        {center}
      </div>
      <div className={`panel right-panel ${graphOpen ? 'open' : ''}`}>
        {right}
      </div>
    </div>
  )
}
