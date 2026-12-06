export const formatUSD = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)

export const deptLabel: Record<string, string> = {
  infrastructure: 'Infrastructure',
  ai: 'AI & Automation',
  integrated: 'Integrated',
  combined: 'Combined',
}
