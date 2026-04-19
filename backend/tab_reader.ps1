Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes

$tabs = @()
$chromeProcesses = Get-Process chrome -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 }

foreach ($p in $chromeProcesses) {
    try {
        $rootElement = [System.Windows.Automation.AutomationElement]::FromHandle($p.MainWindowHandle)
        
        # In Chrome, tabs are usually ControlType.TabItem
        $condition = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::TabItem)
        $tabElements = $rootElement.FindAll([System.Windows.Automation.TreeScope]::Descendants, $condition)

        foreach ($tab in $tabElements) {
            $name = $tab.Current.Name
            if (![string]::IsNullOrWhiteSpace($name)) {
                $tabs += $name
            }
        }
    } catch {
        # ignore errors for individual windows
    }
}

$tabs | Select-Object -Unique | ConvertTo-Json
