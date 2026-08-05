/**
 * Main Controller Script for Interactive Statistical Test Simulator
 * Handles UI events, Chart.js / Canvas rendering, slider state updates, and stat outputs.
 * Features enhanced graphic visual designs for Two-Way ANOVA, MANOVA, and ANCOVA.
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- State Store for all 7 Statistical Modules ---
    const state = {
        activeModule: 1,

        // Module 1: One-Sample t-test
        mod1: { sampleMean: 105, sampleSD: 15, sampleN: 30, popMean: 100 },

        // Module 2: Paired t-test
        mod2: { mean1: 100, mean2: 108, sd1: 15, sd2: 16, n: 35, r: 0.70 },

        // Module 3: Independent t-test
        mod3: { mean1: 95, mean2: 105, sd1: 12, sd2: 14, n1: 40, n2: 45 },

        // Module 4: One-Way ANOVA
        mod4: {
            k: 3,
            groups: [
                { id: 1, name: 'Group 1', mean: 100, sd: 10, n: 30, color: '#6366f1' },
                { id: 2, name: 'Group 2', mean: 108, sd: 12, n: 30, color: '#10b981' },
                { id: 3, name: 'Group 3', mean: 118, sd: 15, n: 30, color: '#f59e0b' },
                { id: 4, name: 'Group 4', mean: 95,  sd: 11, n: 30, color: '#ec4899' }
            ],
            postHoc: 'hsd',
            alpha: 0.05
        },

        // Module 5: Two-Way ANOVA (Dual View Mode: 'line' or 'distribution')
        mod5: {
            viewMode: 'line', // 'line' or 'distribution'
            mainA: 10,
            mainB: 8,
            interaction: 15,
            sdA1B1: 10,
            sdA1B2: 12,
            sdA2B1: 11,
            sdA2B2: 14,
            n: 25,
            postHoc: 'hsd'
        },

        // Module 6: MANOVA
        mod6: {
            g1MeanY1: 100, g1MeanY2: 50, g1SdY1: 10, g1SdY2: 8,
            g2MeanY1: 112, g2MeanY2: 65, g2SdY1: 14, g2SdY2: 12,
            g3MeanY1: 95,  g3MeanY2: 58, g3SdY1: 11, g3SdY2: 9,
            covariation: 0.65,
            n: 40
        },

        // Module 7: ANCOVA
        mod7: {
            beta: 0.75,
            g1MeanY: 100, g1MeanX: 50, g1Sd: 10,
            g2MeanY: 115, g2MeanX: 62, g2Sd: 13,
            g3MeanY: 108, g3MeanX: 55, g3Sd: 11,
            n: 35
        },

        // Module 8: Type I & Type II Error Simulator
        mod8: {
            alpha: 0.05,
            effectSize: 8,
            sd: 15,
            n: 30
        }
    };

    let mainChart = null;

    // --- DOM Elements ---
    const navItems = document.querySelectorAll('.nav-item');
    const moduleTitle = document.getElementById('module-title');
    const moduleDescription = document.getElementById('module-description');
    const controlsContainer = document.getElementById('controls-container');
    const canvas = document.getElementById('statChart');
    const ctx = canvas.getContext('2d');

    // Stat Output elements
    const outStatVal = document.getElementById('out-stat-val');
    const outStatLabel = document.getElementById('out-stat-label');
    const outPVal = document.getElementById('out-p-val');
    const outPBadge = document.getElementById('out-p-badge');
    const outDfVal = document.getElementById('out-df-val');
    const outEffectVal = document.getElementById('out-effect-val');
    const outEffectLabel = document.getElementById('out-effect-label');
    const outConclusion = document.getElementById('out-conclusion');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const modId = parseInt(item.getAttribute('data-module'), 10);
            setActiveModule(modId);
        });
    });

    function setActiveModule(modId) {
        state.activeModule = modId;
        navItems.forEach(item => {
            if (parseInt(item.getAttribute('data-module'), 10) === modId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        renderControlPanel(modId);
        updateModuleVisualization();
    }

    // --- Render Control Panels Dynamically ---
    function renderControlPanel(modId) {
        controlsContainer.innerHTML = '';

        switch (modId) {
            case 1:
                moduleTitle.textContent = '1. One-Sample t-Test';
                moduleDescription.textContent = 'Compares sample mean against population mean with vertical mean distance indicators.';
                controlsContainer.innerHTML = `
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        ${createSliderHTML('mod1-sampleMean', 'Sample Mean (x̄)', state.mod1.sampleMean, 70, 130, 1)}
                        ${createSliderHTML('mod1-popMean', 'Population Mean (μ₀)', state.mod1.popMean, 70, 130, 1)}
                        ${createSliderHTML('mod1-sampleSD', 'Sample SD (s)', state.mod1.sampleSD, 5, 30, 1)}
                        ${createSliderHTML('mod1-sampleN', 'Sample Size (N)', state.mod1.sampleN, 5, 200, 1)}
                    </div>
                `;
                bindSliderEvent('mod1-sampleMean', val => { state.mod1.sampleMean = val; updateModuleVisualization(); });
                bindSliderEvent('mod1-popMean', val => { state.mod1.popMean = val; updateModuleVisualization(); });
                bindSliderEvent('mod1-sampleSD', val => { state.mod1.sampleSD = val; updateModuleVisualization(); });
                bindSliderEvent('mod1-sampleN', val => { state.mod1.sampleN = val; updateModuleVisualization(); });
                break;

            case 2:
                moduleTitle.textContent = '2. Paired t-Test (Repeated Measures)';
                moduleDescription.textContent = 'Separate SD for Time 1 and Time 2 with mean difference distance indicators.';
                controlsContainer.innerHTML = `
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        ${createSliderHTML('mod2-mean1', 'Time 1 Mean (x̄₁)', state.mod2.mean1, 70, 130, 1)}
                        ${createSliderHTML('mod2-mean2', 'Time 2 Mean (x̄₂)', state.mod2.mean2, 70, 130, 1)}
                        ${createSliderHTML('mod2-r', 'Pair Correlation (r)', state.mod2.r, 0, 0.95, 0.05)}
                        ${createSliderHTML('mod2-sd1', 'Time 1 SD (s₁)', state.mod2.sd1, 5, 30, 1)}
                        ${createSliderHTML('mod2-sd2', 'Time 2 SD (s₂)', state.mod2.sd2, 5, 30, 1)}
                        ${createSliderHTML('mod2-n', 'Pairs Count (N)', state.mod2.n, 5, 150, 1)}
                    </div>
                `;
                bindSliderEvent('mod2-mean1', val => { state.mod2.mean1 = val; updateModuleVisualization(); });
                bindSliderEvent('mod2-mean2', val => { state.mod2.mean2 = val; updateModuleVisualization(); });
                bindSliderEvent('mod2-r', val => { state.mod2.r = val; updateModuleVisualization(); });
                bindSliderEvent('mod2-sd1', val => { state.mod2.sd1 = val; updateModuleVisualization(); });
                bindSliderEvent('mod2-sd2', val => { state.mod2.sd2 = val; updateModuleVisualization(); });
                bindSliderEvent('mod2-n', val => { state.mod2.n = val; updateModuleVisualization(); });
                break;

            case 3:
                moduleTitle.textContent = '3. Independent Two-Sample t-Test';
                moduleDescription.textContent = 'Separate SD controls for Group 1 and Group 2 with mean difference indicator.';
                controlsContainer.innerHTML = `
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        ${createSliderHTML('mod3-mean1', 'Group 1 Mean (x̄₁)', state.mod3.mean1, 70, 130, 1)}
                        ${createSliderHTML('mod3-sd1', 'Group 1 SD (s₁)', state.mod3.sd1, 5, 30, 1)}
                        ${createSliderHTML('mod3-n1', 'Group 1 Size (N₁)', state.mod3.n1, 5, 200, 1)}
                        ${createSliderHTML('mod3-mean2', 'Group 2 Mean (x̄₂)', state.mod3.mean2, 70, 130, 1)}
                        ${createSliderHTML('mod3-sd2', 'Group 2 SD (s₂)', state.mod3.sd2, 5, 30, 1)}
                        ${createSliderHTML('mod3-n2', 'Group 2 Size (N₂)', state.mod3.n2, 5, 200, 1)}
                    </div>
                `;
                bindSliderEvent('mod3-mean1', val => { state.mod3.mean1 = val; updateModuleVisualization(); });
                bindSliderEvent('mod3-sd1', val => { state.mod3.sd1 = val; updateModuleVisualization(); });
                bindSliderEvent('mod3-n1', val => { state.mod3.n1 = val; updateModuleVisualization(); });
                bindSliderEvent('mod3-mean2', val => { state.mod3.mean2 = val; updateModuleVisualization(); });
                bindSliderEvent('mod3-sd2', val => { state.mod3.sd2 = val; updateModuleVisualization(); });
                bindSliderEvent('mod3-n2', val => { state.mod3.n2 = val; updateModuleVisualization(); });
                break;

            case 4:
                moduleTitle.textContent = '4. One-Way ANOVA (Individual SD per Group)';
                moduleDescription.textContent = 'Adjust SD for every group separately. Visual dashed lines show distance (|x̄ᵢ - X̄_grand|) from Grand Mean.';
                controlsContainer.innerHTML = `
                    <div class="mb-4 flex flex-wrap items-center justify-between gap-4 bg-slate-800/80 p-3 rounded-lg border border-slate-700">
                        <div class="flex items-center gap-3">
                            <label class="text-sm font-semibold text-slate-300">Post-Hoc Test Method:</label>
                            <select id="mod4-posthoc-select" class="bg-slate-900 border border-slate-700 text-indigo-400 font-semibold text-sm rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 outline-none">
                                <option value="hsd" ${state.mod4.postHoc === 'hsd' ? 'selected' : ''}>Tukey's HSD (Honest Significant Difference)</option>
                                <option value="mrt" ${state.mod4.postHoc === 'mrt' ? 'selected' : ''}>Duncan's MRT (Multiple Range Test)</option>
                                <option value="lsd" ${state.mod4.postHoc === 'lsd' ? 'selected' : ''}>Fisher's LSD (Least Significant Difference)</option>
                            </select>
                        </div>
                        <div class="flex items-center gap-2">
                            <label class="text-sm font-semibold text-slate-300">Active Groups:</label>
                            <button id="mod4-k3-btn" class="px-3 py-1 rounded text-xs font-bold ${state.mod4.k === 3 ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-400'}">3 Groups</button>
                            <button id="mod4-k4-btn" class="px-3 py-1 rounded text-xs font-bold ${state.mod4.k === 4 ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-400'}">4 Groups</button>
                        </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                        <div class="p-2 bg-indigo-950/30 rounded-lg border border-indigo-800/40 space-y-2">
                            <span class="text-xs font-bold text-indigo-400">Group 1 Parameters</span>
                            ${createSliderHTML('mod4-g1-mean', 'G1 Mean', state.mod4.groups[0].mean, 70, 130, 1)}
                            ${createSliderHTML('mod4-g1-sd', 'G1 SD (s₁)', state.mod4.groups[0].sd, 3, 25, 1)}
                        </div>
                        <div class="p-2 bg-emerald-950/30 rounded-lg border border-emerald-800/40 space-y-2">
                            <span class="text-xs font-bold text-emerald-400">Group 2 Parameters</span>
                            ${createSliderHTML('mod4-g2-mean', 'G2 Mean', state.mod4.groups[1].mean, 70, 130, 1)}
                            ${createSliderHTML('mod4-g2-sd', 'G2 SD (s₂)', state.mod4.groups[1].sd, 3, 25, 1)}
                        </div>
                        <div class="p-2 bg-amber-950/30 rounded-lg border border-amber-800/40 space-y-2">
                            <span class="text-xs font-bold text-amber-400">Group 3 Parameters</span>
                            ${createSliderHTML('mod4-g3-mean', 'G3 Mean', state.mod4.groups[2].mean, 70, 130, 1)}
                            ${createSliderHTML('mod4-g3-sd', 'G3 SD (s₃)', state.mod4.groups[2].sd, 3, 25, 1)}
                        </div>
                        ${state.mod4.k === 4 ? `
                        <div class="p-2 bg-pink-950/30 rounded-lg border border-pink-800/40 space-y-2">
                            <span class="text-xs font-bold text-pink-400">Group 4 Parameters</span>
                            ${createSliderHTML('mod4-g4-mean', 'G4 Mean', state.mod4.groups[3].mean, 70, 130, 1)}
                            ${createSliderHTML('mod4-g4-sd', 'G4 SD (s₄)', state.mod4.groups[3].sd, 3, 25, 1)}
                        </div>
                        ` : ''}
                    </div>
                    <div class="mt-3">
                        ${createSliderHTML('mod4-n', 'Sample Size per Group (N)', state.mod4.groups[0].n, 5, 100, 1)}
                    </div>
                `;

                document.getElementById('mod4-posthoc-select').addEventListener('change', e => {
                    state.mod4.postHoc = e.target.value;
                    updateModuleVisualization();
                });
                document.getElementById('mod4-k3-btn').addEventListener('click', () => {
                    state.mod4.k = 3;
                    renderControlPanel(4);
                    updateModuleVisualization();
                });
                document.getElementById('mod4-k4-btn').addEventListener('click', () => {
                    state.mod4.k = 4;
                    renderControlPanel(4);
                    updateModuleVisualization();
                });

                bindSliderEvent('mod4-g1-mean', val => { state.mod4.groups[0].mean = val; updateModuleVisualization(); });
                bindSliderEvent('mod4-g1-sd', val => { state.mod4.groups[0].sd = val; updateModuleVisualization(); });
                bindSliderEvent('mod4-g2-mean', val => { state.mod4.groups[1].mean = val; updateModuleVisualization(); });
                bindSliderEvent('mod4-g2-sd', val => { state.mod4.groups[1].sd = val; updateModuleVisualization(); });
                bindSliderEvent('mod4-g3-mean', val => { state.mod4.groups[2].mean = val; updateModuleVisualization(); });
                bindSliderEvent('mod4-g3-sd', val => { state.mod4.groups[2].sd = val; updateModuleVisualization(); });
                if (state.mod4.k === 4) {
                    bindSliderEvent('mod4-g4-mean', val => { state.mod4.groups[3].mean = val; updateModuleVisualization(); });
                    bindSliderEvent('mod4-g4-sd', val => { state.mod4.groups[3].sd = val; updateModuleVisualization(); });
                }
                bindSliderEvent('mod4-n', val => {
                    state.mod4.groups.forEach(g => g.n = val);
                    updateModuleVisualization();
                });
                break;

            case 5:
                moduleTitle.textContent = '5. Two-Way Factorial ANOVA (Enhanced Graphic & Dual View)';
                moduleDescription.textContent = 'Features interactive shaded interaction zone and view toggle between Line Plot and Cell Distributions.';
                controlsContainer.innerHTML = `
                    <div class="mb-4 flex items-center justify-between bg-slate-800/80 p-3 rounded-lg border border-slate-700">
                        <div class="flex items-center gap-3">
                            <span class="text-sm font-semibold text-slate-300">Graphic View Mode:</span>
                            <button id="mod5-view-line" class="px-3 py-1.5 rounded-lg text-xs font-bold ${state.mod5.viewMode === 'line' ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-400'}">
                                Interaction Line Plot (Shaded Gap)
                            </button>
                            <button id="mod5-view-dist" class="px-3 py-1.5 rounded-lg text-xs font-bold ${state.mod5.viewMode === 'distribution' ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-400'}">
                                Subgroup Distribution Curves (4 Cells)
                            </button>
                        </div>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        ${createSliderHTML('mod5-mainA', 'Main Effect Factor A', state.mod5.mainA, 0, 30, 1)}
                        ${createSliderHTML('mod5-mainB', 'Main Effect Factor B', state.mod5.mainB, 0, 30, 1)}
                        ${createSliderHTML('mod5-interaction', 'Interaction Effect (A×B)', state.mod5.interaction, -30, 30, 1)}
                    </div>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                        ${createSliderHTML('mod5-sdA1B1', 'Cell A1B1 SD', state.mod5.sdA1B1, 3, 25, 1)}
                        ${createSliderHTML('mod5-sdA1B2', 'Cell A1B2 SD', state.mod5.sdA1B2, 3, 25, 1)}
                        ${createSliderHTML('mod5-sdA2B1', 'Cell A2B1 SD', state.mod5.sdA2B1, 3, 25, 1)}
                        ${createSliderHTML('mod5-sdA2B2', 'Cell A2B2 SD', state.mod5.sdA2B2, 3, 25, 1)}
                    </div>
                    <div class="mt-3">
                        ${createSliderHTML('mod5-n', 'Cell Size (N)', state.mod5.n, 5, 100, 1)}
                    </div>
                `;

                document.getElementById('mod5-view-line').addEventListener('click', () => {
                    state.mod5.viewMode = 'line';
                    renderControlPanel(5);
                    updateModuleVisualization();
                });
                document.getElementById('mod5-view-dist').addEventListener('click', () => {
                    state.mod5.viewMode = 'distribution';
                    renderControlPanel(5);
                    updateModuleVisualization();
                });

                bindSliderEvent('mod5-mainA', val => { state.mod5.mainA = val; updateModuleVisualization(); });
                bindSliderEvent('mod5-mainB', val => { state.mod5.mainB = val; updateModuleVisualization(); });
                bindSliderEvent('mod5-interaction', val => { state.mod5.interaction = val; updateModuleVisualization(); });
                bindSliderEvent('mod5-sdA1B1', val => { state.mod5.sdA1B1 = val; updateModuleVisualization(); });
                bindSliderEvent('mod5-sdA1B2', val => { state.mod5.sdA1B2 = val; updateModuleVisualization(); });
                bindSliderEvent('mod5-sdA2B1', val => { state.mod5.sdA2B1 = val; updateModuleVisualization(); });
                bindSliderEvent('mod5-sdA2B2', val => { state.mod5.sdA2B2 = val; updateModuleVisualization(); });
                bindSliderEvent('mod5-n', val => { state.mod5.n = val; updateModuleVisualization(); });
                break;

            case 6:
                moduleTitle.textContent = '6. MANOVA (Between-Group Bounding Polygon & Vector Geometry)';
                moduleDescription.textContent = 'Enhanced Graphic: Highlights Between-Group Variance Polygon (H matrix area) and Centroid Distance Vectors.';
                controlsContainer.innerHTML = `
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <!-- Group 1 -->
                        <div class="p-3 bg-indigo-950/30 rounded-lg border border-indigo-800/40 space-y-2">
                            <span class="text-xs font-bold text-indigo-400">Group 1 Parameters</span>
                            ${createSliderHTML('mod6-g1y1', 'G1 DV1 Mean', state.mod6.g1MeanY1, 70, 130, 1)}
                            ${createSliderHTML('mod6-g1y2', 'G1 DV2 Mean', state.mod6.g1MeanY2, 30, 90, 1)}
                            ${createSliderHTML('mod6-g1sdy1', 'G1 DV1 SD', state.mod6.g1SdY1, 3, 25, 1)}
                            ${createSliderHTML('mod6-g1sdy2', 'G1 DV2 SD', state.mod6.g1SdY2, 3, 25, 1)}
                        </div>
                        <!-- Group 2 -->
                        <div class="p-3 bg-emerald-950/30 rounded-lg border border-emerald-800/40 space-y-2">
                            <span class="text-xs font-bold text-emerald-400">Group 2 Parameters</span>
                            ${createSliderHTML('mod6-g2y1', 'G2 DV1 Mean', state.mod6.g2MeanY1, 70, 130, 1)}
                            ${createSliderHTML('mod6-g2y2', 'G2 DV2 Mean', state.mod6.g2MeanY2, 30, 90, 1)}
                            ${createSliderHTML('mod6-g2sdy1', 'G2 DV1 SD', state.mod6.g2SdY1, 3, 25, 1)}
                            ${createSliderHTML('mod6-g2sdy2', 'G2 DV2 SD', state.mod6.g2SdY2, 3, 25, 1)}
                        </div>
                        <!-- Group 3 -->
                        <div class="p-3 bg-amber-950/30 rounded-lg border border-amber-800/40 space-y-2">
                            <span class="text-xs font-bold text-amber-400">Group 3 Parameters</span>
                            ${createSliderHTML('mod6-g3y1', 'G3 DV1 Mean', state.mod6.g3MeanY1, 70, 130, 1)}
                            ${createSliderHTML('mod6-g3y2', 'G3 DV2 Mean', state.mod6.g3MeanY2, 30, 90, 1)}
                            ${createSliderHTML('mod6-g3sdy1', 'G3 DV1 SD', state.mod6.g3SdY1, 3, 25, 1)}
                            ${createSliderHTML('mod6-g3sdy2', 'G3 DV2 SD', state.mod6.g3SdY2, 3, 25, 1)}
                        </div>
                    </div>
                    <div class="mt-3">
                        ${createSliderHTML('mod6-cov', 'DV1-DV2 Covariance (r)', state.mod6.covariation, -0.9, 0.9, 0.05)}
                    </div>
                `;
                bindSliderEvent('mod6-g1y1', val => { state.mod6.g1MeanY1 = val; updateModuleVisualization(); });
                bindSliderEvent('mod6-g1y2', val => { state.mod6.g1MeanY2 = val; updateModuleVisualization(); });
                bindSliderEvent('mod6-g1sdy1', val => { state.mod6.g1SdY1 = val; updateModuleVisualization(); });
                bindSliderEvent('mod6-g1sdy2', val => { state.mod6.g1SdY2 = val; updateModuleVisualization(); });

                bindSliderEvent('mod6-g2y1', val => { state.mod6.g2MeanY1 = val; updateModuleVisualization(); });
                bindSliderEvent('mod6-g2y2', val => { state.mod6.g2MeanY2 = val; updateModuleVisualization(); });
                bindSliderEvent('mod6-g2sdy1', val => { state.mod6.g2SdY1 = val; updateModuleVisualization(); });
                bindSliderEvent('mod6-g2sdy2', val => { state.mod6.g2SdY2 = val; updateModuleVisualization(); });

                bindSliderEvent('mod6-g3y1', val => { state.mod6.g3MeanY1 = val; updateModuleVisualization(); });
                bindSliderEvent('mod6-g3y2', val => { state.mod6.g3MeanY2 = val; updateModuleVisualization(); });
                bindSliderEvent('mod6-g3sdy1', val => { state.mod6.g3SdY1 = val; updateModuleVisualization(); });
                bindSliderEvent('mod6-g3sdy2', val => { state.mod6.g3SdY2 = val; updateModuleVisualization(); });

                bindSliderEvent('mod6-cov', val => { state.mod6.covariation = val; updateModuleVisualization(); });
                break;

            case 7:
                moduleTitle.textContent = '7. ANCOVA (Covariate Baseline Slide Projections)';
                moduleDescription.textContent = 'Enhanced Graphic: Visually slides raw group centroids along regression slopes to the Covariate Baseline (X̄_grand).';
                controlsContainer.innerHTML = `
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div class="p-3 bg-indigo-950/30 rounded-lg border border-indigo-800/40 space-y-2">
                            <span class="text-xs font-bold text-indigo-400">Group 1 Parameters</span>
                            ${createSliderHTML('mod7-g1y', 'G1 Y Mean', state.mod7.g1MeanY, 70, 130, 1)}
                            ${createSliderHTML('mod7-g1x', 'G1 Covariate X Mean', state.mod7.g1MeanX, 30, 80, 1)}
                            ${createSliderHTML('mod7-g1sd', 'G1 Error SD (s₁)', state.mod7.g1Sd, 3, 25, 1)}
                        </div>
                        <div class="p-3 bg-emerald-950/30 rounded-lg border border-emerald-800/40 space-y-2">
                            <span class="text-xs font-bold text-emerald-400">Group 2 Parameters</span>
                            ${createSliderHTML('mod7-g2y', 'G2 Y Mean', state.mod7.g2MeanY, 70, 130, 1)}
                            ${createSliderHTML('mod7-g2x', 'G2 Covariate X Mean', state.mod7.g2MeanX, 30, 80, 1)}
                            ${createSliderHTML('mod7-g2sd', 'G2 Error SD (s₂)', state.mod7.g2Sd, 3, 25, 1)}
                        </div>
                        <div class="p-3 bg-amber-950/30 rounded-lg border border-amber-800/40 space-y-2">
                            <span class="text-xs font-bold text-amber-400">Group 3 Parameters</span>
                            ${createSliderHTML('mod7-g3y', 'G3 Y Mean', state.mod7.g3MeanY, 70, 130, 1)}
                            ${createSliderHTML('mod7-g3x', 'G3 Covariate X Mean', state.mod7.g3MeanX, 30, 80, 1)}
                            ${createSliderHTML('mod7-g3sd', 'G3 Error SD (s₃)', state.mod7.g3Sd, 3, 25, 1)}
                        </div>
                    </div>
                    <div class="mt-3">
                        ${createSliderHTML('mod7-beta', 'Covariate Slope (β)', state.mod7.beta, 0, 1.5, 0.05)}
                    </div>
                `;
                bindSliderEvent('mod7-g1y', val => { state.mod7.g1MeanY = val; updateModuleVisualization(); });
                bindSliderEvent('mod7-g1x', val => { state.mod7.g1MeanX = val; updateModuleVisualization(); });
                bindSliderEvent('mod7-g1sd', val => { state.mod7.g1Sd = val; updateModuleVisualization(); });

                bindSliderEvent('mod7-g2y', val => { state.mod7.g2MeanY = val; updateModuleVisualization(); });
                bindSliderEvent('mod7-g2x', val => { state.mod7.g2MeanX = val; updateModuleVisualization(); });
                bindSliderEvent('mod7-g2sd', val => { state.mod7.g2Sd = val; updateModuleVisualization(); });

                bindSliderEvent('mod7-g3y', val => { state.mod7.g3MeanY = val; updateModuleVisualization(); });
                bindSliderEvent('mod7-g3x', val => { state.mod7.g3MeanX = val; updateModuleVisualization(); });
                bindSliderEvent('mod7-g3sd', val => { state.mod7.g3Sd = val; updateModuleVisualization(); });

                bindSliderEvent('mod7-beta', val => { state.mod7.beta = val; updateModuleVisualization(); });
                break;

            case 8:
                moduleTitle.textContent = '8. Error Rates & Statistical Power (Type I vs Type II)';
                moduleDescription.textContent = 'Interactive visualization of Type I Error (α), Type II Error (β), Confidence Level (1-α), and Statistical Power (1-β).';
                controlsContainer.innerHTML = `
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        ${createSliderHTML('mod8-alpha', 'Significance Level (α)', state.mod8.alpha, 0.005, 0.20, 0.005)}
                        ${createSliderHTML('mod8-effect', 'Effect Size (Mean Shift)', state.mod8.effectSize, 0, 25, 0.5)}
                        ${createSliderHTML('mod8-sd', 'Standard Deviation (σ)', state.mod8.sd, 5, 30, 1)}
                        ${createSliderHTML('mod8-n', 'Sample Size (N)', state.mod8.n, 5, 200, 1)}
                    </div>
                `;
                bindSliderEvent('mod8-alpha', val => { state.mod8.alpha = val; updateModuleVisualization(); });
                bindSliderEvent('mod8-effect', val => { state.mod8.effectSize = val; updateModuleVisualization(); });
                bindSliderEvent('mod8-sd', val => { state.mod8.sd = val; updateModuleVisualization(); });
                bindSliderEvent('mod8-n', val => { state.mod8.n = val; updateModuleVisualization(); });
                break;
        }
    }

    function createSliderHTML(id, label, value, min, max, step) {
        return `
            <div class="bg-slate-800/60 p-2.5 rounded-lg border border-slate-700/80 hover:border-slate-600 transition-colors">
                <div class="flex justify-between items-center mb-1">
                    <label for="${id}" class="text-xs font-semibold text-slate-300">${label}</label>
                    <span id="${id}-val" class="font-mono text-xs font-bold text-indigo-400 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-800/50">${value}</span>
                </div>
                <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}">
            </div>
        `;
    }

    function bindSliderEvent(id, callback) {
        const slider = document.getElementById(id);
        const valSpan = document.getElementById(`${id}-val`);
        if (slider) {
            slider.addEventListener('input', e => {
                const val = parseFloat(e.target.value);
                valSpan.textContent = val;
                callback(val);
            });
        }
    }

    // --- Main Chart Renderer Dispatcher ---
    function updateModuleVisualization() {
        if (mainChart) {
            mainChart.destroy();
            mainChart = null;
        }

        switch (state.activeModule) {
            case 1: renderOneSampleT(); break;
            case 2: renderPairedT(); break;
            case 3: renderIndependentT(); break;
            case 4: renderOneWayANOVA(); break;
            case 5: renderTwoWayANOVA(); break;
            case 6: renderMANOVA(); break;
            case 7: renderANCOVA(); break;
            case 8: renderErrorSimulator(); break;
        }
    }

    // --- Module 1: One-Sample t-Test ---
    function renderOneSampleT() {
        const { sampleMean, sampleSD, sampleN, popMean } = state.mod1;
        const se = sampleSD / Math.sqrt(sampleN);
        const tStat = (sampleMean - popMean) / se;
        const df = sampleN - 1;
        const pVal = StatsEngine.tTestPValue(tStat, df);
        const cohensD = (sampleMean - popMean) / sampleSD;

        const points = [];
        const minX = Math.min(sampleMean, popMean) - 4 * sampleSD;
        const maxX = Math.max(sampleMean, popMean) + 4 * sampleSD;
        const step = (maxX - minX) / 100;

        for (let x = minX; x <= maxX; x += step) {
            points.push({ x: parseFloat(x.toFixed(2)), y: StatsEngine.normalPDF(x, sampleMean, sampleSD) });
        }

        const samplePeakY = StatsEngine.normalPDF(sampleMean, sampleMean, sampleSD);

        mainChart = new Chart(ctx, {
            type: 'line',
            data: {
                datasets: [
                    {
                        label: `Sample Distribution (x̄ = ${sampleMean}, s = ${sampleSD})`,
                        data: points,
                        borderColor: '#6366f1',
                        backgroundColor: 'rgba(99, 102, 241, 0.18)',
                        fill: true,
                        tension: 0.4,
                        borderWidth: 3,
                        pointRadius: 0
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: '#cbd5e1', font: { weight: '600' } } },
                    annotation: {
                        annotations: {
                            popMeanLine: {
                                type: 'line',
                                xMin: popMean,
                                xMax: popMean,
                                borderColor: '#ef4444',
                                borderWidth: 2.5,
                                borderDash: [6, 6],
                                label: { display: true, content: `Pop Mean μ₀ = ${popMean}`, position: 'start', backgroundColor: '#ef4444', color: '#ffffff', font: { weight: 'bold', size: 11 } }
                            },
                            sampleMeanLine: {
                                type: 'line',
                                xMin: sampleMean,
                                xMax: sampleMean,
                                borderColor: '#6366f1',
                                borderWidth: 2.5,
                                borderDash: [4, 4],
                                label: { display: true, content: `Sample x̄ = ${sampleMean}`, position: 'end', backgroundColor: '#6366f1', color: '#ffffff', font: { weight: 'bold', size: 11 } }
                            },
                            distanceLabel: {
                                type: 'label',
                                xValue: (sampleMean + popMean) / 2,
                                yValue: samplePeakY * 0.5,
                                backgroundColor: 'rgba(30, 41, 59, 0.9)',
                                borderColor: '#818cf8',
                                borderWidth: 1,
                                content: `Diff |x̄ - μ₀| = ${Math.abs(sampleMean - popMean).toFixed(1)}`,
                                color: '#a5b4fc',
                                font: { weight: 'bold', size: 11 },
                                borderRadius: 6,
                                padding: 4
                            }
                        }
                    }
                },
                scales: {
                    x: { type: 'linear', grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
                    y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } }
                }
            }
        });

        updateOutputs({
            statLabel: 't-Statistic',
            statVal: tStat.toFixed(3),
            pVal,
            df,
            effectLabel: "Cohen's d",
            effectVal: cohensD.toFixed(3),
            conclusion: pVal < 0.05
                ? `Significant difference detected (t = ${tStat.toFixed(2)}, p < 0.05). The sample mean (${sampleMean}) deviates significantly from population mean (${popMean}).`
                : `No significant difference (t = ${tStat.toFixed(2)}, p = ${pVal.toFixed(3)}). The sample mean is consistent with population mean (${popMean}).`
        });
    }

    // --- Module 2: Paired t-Test ---
    function renderPairedT() {
        const { mean1, mean2, sd1, sd2, n, r } = state.mod2;
        const meanDiff = mean1 - mean2;
        const sdDiff = Math.sqrt(Math.max(0.1, sd1 * sd1 + sd2 * sd2 - 2 * r * sd1 * sd2));
        const seDiff = sdDiff / Math.sqrt(n);
        const tStat = meanDiff / seDiff;
        const df = n - 1;
        const pVal = StatsEngine.tTestPValue(tStat, df);
        const cohensD = meanDiff / sdDiff;

        const minX = Math.min(mean1, mean2, meanDiff) - 30;
        const maxX = Math.max(mean1, mean2, meanDiff) + 30;
        const step = (maxX - minX) / 100;

        const g1Points = [], g2Points = [], diffPoints = [];
        for (let x = minX; x <= maxX; x += step) {
            g1Points.push({ x, y: StatsEngine.normalPDF(x, mean1, sd1) });
            g2Points.push({ x, y: StatsEngine.normalPDF(x, mean2, sd2) });
            diffPoints.push({ x, y: StatsEngine.normalPDF(x, meanDiff, sdDiff / Math.sqrt(n)) });
        }

        mainChart = new Chart(ctx, {
            type: 'line',
            data: {
                datasets: [
                    { label: `Time 1 (x̄₁ = ${mean1}, s₁ = ${sd1})`, data: g1Points, borderColor: '#6366f1', fill: false, borderWidth: 2.5, pointRadius: 0 },
                    { label: `Time 2 (x̄₂ = ${mean2}, s₂ = ${sd2})`, data: g2Points, borderColor: '#10b981', fill: false, borderWidth: 2.5, pointRadius: 0 },
                    { label: `Pair Difference d ~ N(${meanDiff.toFixed(1)}, s_d)`, data: diffPoints, borderColor: '#f59e0b', backgroundColor: 'rgba(245, 158, 11, 0.2)', fill: true, borderWidth: 3, pointRadius: 0 }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: '#cbd5e1' } },
                    annotation: {
                        annotations: {
                            mean1Line: { type: 'line', xMin: mean1, xMax: mean1, borderColor: '#6366f1', borderWidth: 2, borderDash: [4, 4] },
                            mean2Line: { type: 'line', xMin: mean2, xMax: mean2, borderColor: '#10b981', borderWidth: 2, borderDash: [4, 4] },
                            diffDistLabel: {
                                type: 'label',
                                xValue: (mean1 + mean2) / 2,
                                yValue: StatsEngine.normalPDF(mean1, mean1, sd1) * 0.6,
                                backgroundColor: 'rgba(30, 41, 59, 0.9)',
                                borderColor: '#f59e0b',
                                borderWidth: 1,
                                content: `Mean Shift |x̄₁ - x̄₂| = ${Math.abs(meanDiff).toFixed(1)}`,
                                color: '#fcd34d',
                                font: { weight: 'bold', size: 11 },
                                borderRadius: 6,
                                padding: 4
                            }
                        }
                    }
                },
                scales: {
                    x: { type: 'linear', grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
                    y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } }
                }
            }
        });

        updateOutputs({
            statLabel: 'Paired t-Stat',
            statVal: tStat.toFixed(3),
            pVal,
            df,
            effectLabel: "Paired Cohen's d",
            effectVal: cohensD.toFixed(3),
            conclusion: pVal < 0.05
                ? `Significant paired mean change (t = ${tStat.toFixed(2)}, p < 0.05). High correlation (r = ${r}) reduced paired variance s_d.`
                : `No significant change between pairs (t = ${tStat.toFixed(2)}, p = ${pVal.toFixed(3)}).`
        });
    }

    // --- Module 3: Independent t-Test ---
    function renderIndependentT() {
        const { mean1, mean2, sd1, sd2, n1, n2 } = state.mod3;
        const se = Math.sqrt((sd1 * sd1 / n1) + (sd2 * sd2 / n2));
        const tStat = (mean1 - mean2) / se;
        const df = Math.round(Math.pow((sd1 * sd1 / n1) + (sd2 * sd2 / n2), 2) /
            (((sd1 ** 4) / (n1 * n1 * (n1 - 1))) + ((sd2 ** 4) / (n2 * n2 * (n2 - 1)))));
        const pVal = StatsEngine.tTestPValue(tStat, df);

        const pooledSD = Math.sqrt(((n1 - 1) * sd1 * sd1 + (n2 - 1) * sd2 * sd2) / (n1 + n2 - 2));
        const cohensD = (mean1 - mean2) / pooledSD;

        const minX = Math.min(mean1, mean2) - 4 * Math.max(sd1, sd2);
        const maxX = Math.max(mean1, mean2) + 4 * Math.max(sd1, sd2);
        const step = (maxX - minX) / 100;

        const g1Points = [], g2Points = [];
        for (let x = minX; x <= maxX; x += step) {
            g1Points.push({ x, y: StatsEngine.normalPDF(x, mean1, sd1) });
            g2Points.push({ x, y: StatsEngine.normalPDF(x, mean2, sd2) });
        }

        mainChart = new Chart(ctx, {
            type: 'line',
            data: {
                datasets: [
                    { label: `Group 1 (x̄₁ = ${mean1}, s₁ = ${sd1})`, data: g1Points, borderColor: '#6366f1', backgroundColor: 'rgba(99, 102, 241, 0.15)', fill: true, borderWidth: 3, pointRadius: 0 },
                    { label: `Group 2 (x̄₂ = ${mean2}, s₂ = ${sd2})`, data: g2Points, borderColor: '#ec4899', backgroundColor: 'rgba(236, 72, 153, 0.15)', fill: true, borderWidth: 3, pointRadius: 0 }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: '#cbd5e1' } },
                    annotation: {
                        annotations: {
                            mean1Line: { type: 'line', xMin: mean1, xMax: mean1, borderColor: '#6366f1', borderWidth: 2, borderDash: [4, 4] },
                            mean2Line: { type: 'line', xMin: mean2, xMax: mean2, borderColor: '#ec4899', borderWidth: 2, borderDash: [4, 4] },
                            distLabel: {
                                type: 'label',
                                xValue: (mean1 + mean2) / 2,
                                yValue: Math.max(StatsEngine.normalPDF(mean1, mean1, sd1), StatsEngine.normalPDF(mean2, mean2, sd2)) * 0.7,
                                backgroundColor: 'rgba(30, 41, 59, 0.9)',
                                borderColor: '#cbd5e1',
                                borderWidth: 1,
                                content: `Group Gap |x̄₁ - x̄₂| = ${Math.abs(mean1 - mean2).toFixed(1)}`,
                                color: '#f8fafc',
                                font: { weight: 'bold', size: 11 },
                                borderRadius: 6,
                                padding: 4
                            }
                        }
                    }
                },
                scales: {
                    x: { type: 'linear', grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
                    y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } }
                }
            }
        });

        updateOutputs({
            statLabel: 'Welch t-Stat',
            statVal: tStat.toFixed(3),
            pVal,
            df,
            effectLabel: "Cohen's d",
            effectVal: cohensD.toFixed(3),
            conclusion: pVal < 0.05
                ? `Significant difference between independent groups (t = ${tStat.toFixed(2)}, p < 0.05).`
                : `No significant difference between independent groups (t = ${tStat.toFixed(2)}, p = ${pVal.toFixed(3)}).`
        });
    }

    // --- Module 4: One-Way ANOVA ---
    function renderOneWayANOVA() {
        const activeGroups = state.mod4.groups.slice(0, state.mod4.k);
        let totalN = 0, sumMean = 0;

        activeGroups.forEach(g => {
            totalN += g.n;
            sumMean += g.n * g.mean;
        });

        const grandMean = sumMean / totalN;
        const k = activeGroups.length;

        let ssBetween = 0, ssWithin = 0;
        activeGroups.forEach(g => {
            ssBetween += g.n * Math.pow(g.mean - grandMean, 2);
            ssWithin += (g.n - 1) * (g.sd * g.sd);
        });

        const dfBetween = k - 1;
        const dfWithin = totalN - k;
        const msBetween = ssBetween / dfBetween;
        const msWithin = ssWithin / dfWithin;
        const fStat = msBetween / (msWithin || 1e-6);
        const pVal = StatsEngine.fTestPValue(fStat, dfBetween, dfWithin);
        const etaSquared = ssBetween / (ssBetween + ssWithin);

        const letteredGroups = StatsEngine.calculatePostHocLetters(
            activeGroups,
            msWithin,
            dfWithin,
            state.mod4.postHoc,
            state.mod4.alpha
        );

        const minX = Math.min(...activeGroups.map(g => g.mean - 3.5 * g.sd)) - 10;
        const maxX = Math.max(...activeGroups.map(g => g.mean + 3.5 * g.sd)) + 10;
        const step = (maxX - minX) / 120;

        const datasets = activeGroups.map(g => {
            const pts = [];
            for (let x = minX; x <= maxX; x += step) {
                pts.push({ x, y: StatsEngine.normalPDF(x, g.mean, g.sd) });
            }
            return {
                label: `${g.name} (x̄ = ${g.mean}, s = ${g.sd})`,
                data: pts,
                borderColor: g.color,
                backgroundColor: g.color + '22',
                fill: true,
                borderWidth: 2.5,
                pointRadius: 0
            };
        });

        const annotations = {
            grandMeanLine: {
                type: 'line',
                xMin: grandMean,
                xMax: grandMean,
                borderColor: '#f8fafc',
                borderWidth: 3,
                borderDash: [6, 6],
                label: { display: true, content: `Grand Mean X̄_grand = ${grandMean.toFixed(1)}`, position: 'start', backgroundColor: '#0f172a', color: '#ffffff', font: { weight: 'bold', size: 11 } }
            }
        };

        letteredGroups.forEach((g, idx) => {
            const devFromGrand = Math.abs(g.mean - grandMean).toFixed(1);
            const peakY = StatsEngine.normalPDF(g.mean, g.mean, g.sd);

            annotations[`gMeanLine_${idx}`] = {
                type: 'line',
                xMin: g.mean,
                xMax: g.mean,
                borderColor: g.color,
                borderWidth: 2,
                borderDash: [3, 3]
            };

            annotations[`letterBadge_${idx}`] = {
                type: 'label',
                xValue: g.mean,
                yValue: peakY + 0.003,
                backgroundColor: g.color,
                content: `G${g.id}: [${g.letter}]`,
                color: '#ffffff',
                font: { weight: 'bold', size: 12 },
                borderRadius: 6,
                padding: 4
            };

            annotations[`devBadge_${idx}`] = {
                type: 'label',
                xValue: g.mean,
                yValue: peakY * 0.4,
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                borderColor: g.color,
                borderWidth: 1,
                content: `|x̄${g.id} - X̄_grand| = ${devFromGrand}`,
                color: '#cbd5e1',
                font: { weight: '600', size: 10 },
                borderRadius: 4,
                padding: 3
            };
        });

        mainChart = new Chart(ctx, {
            type: 'line',
            data: { datasets },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: '#cbd5e1' } },
                    annotation: { annotations }
                },
                scales: {
                    x: { type: 'linear', grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
                    y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } }
                }
            }
        });

        const postHocName = state.mod4.postHoc === 'hsd' ? "Tukey's HSD" : (state.mod4.postHoc === 'mrt' ? "Duncan's MRT" : "Fisher's LSD");

        updateOutputs({
            statLabel: 'F-Statistic',
            statVal: fStat.toFixed(3),
            pVal,
            df: `${dfBetween}, ${dfWithin}`,
            effectLabel: 'Eta Squared (η²)',
            effectVal: etaSquared.toFixed(3),
            conclusion: pVal < 0.05
                ? `Significant ANOVA main effect (F(${dfBetween}, ${dfWithin}) = ${fStat.toFixed(2)}, p < 0.05). Dashed lines show mean deviations (|x̄ᵢ - X̄_grand|) driving MS_Between. Post-Hoc ${postHocName} assigned letters above peaks.`
                : `No significant differences among groups (F = ${fStat.toFixed(2)}, p = ${pVal.toFixed(3)}). All groups assigned letter 'a'.`
        });
    }

    // --- Module 5: Two-Way ANOVA (Enhanced Graphic & Dual View Mode) ---
    function renderTwoWayANOVA() {
        const { viewMode, mainA, mainB, interaction, sdA1B1, sdA1B2, sdA2B1, sdA2B2, n } = state.mod5;

        const base = 100;
        const meanA1B1 = base;
        const meanA1B2 = base + mainB;
        const meanA2B1 = base + mainA;
        const meanA2B2 = base + mainA + mainB + interaction;

        const avgSD = Math.sqrt((sdA1B1**2 + sdA1B2**2 + sdA2B1**2 + sdA2B2**2) / 4);
        const ssInteraction = n * Math.pow(interaction / 2, 2);
        const msError = avgSD * avgSD;
        const fInteraction = ssInteraction / (msError || 1e-6);
        const df1 = 1, df2 = 4 * (n - 1);
        const pValInter = StatsEngine.fTestPValue(fInteraction, df1, df2);
        const partialEtaSq = ssInteraction / (ssInteraction + df2 * msError);

        if (viewMode === 'distribution') {
            // Mode B: 4 Subgroup Normal Distribution Curves
            const cellGroups = [
                { name: 'Cell A1B1', mean: meanA1B1, sd: sdA1B1, color: '#6366f1' },
                { name: 'Cell A1B2', mean: meanA1B2, sd: sdA1B2, color: '#ec4899' },
                { name: 'Cell A2B1', mean: meanA2B1, sd: sdA2B1, color: '#10b981' },
                { name: 'Cell A2B2', mean: meanA2B2, sd: sdA2B2, color: '#f59e0b' }
            ];

            const minX = Math.min(...cellGroups.map(c => c.mean - 3.5 * c.sd)) - 10;
            const maxX = Math.max(...cellGroups.map(c => c.mean + 3.5 * c.sd)) + 10;
            const step = (maxX - minX) / 120;

            const datasets = cellGroups.map(c => {
                const pts = [];
                for (let x = minX; x <= maxX; x += step) {
                    pts.push({ x, y: StatsEngine.normalPDF(x, c.mean, c.sd) });
                }
                return {
                    label: `${c.name} (x̄ = ${c.mean.toFixed(1)}, s = ${c.sd})`,
                    data: pts,
                    borderColor: c.color,
                    backgroundColor: c.color + '22',
                    fill: true,
                    borderWidth: 2.5,
                    pointRadius: 0
                };
            });

            mainChart = new Chart(ctx, {
                type: 'line',
                data: { datasets },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { labels: { color: '#cbd5e1' } } },
                    scales: {
                        x: { type: 'linear', title: { display: true, text: 'Outcome Value', color: '#94a3b8' }, grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
                        y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } }
                    }
                }
            });

        } else {
            // Mode A: Enhanced Interactive Factorial Line Plot with Shaded Interaction Zone
            mainChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: ['Factor A Level 1 (A₁)', 'Factor A Level 2 (A₂)'],
                    datasets: [
                        {
                            label: 'Factor B Level 1 (B₁)',
                            data: [meanA1B1, meanA2B1],
                            borderColor: '#6366f1',
                            backgroundColor: 'rgba(99, 102, 241, 0.25)',
                            fill: '+1', // Fill area between Dataset 0 and Dataset 1 to highlight Interaction Zone!
                            borderWidth: 4,
                            pointRadius: 8,
                            pointHoverRadius: 10
                        },
                        {
                            label: 'Factor B Level 2 (B₂)',
                            data: [meanA1B2, meanA2B2],
                            borderColor: '#ec4899',
                            backgroundColor: '#ec4899',
                            borderWidth: 4,
                            pointRadius: 8,
                            pointHoverRadius: 10
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { labels: { color: '#cbd5e1', font: { weight: 'bold' } } },
                        annotation: {
                            annotations: {
                                gapBracket: {
                                    type: 'label',
                                    xValue: 'Factor A Level 2 (A₂)',
                                    yValue: (meanA2B1 + meanA2B2) / 2,
                                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                                    borderColor: '#a855f7',
                                    borderWidth: 2,
                                    content: `Interaction Gap Δ = ${Math.abs(interaction).toFixed(1)}`,
                                    color: '#f3e8ff',
                                    font: { weight: 'bold', size: 12 },
                                    borderRadius: 6,
                                    padding: 6
                                },
                                zoneLabel: {
                                    type: 'label',
                                    xValue: 'Factor A Level 1 (A₁)',
                                    yValue: (meanA1B1 + meanA1B2) / 2,
                                    backgroundColor: 'rgba(99, 102, 241, 0.2)',
                                    borderColor: '#6366f1',
                                    borderWidth: 1,
                                    content: `Main Effect B = ${mainB.toFixed(1)}`,
                                    color: '#c7d2fe',
                                    font: { weight: '600', size: 10 },
                                    borderRadius: 4,
                                    padding: 4
                                }
                            }
                        }
                    },
                    scales: {
                        x: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8', font: { weight: 'bold' } } },
                        y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } }
                    }
                }
            });
        }

        updateOutputs({
            statLabel: 'Interaction F(A×B)',
            statVal: fInteraction.toFixed(3),
            pVal: pValInter,
            df: `${df1}, ${df2}`,
            effectLabel: 'Partial Eta² (ηₚ²)',
            effectVal: partialEtaSq.toFixed(3),
            conclusion: pValInter < 0.05
                ? `Significant Interaction Effect A×B (F = ${fInteraction.toFixed(2)}, p < 0.05). Shaded interaction zone shows line divergence!`
                : `No significant interaction (F = ${fInteraction.toFixed(2)}, p = ${pValInter.toFixed(3)}). Lines are parallel, indicating simple additive main effects.`
        });
    }

    // --- Module 6: MANOVA (Between-Group Bounding Polygon & Vectors) ---
    function renderMANOVA() {
        const { g1MeanY1, g1MeanY2, g1SdY1, g1SdY2, g2MeanY1, g2MeanY2, g2SdY1, g2SdY2, g3MeanY1, g3MeanY2, g3SdY1, g3SdY2, covariation, n } = state.mod6;

        const groups = [
            { id: 1, name: 'Group 1', meanY1: g1MeanY1, meanY2: g1MeanY2, sdY1: g1SdY1, sdY2: g1SdY2, color: '#6366f1' },
            { id: 2, name: 'Group 2', meanY1: g2MeanY1, meanY2: g2MeanY2, sdY1: g2SdY1, sdY2: g2SdY2, color: '#10b981' },
            { id: 3, name: 'Group 3', meanY1: g3MeanY1, meanY2: g3MeanY2, sdY1: g3SdY1, sdY2: g3SdY2, color: '#f59e0b' }
        ].map(g => ({
            ...g,
            n,
            varY1: g.sdY1 * g.sdY1,
            varY2: g.sdY2 * g.sdY2,
            covY1Y2: covariation * g.sdY1 * g.sdY2
        }));

        const manovaRes = StatsEngine.calculateMANOVAStats(groups);

        const datasets = [];

        // 1. Between-Group Bounding Polygon (Triangle connecting all group centroids to show H matrix area!)
        const polygonPoints = [
            { x: groups[0].meanY1, y: groups[0].meanY2 },
            { x: groups[1].meanY1, y: groups[1].meanY2 },
            { x: groups[2].meanY1, y: groups[2].meanY2 },
            { x: groups[0].meanY1, y: groups[0].meanY2 } // close polygon loop
        ];
        datasets.push({
            type: 'line',
            label: 'Between-Group Variance Polygon (H Area)',
            data: polygonPoints,
            borderColor: '#f43f5e',
            backgroundColor: 'rgba(244, 63, 94, 0.12)',
            fill: true,
            borderWidth: 2.5,
            borderDash: [6, 4],
            pointRadius: 0
        });

        // 2. Grand Centroid Marker (White Star / Cross)
        datasets.push({
            label: `Grand Centroid (X̄_g = ${manovaRes.grandMeanY1.toFixed(1)}, Ȳ_g = ${manovaRes.grandMeanY2.toFixed(1)})`,
            data: [{ x: manovaRes.grandMeanY1, y: manovaRes.grandMeanY2 }],
            backgroundColor: '#ffffff',
            borderColor: '#f8fafc',
            pointRadius: 10,
            pointStyle: 'crossRot'
        });

        // 3. Ellipses, Group Centroids, and Labeled Distance Vector Lines
        groups.forEach(g => {
            const ellipse = StatsEngine.generateConfidenceEllipse(g.meanY1, g.meanY2, g.varY1, g.varY2, g.covY1Y2, 0.95);
            datasets.push({
                label: `${g.name} 95% Confidence Ellipse`,
                data: ellipse.points,
                borderColor: g.color,
                backgroundColor: g.color + '1a',
                fill: true,
                borderWidth: 3,
                pointRadius: 0,
                showLine: true
            });

            datasets.push({
                label: `${g.name} Centroid (${g.meanY1}, ${g.meanY2})`,
                data: [{ x: g.meanY1, y: g.meanY2 }],
                backgroundColor: g.color,
                pointRadius: 9
            });

            // Distance Vector line from Grand Centroid to Group Centroid
            const dist = StatsEngine.euclideanDistance(manovaRes.grandMeanY1, manovaRes.grandMeanY2, g.meanY1, g.meanY2);
            datasets.push({
                type: 'line',
                label: `${g.name} Vector (d = ${dist.toFixed(1)})`,
                data: [
                    { x: manovaRes.grandMeanY1, y: manovaRes.grandMeanY2 },
                    { x: g.meanY1, y: g.meanY2 }
                ],
                borderColor: g.color,
                borderWidth: 2,
                borderDash: [4, 4],
                pointRadius: 0
            });
        });

        mainChart = new Chart(ctx, {
            type: 'scatter',
            data: { datasets },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: '#cbd5e1' } } },
                scales: {
                    x: { type: 'linear', title: { display: true, text: 'Dependent Variable 1 (DV1)', color: '#94a3b8' }, grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
                    y: { type: 'linear', title: { display: true, text: 'Dependent Variable 2 (DV2)', color: '#94a3b8' }, grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } }
                }
            }
        });

        updateOutputs({
            statLabel: "Wilks' Lambda (Λ)",
            statVal: manovaRes.wilksLambda.toFixed(3),
            pVal: manovaRes.pValue,
            df: `${manovaRes.df1}, ${manovaRes.df2}`,
            effectLabel: "Pillai's Trace",
            effectVal: manovaRes.pillaiTrace.toFixed(3),
            conclusion: manovaRes.pValue < 0.05
                ? `Significant multivariate group separation (Wilks' Λ = ${manovaRes.wilksLambda.toFixed(3)}, p < 0.05). Red polygon shows Between-Group Variance (H Matrix area).`
                : `No significant multivariate difference (Wilks' Λ = ${manovaRes.wilksLambda.toFixed(3)}, p = ${manovaRes.pValue.toFixed(3)}). Polygon area is small and ellipses overlap.`
        });
    }

    // --- Module 7: ANCOVA (Covariate Baseline Slide Projections) ---
    function renderANCOVA() {
        const { beta, g1MeanY, g1MeanX, g1Sd, g2MeanY, g2MeanX, g2Sd, g3MeanY, g3MeanX, g3Sd, n } = state.mod7;

        const rawGroups = [
            { name: 'Group 1', n, rawMeanY: g1MeanY, meanX: g1MeanX, sd: g1Sd, color: '#6366f1' },
            { name: 'Group 2', n, rawMeanY: g2MeanY, meanX: g2MeanX, sd: g2Sd, color: '#10b981' },
            { name: 'Group 3', n, rawMeanY: g3MeanY, meanX: g3MeanX, sd: g3Sd, color: '#f59e0b' }
        ];

        const ancovaRes = StatsEngine.calculateANCOVA(rawGroups, beta);

        const datasets = [];

        ancovaRes.adjustedGroups.forEach((g, idx) => {
            const origColor = rawGroups[idx].color;

            // 1. Parallel Regression Line
            const linePts = [
                { x: 25, y: g.rawMeanY + beta * (25 - g.meanX) },
                { x: 85, y: g.rawMeanY + beta * (85 - g.meanX) }
            ];

            datasets.push({
                type: 'line',
                label: `${g.name} Line (Adj Ȳ = ${g.adjMeanY.toFixed(1)})`,
                data: linePts,
                borderColor: origColor,
                borderWidth: 3,
                pointRadius: 0
            });

            // 2. Unadjusted Raw Group Centroid Marker
            datasets.push({
                type: 'scatter',
                label: `${g.name} Raw Centroid (X̄ = ${g.meanX}, Ȳ = ${g.rawMeanY})`,
                data: [{ x: g.meanX, y: g.rawMeanY }],
                backgroundColor: origColor,
                pointRadius: 9,
                pointStyle: 'circle'
            });

            // 3. Adjusted Mean Marker on the Covariate Baseline (X̄_grand)
            datasets.push({
                type: 'scatter',
                label: `${g.name} Adjusted Mean at X̄_grand`,
                data: [{ x: ancovaRes.grandMeanX, y: g.adjMeanY }],
                backgroundColor: origColor,
                borderColor: '#ffffff',
                borderWidth: 2,
                pointRadius: 10,
                pointStyle: 'rectRot'
            });

            // 4. Slide Projection Path (Arrows sliding along slope to Covariate Grand Mean X)
            datasets.push({
                type: 'line',
                label: `${g.name} Slide Projection Path`,
                data: [
                    { x: g.meanX, y: g.rawMeanY },
                    { x: ancovaRes.grandMeanX, y: g.adjMeanY }
                ],
                borderColor: origColor,
                borderWidth: 2.5,
                borderDash: [5, 3],
                pointRadius: 0
            });
        });

        mainChart = new Chart(ctx, {
            data: { datasets },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: '#cbd5e1' } },
                    annotation: {
                        annotations: {
                            grandXLine: {
                                type: 'line',
                                xMin: ancovaRes.grandMeanX,
                                xMax: ancovaRes.grandMeanX,
                                borderColor: '#f8fafc',
                                borderWidth: 3,
                                borderDash: [6, 6],
                                label: { display: true, content: `Covariate Equal Baseline X̄_grand = ${ancovaRes.grandMeanX.toFixed(1)}`, position: 'start', backgroundColor: '#0f172a', color: '#f8fafc', font: { weight: 'bold', size: 11 } }
                            }
                        }
                    }
                },
                scales: {
                    x: { type: 'linear', title: { display: true, text: 'Covariate X', color: '#94a3b8' }, grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
                    y: { type: 'linear', title: { display: true, text: 'Outcome Variable Y', color: '#94a3b8' }, grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } }
                }
            }
        });

        updateOutputs({
            statLabel: 'Adjusted F-Stat',
            statVal: ancovaRes.fStatAdj.toFixed(3),
            pVal: ancovaRes.pValueAdj,
            df: `${ancovaRes.dfGroup}, ${ancovaRes.dfError}`,
            effectLabel: 'Covariate Slope (β)',
            effectVal: beta.toFixed(2),
            conclusion: ancovaRes.pValueAdj < 0.05
                ? `Significant group differences remain after adjusting for Covariate X (F = ${ancovaRes.fStatAdj.toFixed(2)}, p < 0.05). Dashed slide paths show raw centroids sliding along slope β to equal baseline X̄_grand.`
                : `No significant group difference after controlling for Covariate X (F = ${ancovaRes.fStatAdj.toFixed(2)}, p = ${ancovaRes.pValueAdj.toFixed(3)}).`
        });
    }

    // --- Dynamic Output Cards Updater ---
    function updateOutputs({ statLabel, statVal, pVal, df, effectLabel, effectVal, conclusion }) {
        outStatLabel.textContent = statLabel;
        outStatVal.textContent = statVal;
        outDfVal.textContent = df;
        outEffectLabel.textContent = effectLabel;
        outEffectVal.textContent = effectVal;
        outConclusion.textContent = conclusion;

        if (pVal < 0.001) {
            outPVal.textContent = '< 0.001';
        } else {
            outPVal.textContent = pVal.toFixed(4);
        }

        if (pVal < 0.05) {
            outPBadge.textContent = 'Significant (p < 0.05)';
            outPBadge.className = 'px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40';
        } else {
            outPBadge.textContent = 'Not Significant';
            outPBadge.className = 'px-2.5 py-1 text-xs font-bold rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40';
        }
    }

    // --- Module 8: Type I & Type II Error Simulator ---
    function renderErrorSimulator() {
        const { alpha, effectSize, sd, n } = state.mod8;
        const mu0 = 100;
        const mu1 = mu0 + effectSize;
        const se = sd / Math.sqrt(n);

        // Z-critical for right-tailed test
        const zAlpha = StatsEngine.inverseNormalCDF(1 - alpha);
        const C = mu0 + zAlpha * se;

        // Z-beta
        const zBeta = (C - mu1) / se;
        const beta = StatsEngine.normalCDF(zBeta);
        const power = 1 - beta;

        const minX = mu0 - 4.5 * se;
        const maxX = mu1 + 4.5 * se;
        const step = (maxX - minX) / 150;

        const h0Points = [];
        const h1Points = [];
        const h0ConfPoints = [{ x: minX, y: 0 }];
        const h0AlphaPoints = [];
        const h1BetaPoints = [{ x: minX, y: 0 }];
        const h1PowerPoints = [];

        for (let x = minX; x <= maxX; x += step) {
            const y0 = StatsEngine.normalPDF(x, mu0, se);
            const y1 = StatsEngine.normalPDF(x, mu1, se);

            h0Points.push({ x, y: y0 });
            h1Points.push({ x, y: y1 });

            if (x < C) {
                h0ConfPoints.push({ x, y: y0 });
                h1BetaPoints.push({ x, y: y1 });
            } else {
                h0AlphaPoints.push({ x, y: y0 });
                h1PowerPoints.push({ x, y: y1 });
            }
        }

        const y0_at_C = StatsEngine.normalPDF(C, mu0, se);
        const y1_at_C = StatsEngine.normalPDF(C, mu1, se);

        h0ConfPoints.push({ x: C, y: y0_at_C });
        h0ConfPoints.push({ x: C, y: 0 });

        h0AlphaPoints.unshift({ x: C, y: y0_at_C });
        h0AlphaPoints.unshift({ x: C, y: 0 });
        h0AlphaPoints.push({ x: maxX, y: 0 });

        h1BetaPoints.push({ x: C, y: y1_at_C });
        h1BetaPoints.push({ x: C, y: 0 });

        h1PowerPoints.unshift({ x: C, y: y1_at_C });
        h1PowerPoints.unshift({ x: C, y: 0 });
        h1PowerPoints.push({ x: maxX, y: 0 });

        const datasets = [
            {
                label: `Confidence Level (1-α = ${(1 - alpha).toFixed(3)})`,
                data: h0ConfPoints,
                backgroundColor: 'rgba(71, 85, 105, 0.22)',
                borderColor: 'transparent',
                fill: true,
                pointRadius: 0,
                order: 4
            },
            {
                label: `Type I Error (α = ${alpha.toFixed(3)})`,
                data: h0AlphaPoints,
                backgroundColor: 'rgba(239, 68, 68, 0.35)',
                borderColor: 'transparent',
                fill: true,
                pointRadius: 0,
                order: 3
            },
            {
                label: `Type II Error (β = ${beta.toFixed(3)})`,
                data: h1BetaPoints,
                backgroundColor: 'rgba(245, 158, 11, 0.35)',
                borderColor: 'transparent',
                fill: true,
                pointRadius: 0,
                order: 2
            },
            {
                label: `Statistical Power (1-β = ${power.toFixed(3)})`,
                data: h1PowerPoints,
                backgroundColor: 'rgba(16, 185, 129, 0.35)',
                borderColor: 'transparent',
                fill: true,
                pointRadius: 0,
                order: 1
            },
            {
                label: `Null Hypothesis H₀ (μ₀ = ${mu0})`,
                data: h0Points,
                borderColor: '#818cf8',
                borderWidth: 2.5,
                fill: false,
                pointRadius: 0,
                order: 0
            },
            {
                label: `Alternative Hypothesis H₁ (μ₁ = ${mu1.toFixed(1)})`,
                data: h1Points,
                borderColor: '#34d399',
                borderWidth: 2.5,
                borderDash: [5, 5],
                fill: false,
                pointRadius: 0,
                order: 0
            }
        ];

        mainChart = new Chart(ctx, {
            type: 'line',
            data: { datasets },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: '#cbd5e1', font: { size: 11 } } },
                    annotation: {
                        annotations: {
                            criticalLine: {
                                type: 'line',
                                xMin: C,
                                xMax: C,
                                borderColor: '#f43f5e',
                                borderWidth: 3,
                                label: {
                                    display: true,
                                    content: `Critical Value C = ${C.toFixed(2)}`,
                                    position: 'center',
                                    backgroundColor: '#f43f5e',
                                    color: '#ffffff',
                                    font: { weight: 'bold', size: 11 }
                                }
                            },
                            mu0Line: {
                                type: 'line',
                                xMin: mu0,
                                xMax: mu0,
                                borderColor: '#818cf8',
                                borderWidth: 1.5,
                                borderDash: [4, 4],
                                label: {
                                    display: true,
                                    content: `μ₀ = ${mu0}`,
                                    position: 'start',
                                    backgroundColor: '#312e81',
                                    color: '#c7d2fe',
                                    font: { size: 10 }
                                }
                            },
                            mu1Line: {
                                type: 'line',
                                xMin: mu1,
                                xMax: mu1,
                                borderColor: '#34d399',
                                borderWidth: 1.5,
                                borderDash: [4, 4],
                                label: {
                                    display: true,
                                    content: `μ₁ = ${mu1.toFixed(1)}`,
                                    position: 'end',
                                    backgroundColor: '#064e3b',
                                    color: '#a7f3d0',
                                    font: { size: 10 }
                                }
                            }
                        }
                    }
                },
                scales: {
                    x: { type: 'linear', grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
                    y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } }
                }
            }
        });

        // Update Real-Time Output Cards
        outStatLabel.textContent = 'Critical Value (C)';
        outStatVal.textContent = C.toFixed(2);

        outDfVal.textContent = `N = ${n}`;

        outEffectLabel.textContent = 'Statistical Power';
        outEffectVal.textContent = power.toFixed(3);

        // Alpha Level p-value card override
        outPVal.textContent = alpha.toFixed(3);
        outPBadge.textContent = `α = ${alpha.toFixed(3)}`;
        outPBadge.className = 'px-2.5 py-1 text-xs font-bold rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/40';

        outConclusion.textContent = `Type I Error (α) is set to ${(alpha * 100).toFixed(1)}% (Red region). This yields a Type II Error (β) of ${(beta * 100).toFixed(1)}% (Orange region) and Statistical Power (1-β) of ${(power * 100).toFixed(1)}% (Green region). Increasing sample size (N) or effect size narrows the overlap, reducing β and boosting power.`;
    }

    // Initialize Default View
    setActiveModule(1);

});
