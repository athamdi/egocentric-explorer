Write-Host "Running security checks..." -ForegroundColor Cyan

# Check 1: No .env files staged
$envFiles = git diff --cached --name-only | Select-String "\.env"
if ($envFiles) {
    Write-Host "BLOCKED: .env file is staged!" -ForegroundColor Red
    Write-Host $envFiles
    exit 1
}

# Check 2: No secrets in staged files
$secrets = git diff --cached | Select-String -Pattern "sk-|api_key|API_KEY|SECRET|password|token" -CaseSensitive
if ($secrets) {
    Write-Host "BLOCKED: Possible secret detected in staged changes!" -ForegroundColor Red
    Write-Host $secrets
    exit 1
}

# Check 3: node_modules not staged
$nodeModules = git diff --cached --name-only | Select-String "node_modules"
if ($nodeModules) {
    Write-Host "BLOCKED: node_modules is staged!" -ForegroundColor Red
    exit 1
}

Write-Host "All security checks passed!" -ForegroundColor Green
Write-Host "Safe to push." -ForegroundColor Green
