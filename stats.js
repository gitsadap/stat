/**
 * StatsEngine - Advanced Math & Statistical Operations Library
 * Provides high-precision distributions, post-hoc algorithms, matrix math, and geometry generators.
 * Supports individual group standard deviations (SD), uneven variance structures, and graphic geometry tools.
 */

const StatsEngine = (function () {

    // --- Basic Probability & Special Functions ---

    /**
     * Normal Probability Density Function (PDF)
     */
    function normalPDF(x, mean = 0, sd = 1) {
        if (sd <= 0) return 0;
        const z = (x - mean) / sd;
        return (1 / (sd * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * z * z);
    }

    /**
     * Error Function approximation (Abramowitz and Stegun 7.1.26)
     */
    function erf(x) {
        const sign = x >= 0 ? 1 : -1;
        x = Math.abs(x);
        const a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741;
        const a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911;
        const t = 1.0 / (1.0 + p * x);
        const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
        return sign * y;
    }

    /**
     * Standard Normal Cumulative Distribution Function (CDF)
     */
    function normalCDF(x, mean = 0, sd = 1) {
        if (sd <= 0) return x >= mean ? 1 : 0;
        const z = (x - mean) / sd;
        return 0.5 * (1 + erf(z / Math.sqrt(2)));
    }

    /**
     * Inverse Normal Cumulative Distribution Function (Probit)
     * Approximates the Z-score for a given probability p in (0, 1).
     */
    function inverseNormalCDF(p) {
        if (p <= 0) return -6.0;
        if (p >= 1) return 6.0;

        const c0 = 2.515517;
        const c1 = 0.802853;
        const c2 = 0.010328;
        const d1 = 1.432788;
        const d2 = 0.189269;
        const d3 = 0.001308;

        if (p < 0.5) {
            const t = Math.sqrt(-2.0 * Math.log(p));
            return -(t - ((c2 * t + c1) * t + c0) / (((d3 * t + d2) * t + d1) * t + 1.0));
        } else {
            const t = Math.sqrt(-2.0 * Math.log(1.0 - p));
            return t - ((c2 * t + c1) * t + c0) / (((d3 * t + d2) * t + d1) * t + 1.0);
        }
    }

    /**
     * Log Gamma function approximation (Lanczos formula)
     */
    function logGamma(x) {
        if (x <= 0) return 0;
        const c = [
            76.18009172947146, -86.50532032941677,
            24.01409824083091, -1.231739572450155,
            0.1208650973866179e-2, -0.5395239384953e-5
        ];
        let y = x, tmp = x + 5.5;
        tmp -= (x + 0.5) * Math.log(tmp);
        let ser = 1.000000000190015;
        for (let j = 0; j < 6; j++) ser += c[j] / ++y;
        return -tmp + Math.log(2.5066282746310005 * ser / x);
    }

    /**
     * Regularized Incomplete Beta Function I_x(a, b)
     */
    function incompleteBeta(x, a, b) {
        if (x <= 0) return 0;
        if (x >= 1) return 1;

        const bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
        if (x < (a + 1) / (a + b + 2)) {
            return bt * betaContinuedFraction(x, a, b) / a;
        } else {
            return 1 - (bt * betaContinuedFraction(1 - x, b, a) / b);
        }
    }

    function betaContinuedFraction(x, a, b) {
        const MAXIT = 100, EPS = 3.0e-7;
        let qab = a + b, qap = a + 1, qam = a - 1;
        let c = 1, d = 1 - qab * x / qap;
        if (Math.abs(d) < 1e-30) d = 1e-30;
        d = 1 / d;
        let h = d;

        for (let m = 1; m <= MAXIT; m++) {
            let m2 = 2 * m;
            let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
            d = 1 + aa * d;
            if (Math.abs(d) < 1e-30) d = 1e-30;
            c = 1 + aa / c;
            if (Math.abs(c) < 1e-30) c = 1e-30;
            d = 1 / d;
            h *= d * c;

            aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
            d = 1 + aa * d;
            if (Math.abs(d) < 1e-30) d = 1e-30;
            c = 1 + aa / c;
            if (Math.abs(c) < 1e-30) c = 1e-30;
            d = 1 / d;
            let del = d * c;
            h *= del;
            if (Math.abs(del - 1) < EPS) break;
        }
        return h;
    }

    /**
     * Student's t distribution two-tailed p-value calculation
     */
    function tTestPValue(tStat, df) {
        if (df <= 0) return 1.0;
        const absT = Math.abs(tStat);
        const x = df / (df + absT * absT);
        const p1 = 0.5 * incompleteBeta(x, df / 2, 0.5);
        return Math.min(1.0, Math.max(0.0, 2 * p1));
    }

    /**
     * Fisher's F-distribution right-tail p-value calculation P(F >= fVal)
     */
    function fTestPValue(fVal, df1, df2) {
        if (fVal <= 0 || df1 <= 0 || df2 <= 0) return 1.0;
        const x = df2 / (df2 + df1 * fVal);
        return Math.min(1.0, Math.max(0.0, incompleteBeta(x, df2 / 2, df1 / 2)));
    }

    /**
     * Studentized Range (q) critical value approximation for Post-Hoc Tests
     */
    function getStudentizedRangeQ(alpha, k, df) {
        const zAlpha = alpha === 0.01 ? 2.576 : (alpha === 0.1 ? 1.645 : 1.960);
        let qInf = zAlpha * Math.sqrt(2) + Math.log(k) * 0.75 + (k - 2) * 0.15;
        if (k === 2) qInf = zAlpha * Math.sqrt(2);
        const dfFactor = 1 + (1.2 / df) + (1.5 / (df * df));
        return qInf * dfFactor;
    }

    // --- Post-Hoc Letter Grouping Algorithm ---

    function calculatePostHocLetters(groups, msWithin, dfWithin, testType = 'hsd', alpha = 0.05) {
        const k = groups.length;
        if (k < 2) return groups.map(g => ({ ...g, letter: 'a' }));

        const sorted = [...groups].map((g, idx) => ({ ...g, origIndex: idx }))
            .sort((a, b) => b.mean - a.mean);

        const isDiffSignificant = (i, j) => {
            const meanDiff = Math.abs(sorted[i].mean - sorted[j].mean);
            const seDiff = Math.sqrt((sorted[i].sd * sorted[i].sd / sorted[i].n) + (sorted[j].sd * sorted[j].sd / sorted[j].n));
            const stepDistance = Math.abs(i - j) + 1;

            let critVal = 0;
            if (testType === 'lsd') {
                const tCrit = 1.96 + (1.2 / dfWithin);
                critVal = tCrit * seDiff;
            } else if (testType === 'mrt') {
                const qDuncan = getStudentizedRangeQ(alpha, stepDistance, dfWithin) * 0.88;
                critVal = qDuncan * (seDiff / Math.sqrt(2));
            } else { // Tukey's HSD
                const qTukey = getStudentizedRangeQ(alpha, k, dfWithin);
                critVal = (qTukey / Math.sqrt(2)) * seDiff;
            }

            return meanDiff > critVal;
        };

        const subsets = [];
        for (let i = 0; i < k; i++) {
            let subset = [i];
            for (let j = i + 1; j < k; j++) {
                let fits = true;
                for (let member of subset) {
                    if (isDiffSignificant(member, j)) {
                        fits = false;
                        break;
                    }
                }
                if (fits) subset.push(j);
            }
            subsets.push(subset);
        }

        const minimalSubsets = subsets.filter((sub, idx) => {
            return !subsets.some((other, oIdx) => oIdx !== idx && sub.every(elem => other.includes(elem)) && other.length > sub.length);
        });

        const letterChars = ['a', 'b', 'c', 'd', 'e', 'f'];
        const groupLetters = Array(k).fill('');

        minimalSubsets.forEach((subset, sIdx) => {
            const letter = letterChars[sIdx % letterChars.length];
            subset.forEach(groupRank => {
                groupLetters[groupRank] += letter;
            });
        });

        const result = Array(k);
        sorted.forEach((item, rank) => {
            result[item.origIndex] = {
                ...item,
                letter: groupLetters[rank] || 'a'
            };
        });

        return result;
    }

    // --- Geometry & Matrix Mathematics ---

    /**
     * Calculates Euclidean 2D distance between two points (x1,y1) and (x2,y2)
     */
    function euclideanDistance(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    }

    function generateConfidenceEllipse(meanX, meanY, varX, varY, covXY, confidenceLevel = 0.95, numPoints = 60) {
        const chiSquare2df = confidenceLevel === 0.99 ? 9.210 : (confidenceLevel === 0.90 ? 4.605 : 5.991);

        const trace = varX + varY;
        const det = varX * varY - covXY * covXY;
        const term = Math.sqrt(Math.max(0, (trace * trace) / 4 - det));

        const lambda1 = Math.max(0, trace / 2 + term);
        const lambda2 = Math.max(0, trace / 2 - term);

        const a = Math.sqrt(chiSquare2df * lambda1);
        const b = Math.sqrt(chiSquare2df * lambda2);

        let theta = 0;
        if (covXY !== 0) {
            theta = 0.5 * Math.atan2(2 * covXY, varX - varY);
        } else if (varX < varY) {
            theta = Math.PI / 2;
        }

        const points = [];
        for (let i = 0; i <= numPoints; i++) {
            const alpha = (i / numPoints) * 2 * Math.PI;
            const px = a * Math.cos(alpha);
            const py = b * Math.sin(alpha);

            const rotX = meanX + px * Math.cos(theta) - py * Math.sin(theta);
            const rotY = meanY + px * Math.sin(theta) + py * Math.cos(theta);

            points.push({ x: rotX, y: rotY });
        }

        return { points, semiMajor: a, semiMinor: b, rotationDeg: (theta * 180) / Math.PI };
    }

    function calculateMANOVAStats(groups) {
        const k = groups.length;
        let totalN = 0;
        let grandMeanY1 = 0;
        let grandMeanY2 = 0;

        groups.forEach(g => {
            totalN += g.n;
            grandMeanY1 += g.n * g.meanY1;
            grandMeanY2 += g.n * g.meanY2;
        });

        grandMeanY1 /= totalN;
        grandMeanY2 /= totalN;

        let h11 = 0, h22 = 0, h12 = 0;
        groups.forEach(g => {
            const dy1 = g.meanY1 - grandMeanY1;
            const dy2 = g.meanY2 - grandMeanY2;
            h11 += g.n * dy1 * dy1;
            h22 += g.n * dy2 * dy2;
            h12 += g.n * dy1 * dy2;
        });

        let e11 = 0, e22 = 0, e12 = 0;
        groups.forEach(g => {
            e11 += (g.n - 1) * g.varY1;
            e22 += (g.n - 1) * g.varY2;
            e12 += (g.n - 1) * g.covY1Y2;
        });

        const detE = e11 * e22 - e12 * e12;
        const detEH = (e11 + h11) * (e22 + h22) - (e12 + h12) * (e12 + h12);
        const wilksLambda = detEH > 0 ? Math.min(1.0, Math.max(0.0, detE / detEH)) : 1.0;

        const invEH11 = (e22 + h22) / detEH;
        const invEH22 = (e11 + h11) / detEH;
        const invEH12 = -(e12 + h12) / detEH;

        const pillaiTrace = Math.min(2.0, Math.max(0.0,
            h11 * invEH11 + h12 * invEH12 + h12 * invEH12 + h22 * invEH22
        ));

        const p = 2;
        const q = k - 1;
        const dfError = totalN - k;

        const s = Math.sqrt((p * p * q * q - 4) / (p * p + q * q - 5 || 1));
        const df1 = p * q;
        const df2 = (dfError - (p - q + 1) / 2) * s - (p * q - 2) / 2;
        const lambdaPow = Math.pow(wilksLambda, 1 / (s || 1));
        const fApprox = Math.max(0, ((1 - lambdaPow) / (lambdaPow || 1e-6)) * (df2 / df1));
        const pVal = fTestPValue(fApprox, df1, Math.max(1, df2));

        return {
            wilksLambda,
            pillaiTrace,
            fApprox,
            df1,
            df2: Math.round(df2),
            pValue: pVal,
            grandMeanY1,
            grandMeanY2
        };
    }

    function calculateANCOVA(groups, betaCovariate) {
        const k = groups.length;
        let totalN = 0;
        let grandMeanX = 0;
        let grandMeanY = 0;

        groups.forEach(g => {
            totalN += g.n;
            grandMeanX += g.n * g.meanX;
            grandMeanY += g.n * g.rawMeanY;
        });
        grandMeanX /= totalN;
        grandMeanY /= totalN;

        const adjustedGroups = groups.map(g => {
            const adjMeanY = g.rawMeanY - betaCovariate * (g.meanX - grandMeanX);
            return {
                ...g,
                adjMeanY,
                deviationX: g.meanX - grandMeanX
            };
        });

        let ssBetweenAdj = 0;
        let ssError = 0;
        adjustedGroups.forEach(g => {
            ssBetweenAdj += g.n * Math.pow(g.adjMeanY - grandMeanY, 2);
            ssError += (g.n - 1) * (g.sd * g.sd);
        });

        const dfGroup = k - 1;
        const dfError = totalN - k - 1;
        const msGroupAdj = ssBetweenAdj / dfGroup;
        const msError = ssError / (dfError || 1);

        const fStatAdj = msGroupAdj / (msError || 1e-6);
        const pValueAdj = fTestPValue(fStatAdj, dfGroup, dfError);

        return {
            adjustedGroups,
            grandMeanX,
            grandMeanY,
            ssBetweenAdj,
            ssError,
            fStatAdj,
            pValueAdj,
            dfGroup,
            dfError
        };
    }

    return {
        normalPDF,
        normalCDF,
        inverseNormalCDF,
        tTestPValue,
        fTestPValue,
        getStudentizedRangeQ,
        calculatePostHocLetters,
        euclideanDistance,
        generateConfidenceEllipse,
        calculateMANOVAStats,
        calculateANCOVA
    };

})();
