Add-Type -AssemblyName System.Drawing
$dir = 'C:\Users\Administrator\Desktop\ERP-CRM\.workbuddy\jiandaoyun-screenshots'
$files = @('001_车间发货任务报表.png', 'test_车间发货任务报表.png', '002_裁剪库存.png', '002_现有库存.png')
foreach ($f in $files) {
    $p = Join-Path $dir $f
    if (Test-Path $p) {
        $img = [System.Drawing.Image]::FromFile($p)
        $sz = (Get-Item $p).Length
        $fname = Split-Path $p -Leaf
        Write-Host "$fname : $($img.Width)x$($img.Height), $($sz/1KB)KB"
        $img.Dispose()
    } else {
        Write-Host "NOT FOUND: $f"
    }
}
