import { start } from './ui/app'

const app = document.querySelector<HTMLDivElement>('#app')
if (app) void start(app)
