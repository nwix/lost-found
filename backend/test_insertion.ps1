$base = "http://localhost:8000/api"
$creds = @{
    email = "user@test.com"
    password = "password"
}
$body = $creds | ConvertTo-Json

try {
    Write-Host "Logging in..."
    $loginRes = Invoke-WebRequest -Uri "$base/login" -Method Post -Body $body -ContentType "application/json"
    $loginData = $loginRes.Content | ConvertFrom-Json
    $token = $loginData.token
    Write-Host "Token received: $token"

    $headers = @{
        "Authorization" = "Bearer $token"
        "Accept" = "application/json"
    }

    $foundObj = @{
        category = "Smartphone"
        description = "iPhone 13 noir trouvé près de la cafétéria"
        zone_id = 1
    }
    $foundBody = $foundObj | ConvertTo-Json

    Write-Host "Posting found object..."
    $foundRes = Invoke-WebRequest -Uri "$base/found-objects" -Method Post -Body $foundBody -Headers $headers -ContentType "application/json"
    
    Write-Host "Status Code: $($foundRes.StatusCode)"
    Write-Host "Response: $($foundRes.Content)"

} catch {
    Write-Host "Error occurred:"
    Write-Host $_.Exception.Message
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $respBody = $reader.ReadToEnd()
        Write-Host "Response Body: $respBody"
    }
}
