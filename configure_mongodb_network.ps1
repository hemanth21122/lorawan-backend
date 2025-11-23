# This script must be run as Administrator
$configPath = "C:\Program Files\MongoDB\Server\8.2\bin\mongod.cfg"

# Backup original config
Copy-Item $configPath "$configPath.backup"

# Read config content
$content = Get-Content $configPath -Raw

# Replace bindIp: 127.0.0.1 with bindIp: 0.0.0.0
$content = $content -replace "bindIp: 127.0.0.1", "bindIp: 0.0.0.0"

# Save modified config
$content | Set-Content $configPath

# Add firewall rule for MongoDB
New-NetFirewallRule -DisplayName "MongoDB" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 27017

# Restart MongoDB service
Restart-Service -Name MongoDB

Write-Host "MongoDB has been configured to accept remote connections."
Write-Host "Your MongoDB is now accessible at: mongodb://YOUR_IP:27017"
Write-Host "Replace YOUR_IP with this computer's IP address"
Write-Host ""
Write-Host "To get this computer's IP address, run: ipconfig"