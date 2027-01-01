/**
 * Numbers of decimal digits to round to
 */
const scale = 0;

/**
 * Calculate the score awarded when having a certain percentage on a list level
 * @param {Number} rank Position on the list (1-based; use Infinity or 0/negative for legacy/dropped)
 * @param {Number} percent Percentage of completion
 * @param {Number} minPercent Minimum percentage required
 * @returns {Number}
 */
export function score(rank, percent, minPercent) {
    if (!Number.isFinite(rank) || rank < 1 || rank > 150) {
        return 0;
    }
    if (rank > 75 && percent < 100) {
        return 0;
    }

    // Old formula
    /*
    let score = (100 / Math.sqrt((rank - 1) / 50 + 0.444444) - 50) *
        ((percent - (minPercent - 1)) / (100 - (minPercent - 1)));
    */
    // New formula (#1 = 200 at 100%)
    const safeMinPercent = Number.isFinite(minPercent) ? minPercent : 100;
    const denom = 100 - (safeMinPercent - 1);
    const rawPercent = Number.isFinite(percent) ? percent : 100;
    const percentFactor = denom > 0 ? (rawPercent - (safeMinPercent - 1)) / denom : 1;

    let value = (-24.9975 * Math.pow(Math.max(0, rank - 1), 0.4) + 200) * percentFactor;

    if (!Number.isFinite(value)) {
        return 0;
    }

    value = Math.max(0, value);

    if (rawPercent !== 100) {
        return round(value - value / 3);
    }

    return Math.max(round(value), 0);
}

export function round(num) {
    if (!('' + num).includes('e')) {
        return +(Math.round(num + 'e+' + scale) + 'e-' + scale);
    } else {
        var arr = ('' + num).split('e');
        var sig = '';
        if (+arr[1] + scale > 0) {
            sig = '+';
        }
        return +(
            Math.round(+arr[0] + 'e' + sig + (+arr[1] + scale)) +
            'e-' +
            scale
        );
    }
}
