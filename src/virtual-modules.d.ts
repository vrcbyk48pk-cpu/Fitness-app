// The NEVO food table, made by the 'nevo' plugin in vite.config.ts.
declare module 'virtual:nevo' {
  const foods: import('./nevo').CompactFood[]
  export default foods
}
