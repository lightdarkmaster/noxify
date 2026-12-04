# Generates the Noxify icon set (crescent moon on a purple gradient).
# Run from the project root: powershell -ExecutionPolicy Bypass -File tools/make-icons.ps1

Add-Type -AssemblyName System.Drawing

$outDir = Join-Path (Get-Location) "icons"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$sizes = 16, 32, 48, 128

foreach ($s in $sizes) {
    $bmp = New-Object System.Drawing.Bitmap -ArgumentList $s, $s, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.Clear([System.Drawing.Color]::Transparent)

    # Circular gradient badge
    $rect = New-Object System.Drawing.Rectangle -ArgumentList 0, 0, $s, $s
    $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush -ArgumentList $rect, ([System.Drawing.Color]::FromArgb(255, 30, 27, 75)), ([System.Drawing.Color]::FromArgb(255, 124, 58, 237)), 45.0
    $pad = [Math]::Max(0.5, $s * 0.02)
    $g.FillEllipse($bgBrush, $pad, $pad, $s - (2 * $pad), $s - (2 * $pad))

    # Crescent moon (full circle minus an offset circle)
    $moonBrush = New-Object System.Drawing.SolidBrush -ArgumentList ([System.Drawing.Color]::FromArgb(255, 233, 213, 255))
    $moon = New-Object System.Drawing.Drawing2D.GraphicsPath
    $moon.AddEllipse($s * 0.26, $s * 0.20, $s * 0.50, $s * 0.50)

    $bite = New-Object System.Drawing.Drawing2D.GraphicsPath
    $bite.AddEllipse($s * 0.42, $s * 0.14, $s * 0.46, $s * 0.46)

    $region = New-Object System.Drawing.Region -ArgumentList $moon
    $region.Exclude($bite)
    $g.FillRegion($moonBrush, $region)

    # Stars
    $g.FillEllipse($moonBrush, $s * 0.70, $s * 0.68, [Math]::Max(1.0, $s * 0.06), [Math]::Max(1.0, $s * 0.06))
    if ($s -ge 32) {
        $g.FillEllipse($moonBrush, $s * 0.28, $s * 0.74, [Math]::Max(1.0, $s * 0.045), [Math]::Max(1.0, $s * 0.045))
    }

    $path = Join-Path $outDir ("icon{0}.png" -f $s)
    $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)

    $region.Dispose()
    $moon.Dispose()
    $bite.Dispose()
    $moonBrush.Dispose()
    $bgBrush.Dispose()
    $g.Dispose()
    $bmp.Dispose()
}

Write-Host "Icons written to $outDir"
