import { wedding } from './wedding.config.js'
const f = (d, o) => new Intl.DateTimeFormat('en-IN', { timeZone: wedding.timeZone, ...o }).format(new Date(d))
export const longDate = d => f(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
export const clock = d => f(d, { hour: 'numeric', minute: '2-digit', hour12: true })
const day = (d, o) => new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', ...o }).format(new Date(d + 'T00:00:00Z'))
export const shortDay = d => day(d, { weekday: 'long', day: 'numeric', month: 'long' })
