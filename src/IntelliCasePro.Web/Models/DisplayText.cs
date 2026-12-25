using System;
using System.ComponentModel.DataAnnotations;
using System.Reflection;
using System.Text.RegularExpressions;

namespace IntelliCasePro.Web.Models;

/// <summary>Human-readable labels for enum values shown in the UI (e.g. "Awaiting Client", not "AwaitingClient").</summary>
public static class DisplayText
{
    public static string For(Enum value)
    {
        var display = value.GetType()
            .GetField(value.ToString())
            ?.GetCustomAttribute<DisplayAttribute>()
            ?.GetName();
        return display ?? Regex.Replace(value.ToString(), "(?<=[a-z0-9])(?=[A-Z])", " ");
    }

    /// <summary>CSS class suffix for status badges, e.g. "status-awaiting-client".</summary>
    public static string StatusClass(CaseStatus status) =>
        "status-" + Regex.Replace(status.ToString(), "(?<=[a-z0-9])(?=[A-Z])", "-").ToLowerInvariant();
}
