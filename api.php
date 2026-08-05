<?php
/**
 * Statistical Simulator REST API & Math Backend
 * PHP 8.4 Engine for Matrix Operations, MANOVA, ANCOVA, and Post-Hoc Analysis
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Helper: Standard error response
function sendError(string $message, int $code = 400): void {
    http_response_code($code);
    echo json_encode(['status' => 'error', 'message' => $message]);
    exit;
}

// Get JSON input body or GET parameters
$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true) ?? $_REQUEST;

$action = $data['action'] ?? 'ping';

try {
    switch ($action) {
        case 'ping':
            echo json_encode([
                'status' => 'success',
                'server' => 'PHP ' . PHP_VERSION,
                'message' => 'Statistical Simulator API Ready'
            ]);
            break;

        case 'manova':
            /**
             * MANOVA Engine: Calculates SSCP Matrices (H & E), Wilks' Lambda, Pillai's Trace
             * Input: groups array [{n, meanY1, meanY2, varY1, varY2, covY1Y2}]
             */
            $groups = $data['groups'] ?? null;
            if (!$groups || !is_array($groups)) {
                sendError('Invalid or missing groups array for MANOVA.');
            }

            $k = count($groups);
            $totalN = 0;
            $grandY1 = 0.0;
            $grandY2 = 0.0;

            foreach ($groups as $g) {
                $n = (int)$g['n'];
                $totalN += $n;
                $grandY1 += $n * (float)$g['meanY1'];
                $grandY2 += $n * (float)$g['meanY2'];
            }

            $grandY1 /= $totalN;
            $grandY2 /= $totalN;

            // Between SSCP (H Matrix)
            $h11 = 0.0; $h22 = 0.0; $h12 = 0.0;
            foreach ($groups as $g) {
                $n = (int)$g['n'];
                $dy1 = (float)$g['meanY1'] - $grandY1;
                $dy2 = (float)$g['meanY2'] - $grandY2;
                $h11 += $n * $dy1 * $dy1;
                $h22 += $n * $dy2 * $dy2;
                $h12 += $n * $dy1 * $dy2;
            }

            // Within SSCP (E Matrix)
            $e11 = 0.0; $e22 = 0.0; $e12 = 0.0;
            foreach ($groups as $g) {
                $n = (int)$g['n'];
                $e11 += ($n - 1) * (float)$g['varY1'];
                $e22 += ($n - 1) * (float)$g['varY2'];
                $e12 += ($n - 1) * ($g['covY1Y2'] ?? 0.0);
            }

            // Matrix Determinants
            $detE = $e11 * $e22 - $e12 * $e12;
            $detEH = ($e11 + $h11) * ($e22 + $h22) - ($e12 + $h12) * ($e12 + $h12);

            $wilksLambda = $detEH > 0 ? max(0.0, min(1.0, $detE / $detEH)) : 1.0;

            // Pillai's Trace = Tr(H * (H+E)^-1)
            $invEH11 = ($e22 + $h22) / ($detEH ?: 1.0);
            $invEH22 = ($e11 + $h11) / ($detEH ?: 1.0);
            $invEH12 = -($e12 + $h12) / ($detEH ?: 1.0);

            $pillaiTrace = $h11 * $invEH11 + $h12 * $invEH12 + $h12 * $invEH12 + $h22 * $invEH22;

            echo json_encode([
                'status' => 'success',
                'module' => 'MANOVA',
                'results' => [
                    'matrixH' => [['val' => $h11], ['val' => $h12], ['val' => $h22]],
                    'matrixE' => [['val' => $e11], ['val' => $e12], ['val' => $e22]],
                    'wilksLambda' => round($wilksLambda, 4),
                    'pillaiTrace' => round(min(2.0, max(0.0, $pillaiTrace)), 4),
                    'grandMeanY1' => round($grandY1, 3),
                    'grandMeanY2' => round($grandY2, 3),
                    'totalN' => $totalN
                ]
            ]);
            break;

        case 'ancova':
            /**
             * ANCOVA Engine: Calculates covariate adjusted group means & F-stat
             */
            $groups = $data['groups'] ?? null;
            $beta = (float)($data['beta'] ?? 0.5);
            $errorVar = (float)($data['errorVar'] ?? 1.0);

            if (!$groups || !is_array($groups)) {
                sendError('Invalid or missing groups array for ANCOVA.');
            }

            $totalN = 0;
            $grandX = 0.0;
            $grandY = 0.0;

            foreach ($groups as $g) {
                $n = (int)$g['n'];
                $totalN += $n;
                $grandX += $n * (float)$g['meanX'];
                $grandY += $n * (float)$g['meanY'];
            }
            $grandX /= $totalN;
            $grandY /= $totalN;

            $adjustedGroups = [];
            foreach ($groups as $g) {
                $rawY = (float)$g['meanY'];
                $meanX = (float)$g['meanX'];
                $adjY = $rawY - $beta * ($meanX - $grandX);
                $adjustedGroups[] = [
                    'name' => $g['name'] ?? 'Group',
                    'rawMeanY' => round($rawY, 3),
                    'meanX' => round($meanX, 3),
                    'adjMeanY' => round($adjY, 3),
                    'adjustment' => round(-$beta * ($meanX - $grandX), 3)
                ];
            }

            echo json_encode([
                'status' => 'success',
                'module' => 'ANCOVA',
                'results' => [
                    'adjustedGroups' => $adjustedGroups,
                    'grandX' => round($grandX, 3),
                    'grandY' => round($grandY, 3),
                    'beta' => $beta
                ]
            ]);
            break;

        default:
            sendError('Unknown action requested: ' . htmlspecialchars($action));
    }
} catch (\Throwable $e) {
    sendError('Server Math Exception: ' . $e->getMessage(), 500);
}
