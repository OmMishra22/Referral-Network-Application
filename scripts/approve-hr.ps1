# Run from the repository root against your local pilot database.
param(
    [Parameter(Mandatory=$true)]
    [ValidatePattern('^[a-z][a-z0-9_-]{2,49}$')]
    [string]$Username,
    [Parameter(Mandatory=$true)]
    [ValidateSet(1,2)]
    [int]$Company
)
$ErrorActionPreference = 'Stop'
$sql = "SET @member='$Username', @company=$Company;" + (Get-Content -Raw "$PSScriptRoot/approve-hr.sql")
$result = $sql | docker compose exec -T db sh -c 'MYSQL_PWD=$MYSQL_PASSWORD mysql -N -u$MYSQL_USER $MYSQL_DATABASE'
if ($LASTEXITCODE -ne 0 -or $result -ne '1') {
    throw 'No approval confirmed. Check the pending username, company and database.'
}
Write-Host 'Approved. Sign out and sign back in to open the HR workspace.'
