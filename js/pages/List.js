import { store } from "../main.js";
import { embed } from "../util.js";
import { score } from "../score.js";
import { fetchEditors, fetchList } from "../content.js";

import Spinner from "../components/Spinner.js";

const roleIconMap = {
    owner: "crown",
    admin: "user-gear",
    helper: "user-shield",
    dev: "code",
    trial: "user-lock",
};

export default {
    props: {
        isOldList: {
            type: Boolean,
            default: false,
        },
    },
    components: { Spinner },
    template: `
        <main v-if="loading">
            <Spinner></Spinner>
        </main>
        <main v-else class="page-list">
            <div class="list-container">
                <div class="list-sidebar">
                    <div class="list-search">
                        <svg class="search-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="11" cy="11" r="8"></circle>
                            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                        </svg>
                        <input
                            v-model="searchQuery"
                            type="search"
                            class="list-search__input"
                            placeholder="Search"
                            aria-label="Search levels"
                        />
                        <button
                            v-if="searchQuery"
                            type="button"
                            class="list-search__clear"
                            @click="searchQuery = ''"
                            aria-label="Clear search"
                        >
                            ×
                        </button>
                    </div>
                    <table class="list" v-if="list && list.length">
                        <tr
                            v-for="item in filteredList"
                            :key="item.index"
                        >
                            <td class="rank">
                                <p v-if="item.index + 1 <= 150" class="type-label-lg">#{{ item.index + 1 }}</p>
                                <p v-else class="type-label-lg">Legacy</p>
                            </td>
                            <td class="level" :class="{ 'active': selected == item.index, 'error': !item.level }">
                                <button @click="selected = item.index">
                                    <span class="type-label-lg">{{ item.level?.name || \`Error (\${item.err}.json)\` }}</span>
                                </button>
                            </td>
                        </tr>
                        <tr v-if="filteredList.length === 0">
                            <td colspan="2" class="list-search__empty">
                                No levels match "{{ searchQuery }}"
                            </td>
                        </tr>
                    </table>
                </div>
            </div>
            <div class="level-container">
                <div class="level" v-if="level">
                    <h1>{{ level.name }}</h1>
                    <div class="level-creator">
                        <span class="level-creator__label">Creator:</span>
                        <span class="level-creator__value">
                            {{ Array.isArray(level.creators) && level.creators.length ? level.creators.join(', ') : level.author }}
                        </span>
                    </div>
                    <iframe class="video" id="videoframe" :src="video" frameborder="0"></iframe>
                    <div class="level-stats-row">
                        <div class="level-stat">
                            <div class="type-title-sm">POINTS WHEN COMPLETED</div>
                            <p class="level-stat__value">{{ completionPoints }}</p>
                        </div>
                        <div class="level-stat level-stat--right">
                            <div class="type-title-sm">ID</div>
                            <p class="level-stat__value">{{ level.id }}</p>
                        </div>
                    </div>
                </div>
                <div v-else class="level level-empty">
                    <p>(ノಠ益ಠ)ノ彡┻━┻</p>
                    <div v-if="errors.length > 0" class="errors">
                        <p class="error" v-for="error of errors">{{ error }}</p>
                    </div>
                </div>
            </div>
            <div class="meta-container victors-panel">
                <div class="victors-header">
                    <h2>Victors ({{ victors.length }})</h2>
                </div>
                <div v-if="victors.length" class="victors-list">
                    <div
                        v-for="(record, index) in victors"
                        :key="index"
                        class="victor-row"
                    >
                        <span class="victor-name">{{ record.user }}</span>
                        <a
                            v-if="record.link"
                            class="victor-video-btn"
                            :href="record.link"
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Watch completion video"
                        >
                            ▶
                        </a>
                    </div>
                </div>
                <p v-else class="victors-empty">No victors listed yet.</p>
            </div>
        </main>
    `,
    data: () => ({
        list: [],
        editors: [],
        loading: true,
        selected: 0,
        searchQuery: "",
        toggledShowcase: false,
        errors: [],
        roleIconMap,
        store,
    }),
    computed: {
        filteredList() {
            const q = this.searchQuery.trim().toLowerCase();
            return (this.list || [])
                .map(([level, err], index) => ({ level, err, index }))
                .filter(({ level, err, index }) => {
                    if (!q) return true;
                    const rank = index + 1;
                    const name = (level?.name || "").toLowerCase();
                    const author = (level?.author || "").toLowerCase();
                    const verifier = (level?.verifier || "").toLowerCase();
                    const creators = Array.isArray(level?.creators)
                        ? level.creators.join(" ").toLowerCase()
                        : "";
                    const errText = (err || "").toLowerCase();

                    return (
                        name.includes(q) ||
                        `#${rank}`.includes(q) ||
                        String(rank) === q ||
                        author.includes(q) ||
                        verifier.includes(q) ||
                        creators.includes(q) ||
                        errText.includes(q)
                    );
                });
        },
        level() {
            return this.list?.[this.selected]?.[0] || null;
        },
        completionPoints() {
            if (!this.level) return 0;
            const rank = this.selected + 1;
            if (this.isOldList || rank > 150) return 0;
            const minPercent = Number.isFinite(this.level.percentToQualify)
                ? this.level.percentToQualify
                : 100;
            const points = score(rank, 100, minPercent);
            return Number.isFinite(points) ? points : 0;
        },
        victors() {
            return (this.level?.records || []).filter((r) => (r.percent ?? 100) >= 100);
        },
        video() {
            if (!this.level?.verification) return "";
            if (!this.level.showcase) {
                return embed(this.level.verification);
            }

            return embed(
                this.toggledShowcase
                    ? this.level.showcase
                    : this.level.verification
            );
        },
    },
    watch: {
        filteredList(next) {
            if (!next.length) return;
            const stillVisible = next.some((item) => item.index === this.selected);
            if (!stillVisible) {
                this.selected = next[0].index;
            }
        },
    },
    async mounted() {
        await this.loadListData();
    },
    methods: {
        embed,
        score,
        async loadListData() {
            this.loading = true;
            this.errors = [];
            this.selected = 0;

            this.list = await fetchList();
            this.editors = await fetchEditors();

            if (!this.list) {
                this.errors = [
                    "Failed to load list. Retry in a few minutes or notify list staff.",
                ];
            } else {
                this.errors.push(
                    ...this.list
                        .filter(([_, err]) => err)
                        .map(([_, err]) => `Failed to load level. (${err}.json)`)
                );
                if (!this.editors) {
                    this.errors.push("Failed to load list editors.");
                }
            }

            this.loading = false;
        },
    },
};
