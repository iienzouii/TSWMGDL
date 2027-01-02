const REPO = "iienzouii/tswmgdl";

export default {
    data() {
        return {
            player: "",
            level: "",
            percent: 100,
            video: "",
            notes: "",
        };
    },
    methods: {
        submitRecord() {
            const title = `[Record] ${this.player} — ${this.level} (${this.percent}%)`;
            const body = [
                `**Player:** ${this.player}`,
                `**Level:** ${this.level}`,
                `**Progress:** ${this.percent}%`,
                `**Video:** ${this.video}`,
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
            <section class="submit-panel">
                <h1>Submit Record</h1>
                <p class="submit-intro">
                    Submit your TSWMGDL completion or progress run. Include raw footage,
                    FPS/CBF details, and a clean video link—this opens a pre-filled GitHub Issue
                    for review.
                </p>
                <form class="submit-form" @submit.prevent="submitRecord">
                    <label>
                        Player Name
                        <input v-model.trim="player" type="text" required placeholder="iienzouii" />
                    </label>
                    <label>
                        Level Name
                        <input v-model.trim="level" type="text" required placeholder="Bloodbath" />
                    </label>
                    <label>
                        Completion %
                        <input v-model.number="percent" type="number" min="1" max="100" required />
                    </label>
                    <label>
                        Video Link
                        <input v-model.trim="video" type="url" required placeholder="https://youtu.be/..." />
                    </label>
                    <label>
                        Notes / Extra Info
                        <textarea v-model.trim="notes" rows="4" placeholder="FPS, mod menu, raw footage link..."></textarea>
                    </label>
                    <button type="submit" class="nav__cta">Open GitHub Issue</button>
                </form>
            </section>
        </main>
    `,
};
