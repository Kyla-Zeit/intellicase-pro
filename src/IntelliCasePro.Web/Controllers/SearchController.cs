using IntelliCasePro.Web.Data;
using IntelliCasePro.Web.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace IntelliCasePro.Web.Controllers;

// Global search across cases, clients, evidence, and tasks.
// The app-wide AuthorizeFilter in Program.cs already requires a signed-in
// user; [Authorize] is repeated here so the requirement stays explicit if
// that global filter ever changes. All queries are EF Core LINQ, so the
// search term is always a bound parameter, never interpolated SQL.
[Authorize]
public class SearchController : Controller
{
    private const int MaxResultsPerGroup = 10;
    private const int MaxQueryLength = 100;

    private readonly AppDbContext _db;

    public SearchController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> Index(string? q)
    {
        var query = (q ?? string.Empty).Trim();
        if (query.Length > MaxQueryLength)
        {
            query = query[..MaxQueryLength];
        }

        var model = new SearchResultsViewModel { Query = query };
        ViewData["Title"] = "Search";
        ViewData["Subtitle"] = "Cases, clients, evidence, and tasks in one place.";

        if (query.Length < 2)
        {
            model.TooShort = query.Length > 0;
            return View(model);
        }

        // Lower-cased once and compared against lower-cased columns so the
        // match is case-insensitive on SQLite without collation assumptions.
        var term = query.ToLowerInvariant();

        model.Cases = await _db.Cases
            .AsNoTracking()
            .Include(c => c.Client)
            .Where(c =>
                c.CaseNumber.ToLower().Contains(term) ||
                c.Title.ToLower().Contains(term) ||
                c.Summary.ToLower().Contains(term) ||
                c.SubjectName.ToLower().Contains(term) ||
                c.Jurisdiction.ToLower().Contains(term) ||
                (c.Client != null && c.Client.Name.ToLower().Contains(term)) ||
                (c.Client != null && c.Client.CompanyName.ToLower().Contains(term)))
            .OrderByDescending(c => c.LastActivityOn)
            .Take(MaxResultsPerGroup)
            .ToListAsync();

        model.Clients = await _db.Clients
            .AsNoTracking()
            .Where(c =>
                c.Name.ToLower().Contains(term) ||
                c.CompanyName.ToLower().Contains(term) ||
                c.Email.ToLower().Contains(term) ||
                c.Phone.ToLower().Contains(term))
            .OrderBy(c => c.Name)
            .Take(MaxResultsPerGroup)
            .ToListAsync();

        model.Evidence = await _db.EvidenceItems
            .AsNoTracking()
            .Include(e => e.CaseFile)
            .Where(e =>
                e.ReferenceNumber.ToLower().Contains(term) ||
                e.Title.ToLower().Contains(term) ||
                e.Description.ToLower().Contains(term) ||
                e.FileName.ToLower().Contains(term) ||
                e.Tags.ToLower().Contains(term) ||
                (e.CaseFile != null && e.CaseFile.CaseNumber.ToLower().Contains(term)))
            .OrderByDescending(e => e.AddedOn)
            .Take(MaxResultsPerGroup)
            .ToListAsync();

        model.Tasks = await _db.Tasks
            .AsNoTracking()
            .Include(t => t.CaseFile)
            .Where(t =>
                t.Title.ToLower().Contains(term) ||
                t.AssignedTo.ToLower().Contains(term) ||
                t.Notes.ToLower().Contains(term) ||
                (t.CaseFile != null && t.CaseFile.CaseNumber.ToLower().Contains(term)))
            .OrderBy(t => t.IsCompleted)
            .ThenBy(t => t.DueDate)
            .Take(MaxResultsPerGroup)
            .ToListAsync();

        return View(model);
    }
}
