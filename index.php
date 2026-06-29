<?php
// Function to check if a local port is open
function isPortOpen($host, $port, $timeout = 0.5) {
    $connection = @fsockopen($host, $port, $errno, $errstr, $timeout);
    if (is_resource($connection)) {
        fclose($connection);
        return true;
    }
    return false;
}

$frontendOnline = isPortOpen('127.0.0.1', 3000);
$backendOnline = isPortOpen('127.0.0.1', 5000);

// Auto-redirect if frontend dev server is active
if ($frontendOnline) {
    header("Location: http://localhost:3000/");
    exit;
}
?>
<!DOCTYPE html>
<html class="dark" lang="en">
<head>
    <meta charset="utf-8"/>
    <meta content="width=device-width, initial-scale=1.0" name="viewport"/>
    <title>Aethelgard Legal | System Router</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&display=swap" rel="stylesheet"/>
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet"/>
    <style>
        body {
            background-color: #121317;
            color: #e3e2e7;
            font-family: 'Inter', sans-serif;
        }
        .glass-panel {
            background: rgba(255, 255, 255, 0.03);
            backdrop-filter: blur(40px);
            border: 1px solid rgba(212, 175, 55, 0.15);
            box-shadow: 0 0 40px rgba(212, 175, 55, 0.05);
        }
        .geometric-bg {
            background-image: 
                linear-gradient(rgba(212, 175, 55, 0.015) 1px, transparent 1px),
                linear-gradient(90deg, rgba(212, 175, 55, 0.015) 1px, transparent 1px);
            background-size: 80px 80px;
        }
    </style>
</head>
<body class="min-h-screen flex items-center justify-center p-6 relative">
    <div class="absolute inset-0 geometric-bg z-0"></div>

    <main class="relative z-10 w-full max-w-[540px]">
        <div class="glass-panel p-8 flex flex-col gap-6 rounded-lg text-center">
            
            <!-- Brand -->
            <header class="flex flex-col items-center gap-2">
                <div class="w-12 h-12 flex items-center justify-center border border-primary/30 bg-primary/5 rounded-sm">
                    <span class="material-symbols-outlined text-[#f2ca50] text-[30px]" style="font-variation-settings: 'FILL' 1;">balance</span>
                </div>
                <h1 class="font-bold text-lg text-[#f2ca50] uppercase tracking-wider">Aethelgard Legal</h1>
                <p class="text-[10px] text-gray-400 uppercase tracking-[0.2em]">Enterprise System Router</p>
            </header>

            <!-- Status Logs -->
            <div class="space-y-3 my-2 text-left">
                <h3 className="text-xs uppercase text-gray-500 font-bold tracking-wider border-b border-white/10 pb-2">Service Connection Check</h3>
                
                <!-- Frontend Dev server state -->
                <div class="flex justify-between items-center p-3 bg-white/5 border border-white/5 rounded">
                  <div class="flex items-center gap-2">
                    <span class="material-symbols-outlined text-gray-400 text-[18px]">terminal</span>
                    <span class="text-xs font-bold uppercase tracking-wider">React Dev Server (Port 3000)</span>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <div class="w-2 h-2 rounded-full <?php echo $frontendOnline ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'; ?>"></div>
                    <span class="text-[10px] font-black uppercase tracking-wider <?php echo $frontendOnline ? 'text-emerald-400' : 'text-red-400'; ?>">
                      <?php echo $frontendOnline ? 'Online' : 'Offline'; ?>
                    </span>
                  </div>
                </div>

                <!-- Backend Express API state -->
                <div class="flex justify-between items-center p-3 bg-white/5 border border-white/5 rounded">
                  <div class="flex items-center gap-2">
                    <span class="material-symbols-outlined text-gray-400 text-[18px]">dns</span>
                    <span class="text-xs font-bold uppercase tracking-wider">Express API Server (Port 5000)</span>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <div class="w-2 h-2 rounded-full <?php echo $backendOnline ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'; ?>"></div>
                    <span class="text-[10px] font-black uppercase tracking-wider <?php echo $backendOnline ? 'text-emerald-400' : 'text-red-400'; ?>">
                      <?php echo $backendOnline ? 'Online' : 'Offline'; ?>
                    </span>
                  </div>
                </div>
            </div>

            <!-- Warning/Instructions -->
            <?php if (!$frontendOnline || !$backendOnline): ?>
                <div class="bg-amber-500/10 border border-amber-500/20 text-[#f2ca50] p-4 text-xs text-left rounded space-y-2">
                    <p class="font-bold uppercase text-[10px] tracking-wider flex items-center gap-1">
                        <span class="material-symbols-outlined text-[16px]">info</span> Setup Required
                    </p>
                    <p class="text-gray-300">To route this local domain, you must start the development processes from your terminals:</p>
                    <div class="bg-black/45 p-2 font-mono text-[11px] text-gray-400 rounded border border-white/5 select-all">
                      # In c:\laragon\www\Lawmanagement\backend<br>
                      npm start<br><br>
                      # In c:\laragon\www\Lawmanagement\frontend<br>
                      npm run dev
                    </div>
                </div>
            <?php endif; ?>

            <!-- Action buttons -->
            <div class="flex flex-col gap-2 pt-2 border-t border-white/10">
                <a href="http://localhost:3000/" class="w-full bg-[#f2ca50] text-[#241a00] py-3 text-xs uppercase font-extrabold tracking-wider hover:opacity-90 transition-opacity rounded-sm">
                    Open React Dev Server (Port 3000)
                </a>
                <a href="http://localhost:5000/health" class="w-full bg-white/5 border border-white/10 hover:border-primary/30 text-white py-3 text-xs uppercase font-extrabold tracking-wider transition-all rounded-sm">
                    Open Backend API (Port 5000)
                </a>
            </div>
            
        </div>
    </main>
</body>
</html>
