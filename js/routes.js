import List from './pages/List.js';
import Leaderboard from './pages/Leaderboard.js';
import Roulette from './pages/Roulette.js';
import SubmitRecord from './pages/SubmitRecord.js';

export default [
    { path: '/', component: List },
    { path: '/old-list', component: List, props: { isOldList: true } },
    { path: '/leaderboard', component: Leaderboard },
    { path: '/roulette', component: Roulette },
    { path: '/submit', component: SubmitRecord },
];
