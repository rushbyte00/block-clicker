# Generates the branded bitmap art used by the Inno Setup installer wizard.
# Run from the project root: powershell -ExecutionPolicy Bypass -File scripts\make-installer-art.ps1
Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root 'installer\assets'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$logoPath = Join-Path $root 'src\assets\logo.png'

function New-RoundRectPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = [float]($r * 2)
  $p.AddArc($x, $y, $d, $d, 180, 90)
  $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $p.CloseFigure()
  return $p
}

function Draw-Large([int]$scale) {
  $w = 164 * $scale; $h = 314 * $scale
  $bmp = New-Object System.Drawing.Bitmap($w, $h, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

  # Base diagonal gradient
  $rect = New-Object System.Drawing.Rectangle(0, 0, $w, $h)
  $bg = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, [System.Drawing.Color]::FromArgb(255, 9, 12, 28), [System.Drawing.Color]::FromArgb(255, 36, 26, 102), 130.0)
  $g.FillRectangle($bg, $rect)

  # Soft colour glows
  $glows = @(
    @{ cx = 40; cy = 58; rx = 120; ry = 110; c = @(124, 107, 255); a = 96 },
    @{ cx = 150; cy = 250; rx = 110; ry = 120; c = @(56, 216, 255); a = 54 },
    @{ cx = 120; cy = 150; rx = 80; ry = 70; c = @(255, 92, 184); a = 34 }
  )
  foreach ($glow in $glows) {
    $gp = New-Object System.Drawing.Drawing2D.GraphicsPath
    $gp.AddEllipse(($glow.cx - $glow.rx) * $scale, ($glow.cy - $glow.ry) * $scale, $glow.rx * 2 * $scale, $glow.ry * 2 * $scale)
    $brush = New-Object System.Drawing.Drawing2D.PathGradientBrush($gp)
    $brush.CenterColor = [System.Drawing.Color]::FromArgb($glow.a, $glow.c[0], $glow.c[1], $glow.c[2])
    $brush.SurroundColors = @([System.Drawing.Color]::FromArgb(0, $glow.c[0], $glow.c[1], $glow.c[2]))
    $g.FillPath($brush, $gp)
    $brush.Dispose(); $gp.Dispose()
  }

  # Faint perspective-ish grid lines
  $gridPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(26, 160, 190, 255), [float](1 * $scale))
  for ($i = 0; $i -le 6; $i++) {
    $y = (40 + $i * 46) * $scale
    $g.DrawLine($gridPen, 0, $y, $w, ($y + 28 * $scale))
  }
  $gridPen.Dispose()

  # Twinkling star dots
  $starBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(190, 220, 230, 255))
  $stars = @(@(24, 34, 1.6), @(140, 48, 1.3), @(132, 96, 1.1), @(20, 150, 1.2), @(146, 176, 1.4), @(30, 268, 1.3), @(138, 290, 1.2))
  foreach ($s in $stars) {
    $r = $s[2] * $scale
    $g.FillEllipse($starBrush, $s[0] * $scale - $r, $s[1] * $scale - $r, $r * 2, $r * 2)
  }
  $starBrush.Dispose()

  # App icon tile with violet glow
  $iconSize = 88 * $scale
  $iconX = ($w - $iconSize) / 2
  $iconY = 56 * $scale
  $tile = New-RoundRectPath ($iconX - 5 * $scale) ($iconY - 5 * $scale) ($iconSize + 10 * $scale) ($iconSize + 10 * $scale) (24 * $scale)
  $tilePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(130, 140, 130, 255), [float](2 * $scale))
  $g.DrawPath($tilePen, $tile)
  $tilePen.Dispose(); $tile.Dispose()
  $logo = [System.Drawing.Image]::FromFile($logoPath)
  $g.DrawImage($logo, [float]$iconX, [float]$iconY, [float]$iconSize, [float]$iconSize)
  $logo.Dispose()

  # Centre-aligned typography
  $fmt = New-Object System.Drawing.StringFormat
  $fmt.Alignment = [System.Drawing.StringAlignment]::Center
  $fmt.LineAlignment = [System.Drawing.StringAlignment]::Near

  $titleFont = New-Object System.Drawing.Font('Segoe UI', [float](21 * $scale), [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $white = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 244, 246, 255))
  $g.DrawString('BLOCK', $titleFont, $white, [float]($w / 2), [float](166 * $scale), $fmt)
  $g.DrawString('CLICKER', $titleFont, $white, [float]($w / 2), [float](190 * $scale), $fmt)
  $titleFont.Dispose()

  $subFont = New-Object System.Drawing.Font('Segoe UI', [float](7.2 * $scale), [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $cyan = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 124, 245, 227))
  $g.DrawString('IDLE MINING SIMULATOR', $subFont, $cyan, [float]($w / 2), [float](223 * $scale), $fmt)
  $subFont.Dispose(); $cyan.Dispose(); $white.Dispose(); $fmt.Dispose()

  # Tri-colour accent bar
  $segW = 22 * $scale; $gap = 5 * $scale; $total = $segW * 3 + $gap * 2
  $sx = ($w - $total) / 2; $sy = 262 * $scale; $sh = 3 * $scale
  $cols = @(@(124, 107, 255), @(56, 216, 255), @(255, 92, 184))
  for ($i = 0; $i -lt 3; $i++) {
    $c = $cols[$i]
    $b = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, $c[0], $c[1], $c[2]))
    $x = $sx + $i * ($segW + $gap)
    $g.FillRectangle($b, [float]$x, [float]$sy, [float]$segW, [float]$sh)
    $b.Dispose()
  }

  # Bottom caption
  $capFont = New-Object System.Drawing.Font('Segoe UI', [float](6.4 * $scale), [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $capBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(170, 180, 190, 240))
  $fmt2 = New-Object System.Drawing.StringFormat
  $fmt2.Alignment = [System.Drawing.StringAlignment]::Center
  $g.DrawString('v1.0.0  |  RustByte', $capFont, $capBrush, [float]($w / 2), [float](280 * $scale), $fmt2)
  $capFont.Dispose(); $capBrush.Dispose(); $fmt2.Dispose()

  $g.Dispose(); $bg.Dispose()
  $name = if ($scale -eq 1) { 'wizard-large.bmp' } else { 'wizard-large-2x.bmp' }
  $bmp.Save((Join-Path $outDir $name), [System.Drawing.Imaging.ImageFormat]::Bmp)
  $bmp.Dispose()
}

function Draw-Small([int]$scale) {
  $w = 55 * $scale; $h = 55 * $scale
  $bmp = New-Object System.Drawing.Bitmap($w, $h, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.Clear([System.Drawing.Color]::White)
  $size = 45 * $scale
  $off = (($w - $size) / 2)
  $logo = [System.Drawing.Image]::FromFile($logoPath)
  $g.DrawImage($logo, [float]$off, [float]$off, [float]$size, [float]$size)
  $logo.Dispose()
  $g.Dispose()
  $name = if ($scale -eq 1) { 'wizard-small.bmp' } else { 'wizard-small-2x.bmp' }
  $bmp.Save((Join-Path $outDir $name), [System.Drawing.Imaging.ImageFormat]::Bmp)
  $bmp.Dispose()
}

Draw-Large 1
Draw-Large 2
Draw-Small 1
Draw-Small 2
Write-Output "Installer art written to installer\assets"
Get-ChildItem $outDir | Select-Object Name, Length

