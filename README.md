# StatSim Studio

Interactive Educational Statistical Test Simulator & Visualization Engine. Powered by a PHP 8.4 backend for heavy mathematical computations and an interactive 60FPS frontend canvas.

## Features

StatSim Studio includes 8 interactive statistical modules:
1. **One-Sample t-Test**: Compare sample mean against population mean.
2. **Paired t-Test**: Analyze repeated measures & correlation.
3. **Independent t-Test**: Evaluate differences between two independent distributions.
4. **One-Way ANOVA**: Compute analysis of variance with post-hoc tests (Tukey's HSD, MRT, LSD).
5. **Two-Way ANOVA**: Visualize interaction and main effects.
6. **MANOVA**: Calculate multivariate analysis of variance with 2D confidence ellipses and Wilks' Lambda / Pillai's Trace.
7. **ANCOVA**: Perform analysis of covariance with parallel regression slopes.
8. **Error Rates & Power**: Simulate Type I ($\alpha$) vs Type II ($\beta$) errors dynamically.

## Tech Stack

* **Frontend**: HTML5, Vanilla JS, CSS, Tailwind CSS (via CDN), Chart.js (with Annotation plugin), Lucide Icons
* **Backend**: PHP 8.4 (Matrix operations, SSCP matrices, Wilks' Lambda, and ANCOVA calculations)

## Setup & Running

To run the application locally:

1. Serve the files using a PHP-capable web server. For a quick local setup:
   ```bash
   php -S localhost:8000
   ```
2. Open `http://localhost:8000` in your web browser.

## File Structure

* [index.html](file:///Users/gitsadap/stat/index.html) - Main UI layout and dashboard template.
* [api.php](file:///Users/gitsadap/stat/api.php) - Math engine & REST API backend.
* [script.js](file:///Users/gitsadap/stat/script.js) - UI controllers, event handling, and Chart.js rendering.
* [stats.js](file:///Users/gitsadap/stat/stats.js) - Client-side statistical calculation helpers.
* [style.css](file:///Users/gitsadap/stat/style.css) - Custom glassmorphism styling and custom animations.
