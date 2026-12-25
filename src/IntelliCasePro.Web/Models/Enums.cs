using System.ComponentModel.DataAnnotations;

namespace IntelliCasePro.Web.Models;

public enum CaseStatus
{
    Intake,
    Active,
    Surveillance,
    [Display(Name = "Awaiting Client")]
    AwaitingClient,
    Closed,
    Archived
}

public enum PriorityLevel
{
    Low,
    Medium,
    High,
    Critical
}

public enum CaseIntakeType
{
    Surveillance,
    Background,
    Insurance,
    Domestic,
    Corporate,
    [Display(Name = "Locate / Skip Trace")]
    LocateSkipTrace,
    [Display(Name = "Due Diligence")]
    DueDiligence,
    [Display(Name = "Fraud Review")]
    FraudReview
}

public enum EvidenceType
{
    Document,
    Photo,
    Video,
    Audio,
    [Display(Name = "Digital Forensic")]
    DigitalForensic,
    Receipt
}

public enum TimeActivityType
{
    Surveillance,
    Research,
    Statement,
    [Display(Name = "Court Preparation")]
    CourtPrep,
    [Display(Name = "Field Visit")]
    FieldVisit,
    Reporting,
    Travel
}

public enum ExpenseCategory
{
    Mileage,
    Travel,
    Meals,
    Lodging,
    Equipment,
    [Display(Name = "Filing Fee")]
    FilingFee,
    Research,
    Misc
}

public enum InvoiceStatus
{
    Draft,
    Sent,
    Paid,
    Overdue
}
