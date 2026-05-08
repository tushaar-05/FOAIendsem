import clsx from 'clsx'

export function GlassPanel({ children, className = '', as: Tag = 'section' }) {
  return <Tag className={clsx('glass-panel', className)}>{children}</Tag>
}
