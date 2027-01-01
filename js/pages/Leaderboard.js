import { fetchLeaderboard } from '../content.js';
import { localize } from '../util.js';

import Spinner from '../components/Spinner.js';

export default {
    components: {
        Spinner,
    },
    data: () => ({
        leaderboard: [],
        loading: true,
        selected: 0,
        search: '',
        err: [],
    }),
    template: `
        <main v-if="loading">
            <Spinner></Spinner>
        </main>
        <main v-else class="page-leaderboard-container tswmgdl-lb">
            <div class="page-leaderboard">
                <div class="error-container" v-if="err.length > 0">
                    <p class="error">
                        Leaderboard may be incorrect, as the following levels could not be loaded: {{ err.join(', ') }}
                    </p>
                </div>

                <aside class="board-container">
                    <div class="board-search-wrap">
                        <input
                            v-model="search"
                            type="text"
                            class="board-search"
                            placeholder="Search"
                            aria-label="Search players"
                        />
                    </div>

                    <div class="board-list">
                        <button
                            v-for="{ entry: ientry, index: i } in filteredLeaderboard"
                            :key="ientry.user"
                            type="button"
                            class="board-card"
                            :class="{ active: selected === i }"
                            @click="selected = i"
                        >
                            <span class="rank">#{{ i + 1 }}</span>
                            <span class="user">{{ ientry.user }}</span>
                            <span class="total">{{ whole(ientry.total) }}</span>
                        </button>
                    </div>
                </aside>

                <section class="player-container" v-if="entry">
                    <div class="player">
                        <div class="player-header">
                            <div>
                                <h1>#{{ selected + 1 }} {{ entry.user }}</h1>
                                <div class="player-sub">TOTAL POINTS</div>
                            </div>
                            <div class="player-total">{{ whole(entry.total) }}</div>
                        </div>

                        <div class="record-section" v-if="entry.verified.length > 0">
                            <h2>Verified ({{ entry.verified.length }})</h2>
                            <div class="record-list">
                                <a
                                    v-for="score in entry.verified"
                                    :key="'v-' + score.level"
                                    class="record-card"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    :href="score.link"
                                >
                                    <span class="rank">#{{ score.rank }}</span>
                                    <span class="level">{{ score.level }}</span>
                                    <span class="score">+{{ whole(score.score) }}</span>
                                </a>
                            </div>
                        </div>

                        <div class="record-section" v-if="entry.completed.length > 0">
                            <h2>Completed ({{ entry.completed.length }})</h2>
                            <div class="record-list">
                                <a
                                    v-for="score in entry.completed"
                                    :key="'c-' + score.level"
                                    class="record-card"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    :href="score.link"
                                >
                                    <span class="rank">#{{ score.rank }}</span>
                                    <span class="level">{{ score.level }}</span>
                                    <span class="score">+{{ whole(score.score) }}</span>
                                </a>
                            </div>
                        </div>

                        <div class="record-section" v-if="entry.progressed.length > 0">
                            <h2>Progressed ({{ entry.progressed.length }})</h2>
                            <div class="record-list">
                                <a
                                    v-for="score in entry.progressed"
                                    :key="'p-' + score.level"
                                    class="record-card"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    :href="score.link"
                                >
                                    <span class="rank">#{{ score.rank }}</span>
                                    <span class="level">{{ score.percent }}% {{ score.level }}</span>
                                    <span class="score">+{{ whole(score.score) }}</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    `,
    computed: {
        filteredLeaderboard() {
            const q = this.search.trim().toLowerCase();
            return this.leaderboard
                .map((entry, index) => ({ entry, index }))
                .filter(({ entry }) => !q || entry.user.toLowerCase().includes(q));
        },
        entry() {
            return this.leaderboard[this.selected] || this.leaderboard[0];
        },
    },
    watch: {
        filteredLeaderboard(list) {
            if (list.length > 0 && !list.some((item) => item.index === this.selected)) {
                this.selected = list[0].index;
            }
        },
    },
    async mounted() {
        const [leaderboard, err] = await fetchLeaderboard();
        this.leaderboard = leaderboard;
        this.err = err;
        this.loading = false;
    },
    methods: {
        localize,
        whole(num) {
            return localize(Math.round(Number(num) || 0));
        },
    },
};
