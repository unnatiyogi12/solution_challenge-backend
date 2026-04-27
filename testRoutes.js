import router from './routes/taskRoutes.js';
console.log(router.stack.map(l => ({ path: l.route.path, methods: l.route.methods })));
