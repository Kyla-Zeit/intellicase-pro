namespace IntelliCasePro.Web.Models;

public class SearchResultsViewModel
{
    public string Query { get; set; } = "";
    public bool TooShort { get; set; }
    public List<CaseFile> Cases { get; set; } = new();
    public List<Client> Clients { get; set; } = new();
    public List<EvidenceItem> Evidence { get; set; } = new();
    public List<CaseTask> Tasks { get; set; } = new();

    public int TotalShown => Cases.Count + Clients.Count + Evidence.Count + Tasks.Count;
}

public class NavBadgesViewModel
{
    public int OpenCases { get; set; }
    public int OverdueTasks { get; set; }
    public int OverdueInvoices { get; set; }
}
