<!DOCTYPE html>
<html lang="en" class="dark">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Interactive Statistical Test Simulator & Visualization Engine</title>
    
    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    colors: {
                        brand: {
                            50: '#eef2ff',
                            500: '#6366f1',
                            600: '#4f46e5',
                            700: '#4338ca',
                        }
                    }
                }
            }
        }
    </script>

    <!-- Lucide Icons -->
    <script src="https://unpkg.com/lucide@latest"></script>

    <!-- Chart.js 4.x & Annotation Plugin CDN -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/chartjs-plugin-annotation"></script>

    <!-- Custom Styles -->
    <link rel="stylesheet" href="style.css">
</head>
<body class="bg-slate-950 text-slate-100 min-h-screen flex flex-col antialiased selection:bg-indigo-500 selection:text-white">

    <!-- Top Navigation Header -->
    <header class="bg-slate-900/90 border-b border-slate-800 backdrop-blur-md sticky top-0 z-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                    <i data-lucide="line-chart" class="w-6 h-6 text-white"></i>
                </div>
                <div>
                    <h1 class="text-lg font-extrabold tracking-tight text-white flex items-center gap-2">
                        StatSim Studio <span class="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">PHP 8.4 Engine</span>
                    </h1>
                    <p class="text-xs text-slate-400">Real-Time Educational Statistical Test Simulator & Visualization</p>
                </div>
            </div>
            
            <div class="flex items-center gap-3">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    Dynamic 60FPS Simulator
                </span>
            </div>
        </div>
    </header>

    <!-- Main Workspace Layout -->
    <div class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">

        <!-- Sidebar Navigation Menu (3 cols) -->
        <aside class="lg:col-span-3 space-y-2">
            <div class="text-xs font-bold uppercase tracking-wider text-slate-400 px-3 mb-2 flex items-center justify-between">
                <span>Statistical Modules</span>
                <span class="bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded text-[10px]">8 Modules</span>
            </div>
            <nav class="space-y-1" id="sidebar-nav">
                <a href="#" data-module="1" class="nav-item active flex items-center gap-3 px-3.5 py-3 rounded-xl border border-slate-800 text-slate-300 hover:text-white glass-panel-hover">
                    <i data-lucide="bar-chart-2" class="w-5 h-5 text-indigo-400"></i>
                    <div>
                        <div class="text-sm font-bold">1. One-Sample t-Test</div>
                        <div class="text-[11px] text-slate-400">Compare sample vs population</div>
                    </div>
                </a>

                <a href="#" data-module="2" class="nav-item flex items-center gap-3 px-3.5 py-3 rounded-xl border border-slate-800 text-slate-300 hover:text-white glass-panel-hover">
                    <i data-lucide="git-commit" class="w-5 h-5 text-indigo-400"></i>
                    <div>
                        <div class="text-sm font-bold">2. Paired t-Test</div>
                        <div class="text-[11px] text-slate-400">Repeated measures & correlation</div>
                    </div>
                </a>

                <a href="#" data-module="3" class="nav-item flex items-center gap-3 px-3.5 py-3 rounded-xl border border-slate-800 text-slate-300 hover:text-white glass-panel-hover">
                    <i data-lucide="sliders" class="w-5 h-5 text-indigo-400"></i>
                    <div>
                        <div class="text-sm font-bold">3. Independent t-Test</div>
                        <div class="text-[11px] text-slate-400">Two independent distributions</div>
                    </div>
                </a>

                <a href="#" data-module="4" class="nav-item flex items-center gap-3 px-3.5 py-3 rounded-xl border border-slate-800 text-slate-300 hover:text-white glass-panel-hover">
                    <i data-lucide="layers" class="w-5 h-5 text-indigo-400"></i>
                    <div>
                        <div class="text-sm font-bold">4. One-Way ANOVA</div>
                        <div class="text-[11px] text-slate-400">Post-Hoc letters (HSD, MRT, LSD)</div>
                    </div>
                </a>

                <a href="#" data-module="5" class="nav-item flex items-center gap-3 px-3.5 py-3 rounded-xl border border-slate-800 text-slate-300 hover:text-white glass-panel-hover">
                    <i data-lucide="git-merge" class="w-5 h-5 text-indigo-400"></i>
                    <div>
                        <div class="text-sm font-bold">5. Two-Way ANOVA</div>
                        <div class="text-[11px] text-slate-400">Interaction & main effects plot</div>
                    </div>
                </a>

                <a href="#" data-module="6" class="nav-item flex items-center gap-3 px-3.5 py-3 rounded-xl border border-slate-800 text-slate-300 hover:text-white glass-panel-hover">
                    <i data-lucide="disc" class="w-5 h-5 text-indigo-400"></i>
                    <div>
                        <div class="text-sm font-bold">6. MANOVA</div>
                        <div class="text-[11px] text-slate-400">2D Confidence Ellipses & Wilks' Λ</div>
                    </div>
                </a>

                <a href="#" data-module="7" class="nav-item flex items-center gap-3 px-3.5 py-3 rounded-xl border border-slate-800 text-slate-300 hover:text-white glass-panel-hover">
                    <i data-lucide="trending-up" class="w-5 h-5 text-indigo-400"></i>
                    <div>
                        <div class="text-sm font-bold">7. ANCOVA</div>
                        <div class="text-[11px] text-slate-400">Covariate parallel regression</div>
                    </div>
                </a>

                <a href="#" data-module="8" class="nav-item flex items-center gap-3 px-3.5 py-3 rounded-xl border border-slate-800 text-slate-300 hover:text-white glass-panel-hover">
                    <i data-lucide="alert-triangle" class="w-5 h-5 text-indigo-400"></i>
                    <div>
                        <div class="text-sm font-bold">8. Error Rates & Power</div>
                        <div class="text-[11px] text-slate-400">Type I (α) vs Type II (β) errors</div>
                    </div>
                </a>
            </nav>
        </aside>

        <!-- Main Content Area (9 cols) -->
        <main class="lg:col-span-9 space-y-6">

            <!-- Chart Header & Canvas Card -->
            <div class="glass-panel rounded-2xl p-5 shadow-2xl space-y-4">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <div>
                        <h2 id="module-title" class="text-xl font-bold text-white tracking-tight">1. One-Sample t-Test</h2>
                        <p id="module-description" class="text-xs text-slate-400">Compares sample mean against population mean.</p>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="text-[11px] font-semibold text-slate-400 bg-slate-900 px-2.5 py-1 rounded-md border border-slate-800">
                            Alpha Level α = 0.05
                        </span>
                    </div>
                </div>

                <!-- Visualization Canvas -->
                <div class="chart-container">
                    <canvas id="statChart"></canvas>
                </div>
            </div>

            <!-- Interactive Control Panel Card -->
            <div class="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
                <div class="flex items-center justify-between border-b border-slate-800 pb-2">
                    <h3 class="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                        <i data-lucide="sliders-horizontal" class="w-4 h-4 text-indigo-400"></i>
                        Interactive Simulation Parameters
                    </h3>
                    <span class="text-xs text-slate-400">Adjust sliders to re-calculate instantly</span>
                </div>
                <div id="controls-container">
                    <!-- Dynamic controls injected by script.js -->
                </div>
            </div>

            <!-- Real-time Output Dashboard Footer Cards -->
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">

                <!-- Card 1: Test Statistic -->
                <div class="glass-panel p-4 rounded-xl space-y-1">
                    <div class="text-xs font-semibold text-slate-400 uppercase tracking-wider" id="out-stat-label">t-Statistic</div>
                    <div id="out-stat-val" class="text-2xl font-black text-white font-mono">0.000</div>
                    <div class="text-[11px] text-slate-400">Calculated Test Value</div>
                </div>

                <!-- Card 2: p-value -->
                <div class="glass-panel p-4 rounded-xl space-y-1">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">p-Value</span>
                        <span id="out-p-badge" class="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/20 text-emerald-400">Significant</span>
                    </div>
                    <div id="out-p-val" class="text-2xl font-black text-white font-mono">0.0000</div>
                    <div class="text-[11px] text-slate-400">Probability against H₀</div>
                </div>

                <!-- Card 3: Degrees of Freedom -->
                <div class="glass-panel p-4 rounded-xl space-y-1">
                    <div class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Degrees of Freedom (df)</div>
                    <div id="out-df-val" class="text-2xl font-black text-white font-mono">0</div>
                    <div class="text-[11px] text-slate-400">Sample Constraint Degrees</div>
                </div>

                <!-- Card 4: Effect Size -->
                <div class="glass-panel p-4 rounded-xl space-y-1">
                    <div class="text-xs font-semibold text-slate-400 uppercase tracking-wider" id="out-effect-label">Cohen's d</div>
                    <div id="out-effect-val" class="text-2xl font-black text-white font-mono">0.000</div>
                    <div class="text-[11px] text-slate-400">Standardized Magnitude</div>
                </div>

            </div>

            <!-- Conclusion Narrative Box -->
            <div class="glass-panel p-4 rounded-xl border-l-4 border-indigo-500 flex items-start gap-3">
                <i data-lucide="info" class="w-5 h-5 text-indigo-400 shrink-0 mt-0.5"></i>
                <div>
                    <div class="text-xs font-bold text-indigo-300 uppercase tracking-wider">Statistical Conclusion & Interpretation</div>
                    <p id="out-conclusion" class="text-xs text-slate-300 mt-0.5 leading-relaxed">
                        Loading statistical calculations...
                    </p>
                </div>
            </div>

        </main>
    </div>

    <!-- Initialize Lucide Icons -->
    <script>
        lucide.createIcons();
    </script>

    <!-- App Engine Scripts -->
    <script src="stats.js"></script>
    <script src="script.js"></script>
</body>
</html>
