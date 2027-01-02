const REPO = "iienzouii/tswmgdl";
const STORAGE_KEY = "tswmgdl_submissions_v1";

export default {
    data() {
        return {
            mode: "classic",
            player: "",
            level: "",
            percent: 100,
            device: "PC",
            video: "",
            rawFootage: "",
            notes: "",
            history: JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"),
        };
    },
    methods: {
        submitRecord() {
            const entry = {
                id: Date.now(),
                mode: this.mode,
                player: this.player,
                level: this.level,
                percent: this.percent,
                device: this.device,
                date: new Date().toLocaleDateString(),
                status: "PENDING",
            };

            this.history = [entry, ...this.history].slice(0, 8);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.history));

            const title = `[${this.mode.toUpperCase()}] ${this.player} — ${this.level} (${this.percent}%)`;
            const body = [
                `**Mode:** ${this.mode}`,
                `**Player:** ${this.player}`,
                `**Level:** ${this.level}`,
                `**Progress:** ${this.percent}%`,
                `**Device:** ${this.device}`,
                `**Video:** ${this.video}`,
                this.rawFootage ? `**Raw Footage:** ${this.rawFootage}` : null,
                this.notes ? `**Notes:** ${this.notes}` : null,
            ]
                .filter(Boolean)
                .join("\n");

            const url =
                `https://github.com/${REPO}/issues/new` +
                `?title=${encodeURIComponent(title)}` +
                `&body=${encodeURIComponent(body)}`;

            window.open(url, "_blank", "noopener,noreferrer");
        },
    },
    template: `
        <main class="tswmgdl-submit">
            <div class="submit-grid">
                <section class="submit-left">
                    <div class="submit-col-header">
                        <h1>Record Submission</h1>
                        <p class="submit-sub">
                            Fill out your run to open a pre-filled GitHub Issue for staff review.
                        </p>
                    </div>

                    <form class="submit-form" @submit.prevent="submitRecord">
                        <label class="submit-field">
                            Player Name
                            <input v-model.trim="player" type="text" required placeholder="iienzouii" />
                        </label>

                        <label class="submit-field">
                            Level Name
                            <input v-model.trim="level" type="text" required placeholder="Bloodbath" />
                        </label>

                        <label class="submit-field">
                            Completion %
                            <input v-model.number="percent" type="number" min="1" max="100" required />
                        </label>

                        <label class="submit-field">
                            Device / Mode
                            <select v-model="device">
                                <option value="PC">PC (Classic)</option>
                                <option value="Mobile">Mobile (Classic)</option>
                                <option value="Platformer">Platformer</option>
                            </select>
                        </label>

                        <label class="submit-field submit-field--full">
                            Video Link
                            <input v-model.trim="video" type="url" required placeholder="https://youtu.be/..." />
                        </label>

                        <label class="submit-field submit-field--full">
                            Raw Footage / Clicks Link (optional)
                            <input v-model.trim="rawFootage" type="url" placeholder="https://drive.google.com/..." />
                        </label>

                        <label class="submit-field submit-field--full">
                            Notes / Extra Info
                            <textarea v-model.trim="notes" rows="4" placeholder="FPS, mod menu, raw footage link..."></textarea>
                        </label>

                        <div class="submit-actions">
                            <button type="submit" class="submit-btn">Open GitHub Issue</button>
                        </div>
                    </form>

                    <div class="submit-history" v-if="history.length">
                        <h3>Your Recent Submissions (This Browser)</h3>
                        <div class="submit-history-list">
                            <div class="submit-history-item" v-for="item in history" :key="item.id">
                                <div>
                                    <strong>{{ item.level }}</strong> — {{ item.player }} ({{ item.percent }}%)
                                    <div class="submit-sub">{{ item.device }} · {{ item.date }}</div>
                                </div>
                                <span class="submit-badge">{{ item.status }}</span>
                            </div>
                        </div>
                    </div>
                </section>

                <div class="submit-divider" aria-hidden="true"></div>

                <aside class="submit-guidelines">
                    <h2>Submission Guidelines</h2>
                    <p>
                        Submit your TSWMGDL completion or progress run. Include raw footage,
                        FPS/CBF details, and a clean video link—this opens a pre-filled GitHub Issue
                        for review.
                    </p>
                    <ul>
                        <li>Your completion video and raw footage must have clicks audible throughout the run.</li>
                        <li>Upload your video to YouTube or another public video host and do not delete accepted proofs.</li>
                        <li>Show endscreen stats (attempts, orbs, cheat indicators) clearly at the end of the run.</li>
                        <li>Include raw footage / isolated clicks when required by staff for top placements.</li>
                        <li>Disallowed mods or unapproved nerfs/buffs will be rejected.</li>
                        <li>Custom copies or 2P runs must follow TSWMGDL staff approval rules.</li>
                    </ul>
                </aside>
            </div>
        </main>
    `,
};
