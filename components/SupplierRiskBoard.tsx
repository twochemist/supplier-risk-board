"use client";

import { FormEvent, useMemo, useState } from "react";
import { initialIssues } from "@/data/issues";
import type {
  IssueFormValues,
  IssueStatus,
  RiskLevel,
  SupplierIssue,
} from "@/types/supplier-risk";

const riskLevels: Array<RiskLevel | "All"> = [
  "All",
  "Low",
  "Medium",
  "High",
  "Critical",
];

const statuses: Array<IssueStatus | "All"> = [
  "All",
  "Open",
  "Contained",
  "In Progress",
  "Closed",
];

const riskStyles: Record<RiskLevel, string> = {
  Low: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  Medium: "border-amber-400/30 bg-amber-400/10 text-amber-200",
  High: "border-orange-400/30 bg-orange-400/10 text-orange-200",
  Critical: "border-red-400/40 bg-red-500/15 text-red-200",
};

const statusStyles: Record<IssueStatus, string> = {
  Open: "border-sky-400/30 bg-sky-400/10 text-sky-200",
  Contained: "border-violet-400/30 bg-violet-400/10 text-violet-200",
  "In Progress": "border-amber-400/30 bg-amber-400/10 text-amber-200",
  Closed: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
};

const defaultFormValues: IssueFormValues = {
  supplier: "",
  partNumber: "",
  issueType: "",
  riskLevel: "Medium",
  status: "Open",
  owner: "",
  dueDate: "",
  partsAtRisk: "",
};

const dateFormatter = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "2-digit",
  year: "numeric",
});

const numberFormatter = new Intl.NumberFormat("en");

function sortByDueDate(a: SupplierIssue, b: SupplierIssue) {
  return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
}

function isRequired(value: string) {
  return value.trim().length > 0;
}

export function SupplierRiskBoard() {
  const [issues, setIssues] = useState<SupplierIssue[]>(initialIssues);
  const [riskFilter, setRiskFilter] = useState<RiskLevel | "All">("All");
  const [statusFilter, setStatusFilter] = useState<IssueStatus | "All">("All");
  const [formValues, setFormValues] =
    useState<IssueFormValues>(defaultFormValues);
  const [formError, setFormError] = useState("");

  const filteredIssues = useMemo(() => {
    return issues
      .filter((issue) => riskFilter === "All" || issue.riskLevel === riskFilter)
      .filter((issue) => statusFilter === "All" || issue.status === statusFilter)
      .sort(sortByDueDate);
  }, [issues, riskFilter, statusFilter]);

  const kpis = useMemo(() => {
    const openIssues = issues.filter((issue) => issue.status !== "Closed");
    const criticalSuppliers = new Set(
      issues
        .filter((issue) => issue.riskLevel === "Critical")
        .map((issue) => issue.supplier),
    );
    const averageDelay =
      issues.reduce((sum, issue) => sum + issue.daysDelayed, 0) / issues.length;
    const partsAtRisk = openIssues.reduce(
      (sum, issue) => sum + issue.partsAtRisk,
      0,
    );

    return [
      {
        label: "Open Issues",
        value: openIssues.length.toString(),
        detail: "active supplier escalations",
      },
      {
        label: "Critical Suppliers",
        value: criticalSuppliers.size.toString(),
        detail: "requiring daily follow-up",
      },
      {
        label: "Average Delay",
        value: `${averageDelay.toFixed(1)}d`,
        detail: "across tracked issues",
      },
      {
        label: "Parts at Risk",
        value: numberFormatter.format(partsAtRisk),
        detail: "open or contained exposure",
      },
    ];
  }, [issues]);

  function updateFormField<Field extends keyof IssueFormValues>(
    field: Field,
    value: IssueFormValues[Field],
  ) {
    setFormValues((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const requiredFields: Array<keyof IssueFormValues> = [
      "supplier",
      "partNumber",
      "issueType",
      "owner",
      "dueDate",
      "partsAtRisk",
    ];
    const hasMissingFields = requiredFields.some(
      (field) => !isRequired(formValues[field]),
    );
    const partsAtRisk = Number(formValues.partsAtRisk);

    if (hasMissingFields) {
      setFormError("Complete all required fields before adding an issue.");
      return;
    }

    if (!Number.isFinite(partsAtRisk) || partsAtRisk < 0) {
      setFormError("Parts at risk must be a positive number.");
      return;
    }

    const newIssue: SupplierIssue = {
      id: `SRB-${Math.floor(1000 + Math.random() * 9000)}`,
      supplier: formValues.supplier.trim(),
      partNumber: formValues.partNumber.trim().toUpperCase(),
      issueType: formValues.issueType.trim(),
      riskLevel: formValues.riskLevel,
      status: formValues.status,
      owner: formValues.owner.trim(),
      dueDate: formValues.dueDate,
      daysDelayed: 0,
      partsAtRisk,
    };

    setIssues((current) => [newIssue, ...current]);
    setFormValues(defaultFormValues);
  }

  return (
    <main className="min-h-screen px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-5 rounded-lg border border-white/10 bg-white/[0.04] p-5 shadow-panel backdrop-blur md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-sky-300">
              Industrial operations dashboard
            </p>
            <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Supplier Risk Board
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-300 sm:text-base">
              Track supplier quality, delivery, containment, and
              industrialization issues before they hit production continuity.
            </p>
          </div>
          <div className="rounded-md border border-sky-400/20 bg-sky-400/10 px-4 py-3 text-sm text-sky-100">
            <span className="block text-xs uppercase tracking-[0.16em] text-sky-300">
              Version
            </span>
            Local mock data / No backend
          </div>
        </header>

        <section
          aria-label="Supplier risk KPIs"
          className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {kpis.map((kpi) => (
            <article
              key={kpi.label}
              className="rounded-lg border border-white/10 bg-white/[0.045] p-5 shadow-panel"
            >
              <p className="text-sm text-slate-400">{kpi.label}</p>
              <p className="mt-3 text-3xl font-semibold text-white">
                {kpi.value}
              </p>
              <p className="mt-2 text-xs uppercase tracking-[0.14em] text-slate-500">
                {kpi.detail}
              </p>
            </article>
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_24rem]">
          <div className="rounded-lg border border-white/10 bg-graphite-900/80 shadow-panel">
            <div className="flex flex-col gap-4 border-b border-white/10 p-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Supplier issues
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Sorted by nearest due date. Filter by risk level and status.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm text-slate-300">
                  <span className="mb-2 block text-xs uppercase tracking-[0.14em] text-slate-500">
                    Risk
                  </span>
                  <select
                    value={riskFilter}
                    onChange={(event) =>
                      setRiskFilter(event.target.value as RiskLevel | "All")
                    }
                    className="w-full rounded-md border border-white/10 bg-graphite-800 px-3 py-2 text-sm text-white outline-none ring-sky-400/30 transition focus:ring-4"
                  >
                    {riskLevels.map((risk) => (
                      <option key={risk}>{risk}</option>
                    ))}
                  </select>
                </label>
                <label className="text-sm text-slate-300">
                  <span className="mb-2 block text-xs uppercase tracking-[0.14em] text-slate-500">
                    Status
                  </span>
                  <select
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value as IssueStatus | "All")
                    }
                    className="w-full rounded-md border border-white/10 bg-graphite-800 px-3 py-2 text-sm text-white outline-none ring-sky-400/30 transition focus:ring-4"
                  >
                    {statuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-white/10 text-left text-sm">
                <thead className="bg-white/[0.03] text-xs uppercase tracking-[0.14em] text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Supplier</th>
                    <th className="px-5 py-4 font-semibold">Part Number</th>
                    <th className="px-5 py-4 font-semibold">Issue Type</th>
                    <th className="px-5 py-4 font-semibold">Risk Level</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Owner</th>
                    <th className="px-5 py-4 font-semibold">Due Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredIssues.map((issue) => (
                    <tr
                      key={issue.id}
                      className="transition hover:bg-white/[0.035]"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-white">
                        {issue.supplier}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-slate-300">
                        {issue.partNumber}
                      </td>
                      <td className="min-w-64 px-5 py-4 text-slate-300">
                        {issue.issueType}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${riskStyles[issue.riskLevel]}`}
                        >
                          {issue.riskLevel}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyles[issue.status]}`}
                        >
                          {issue.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-300">
                        {issue.owner}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-300">
                        {dateFormatter.format(new Date(issue.dueDate))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <aside className="rounded-lg border border-white/10 bg-white/[0.045] p-5 shadow-panel">
            <h2 className="text-lg font-semibold text-white">Create issue</h2>
            <p className="mt-1 text-sm text-slate-400">
              Add a local issue to simulate supplier escalation intake.
            </p>

            <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
              <TextInput
                label="Supplier"
                value={formValues.supplier}
                onChange={(value) => updateFormField("supplier", value)}
                placeholder="Example: Atlas Castings"
              />
              <TextInput
                label="Part Number"
                value={formValues.partNumber}
                onChange={(value) => updateFormField("partNumber", value)}
                placeholder="Example: HSG-4201-B"
              />
              <TextInput
                label="Issue Type"
                value={formValues.issueType}
                onChange={(value) => updateFormField("issueType", value)}
                placeholder="Example: Dimensional deviation"
              />
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
                <SelectInput
                  label="Risk Level"
                  value={formValues.riskLevel}
                  options={riskLevels.filter((risk) => risk !== "All")}
                  onChange={(value) =>
                    updateFormField("riskLevel", value as RiskLevel)
                  }
                />
                <SelectInput
                  label="Status"
                  value={formValues.status}
                  options={statuses.filter((status) => status !== "All")}
                  onChange={(value) =>
                    updateFormField("status", value as IssueStatus)
                  }
                />
              </div>
              <TextInput
                label="Owner"
                value={formValues.owner}
                onChange={(value) => updateFormField("owner", value)}
                placeholder="Example: A. Arjona"
              />
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
                <TextInput
                  label="Due Date"
                  type="date"
                  value={formValues.dueDate}
                  onChange={(value) => updateFormField("dueDate", value)}
                />
                <TextInput
                  label="Parts at Risk"
                  type="number"
                  value={formValues.partsAtRisk}
                  onChange={(value) => updateFormField("partsAtRisk", value)}
                  placeholder="5000"
                />
              </div>

              {formError ? (
                <p className="rounded-md border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                  {formError}
                </p>
              ) : null}

              <button
                type="submit"
                className="w-full rounded-md bg-sky-400 px-4 py-3 text-sm font-semibold text-graphite-950 transition hover:bg-sky-300 focus:outline-none focus:ring-4 focus:ring-sky-400/30"
              >
                Add supplier issue
              </button>
            </form>
          </aside>
        </section>
      </div>
    </main>
  );
}

type TextInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "date" | "number";
};

function TextInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: TextInputProps) {
  return (
    <label className="block text-sm text-slate-300">
      <span className="mb-2 block text-xs uppercase tracking-[0.14em] text-slate-500">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        min={type === "number" ? "0" : undefined}
        className="w-full rounded-md border border-white/10 bg-graphite-800 px-3 py-2.5 text-sm text-white outline-none ring-sky-400/30 transition placeholder:text-slate-600 focus:border-sky-400/50 focus:ring-4"
      />
    </label>
  );
}

type SelectInputProps = {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
};

function SelectInput({ label, value, options, onChange }: SelectInputProps) {
  return (
    <label className="block text-sm text-slate-300">
      <span className="mb-2 block text-xs uppercase tracking-[0.14em] text-slate-500">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-md border border-white/10 bg-graphite-800 px-3 py-2.5 text-sm text-white outline-none ring-sky-400/30 transition focus:border-sky-400/50 focus:ring-4"
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}
