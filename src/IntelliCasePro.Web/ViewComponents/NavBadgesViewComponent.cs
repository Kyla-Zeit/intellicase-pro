using IntelliCasePro.Web.Data;
using IntelliCasePro.Web.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace IntelliCasePro.Web.ViewComponents;

// Sidebar navigation with live count badges. Three indexed COUNT queries per
// page render — no entity loading, no N+1 — and zero counts render no badge.
public class NavBadgesViewComponent : ViewComponent
{
    private readonly AppDbContext _db;

    public NavBadgesViewComponent(AppDbContext db)
    {
        _db = db;
    }

    public async Task<IViewComponentResult> InvokeAsync()
    {
        var today = DateTime.Today;

        var model = new NavBadgesViewModel
        {
            OpenCases = await _db.Cases.CountAsync(c =>
                c.Status != CaseStatus.Closed && c.Status != CaseStatus.Archived),
            OverdueTasks = await _db.Tasks.CountAsync(t =>
                !t.IsCompleted && t.DueDate.HasValue && t.DueDate.Value.Date < today),
            OverdueInvoices = await _db.Invoices.CountAsync(i =>
                i.Status == InvoiceStatus.Overdue ||
                (i.Status == InvoiceStatus.Sent && i.DueOn.Date < today))
        };

        return View(model);
    }
}
