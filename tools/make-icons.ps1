# ===== توليد أيقونات PWA: حرف X البالوني على خلفية خضراء =====
Add-Type -AssemblyName System.Drawing

function New-BalloonXIcon {
  param([int]$size, [string]$path)
  $bmp = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.Clear([System.Drawing.Color]::Transparent)

  # خلفية متدرجة خضراء
  $rect = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
  $bg = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    $rect,
    [System.Drawing.Color]::FromArgb(255, 140, 229, 90),
    [System.Drawing.Color]::FromArgb(255, 47, 122, 0),
    135
  )
  $g.FillRectangle($bg, $rect)

  # حرف X أبيض بخطوط مستديرة (بشكل بالون)
  $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::White, ($size * 0.19))
  $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $o = $size * 0.24
  $e = $size - $o
  $g.DrawLine($pen, $o, $o, $e, $e)
  $g.DrawLine($pen, $e, $o, $o, $e)

  # لمعة خفيفة
  $gloss = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(120, 255, 255, 255), ($size * 0.05))
  $gloss.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $gloss.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $g.DrawLine($gloss, ($o + $size * 0.02), ($o + $size * 0.03), ($o + $size * 0.13), ($o + $size * 0.14))

  # عقدة البالون أسفل المنتصف
  $knot = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 40, 105, 0))
  $pts = @(
    (New-Object System.Drawing.Point(($size * 0.44), ($e - $size * 0.01))),
    (New-Object System.Drawing.Point(($size * 0.56), ($e - $size * 0.01))),
    (New-Object System.Drawing.Point(($size * 0.5), ($size * 0.79)))
  )
  $g.FillPolygon($knot, $pts)

  $g.Dispose()
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  Write-Output "OK $path ($size x $size)"
}

New-BalloonXIcon -size 192 -path 'public\icon-192.png'
New-BalloonXIcon -size 512 -path 'public\icon-512.png'
New-BalloonXIcon -size 180 -path 'public\apple-touch-icon.png'
