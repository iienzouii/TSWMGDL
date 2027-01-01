import { round, score } from './score.js';

/**
 * Path to directory containing `_list.json` and all levels
 */
const dir = 'data';

export async function fetchList() {
    const listResult = await fetch(`${dir}/_list.json`);
    try {
        const list = await listResult.json();
        return await Promise.all(
            list.map(async (path, rank) => {
                const levelResult = await fetch(`${dir}/${path}.json`);
                try {
                    const level = await levelResult.json();
                    const records = Array.isArray(level.records)
                        ? [...level.records].sort((a, b) => (b.percent ?? 0) - (a.percent ?? 0))
                        : [];
                    return [
                        {
                            ...level,
                            path,
                            records,
                        },
                        null,
                    ];
                } catch {
                    console.error(`Failed to load level #${rank + 1} ${path}.`);
                    return [null, path];
                }
            }),
        );
    } catch {
        console.error(`Failed to load list.`);
        return null;
    }
}

export async function fetchEditors() {
    try {
        const editorsResults = await fetch(`${dir}/_editors.json`);
        const editors = await editorsResults.json();
        return editors;
    } catch {
        return null;
    }
}

export async function fetchLeaderboard() {
    const list = await fetchList();
    if (!Array.isArray(list)) {
        return [[], ['list']];
    }

    const scoreMap = {};
    const errs = [];
    list.forEach(([level, err], rank) => {
        if (err || !level) {
            if (err) errs.push(err);
            return;
        }

        // Verification (fallback to author/creators if `verifier` is omitted)
        const rawVerifier =
            level.verifier ||
            level.author ||
            (Array.isArray(level.creators) ? level.creators[0] : '');

        if (typeof rawVerifier === 'string' && rawVerifier.trim()) {
            const verifierName = rawVerifier.trim();
            const verifier =
                Object.keys(scoreMap).find(
                    (u) => u.toLowerCase() === verifierName.toLowerCase(),
                ) || verifierName;
            scoreMap[verifier] ??= {
                verified: [],
                completed: [],
                progressed: [],
            };
            scoreMap[verifier].verified.push({
                rank: rank + 1,
                level: level.name,
                score: score(rank + 1, 100, level.percentToQualify),
                link: level.verification,
            });
        }

        // Records
        (level.records || []).forEach((record) => {
            if (!record || typeof record.user !== 'string' || !record.user.trim()) {
                return;
            }
            const recordUser = record.user.trim();
            const user =
                Object.keys(scoreMap).find(
                    (u) => u.toLowerCase() === recordUser.toLowerCase(),
                ) || recordUser;
            scoreMap[user] ??= {
                verified: [],
                completed: [],
                progressed: [],
            };
            const { completed, progressed } = scoreMap[user];
            const percent = record.percent ?? 100;
            if (percent === 100) {
                completed.push({
                    rank: rank + 1,
                    level: level.name,
                    score: score(rank + 1, 100, level.percentToQualify),
                    link: record.link,
                });
                return;
            }

            progressed.push({
                rank: rank + 1,
                level: level.name,
                percent,
                score: score(rank + 1, percent, level.percentToQualify),
                link: record.link,
            });
        });
    });

    // Wrap in extra Object containing the user and total score
    const res = Object.entries(scoreMap).map(([user, scores]) => {
        const { verified, completed, progressed } = scores;
        const total = [verified, completed, progressed]
            .flat()
            .reduce((prev, cur) => prev + cur.score, 0);

        return {
            user,
            total: round(total),
            ...scores,
        };
    });

    // Sort by total score
    return [res.sort((a, b) => b.total - a.total), errs];
}
