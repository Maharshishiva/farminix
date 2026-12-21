"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  MessageCircle,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import { customerApi } from "@/lib/farminix/customerApi";
import type { SiteConfigState } from "@/lib/farminix/siteConfigTypes";
import type { SupportRequest } from "@/types/farminix";
import { getStatusTone } from "./adminUtils";

interface EnquiriesTabProps {
  config: SiteConfigState;
  initialEnquiries?: SupportRequest[];
  initialTotal?: number;
  onConfigChange: (next: Partial<SiteConfigState>) => void;
  onPublish: () => Promise<void>;
  isSaving: boolean;
  onSummaryRefresh: () => void;
}

export function EnquiriesTab({
  config,
  initialEnquiries,
  initialTotal,
  onConfigChange,
  onPublish,
  isSaving,
  onSummaryRefresh,
}: EnquiriesTabProps) {
  const PAGE_SIZE = 25;
  const [subTab, setSubTab] = useState<"inbox" | "trash" | "page">("inbox");
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState<SupportRequest[]>(
    () => initialEnquiries ?? []
  );
  const [total, setTotal] = useState(
    () => initialTotal ?? initialEnquiries?.length ?? 0
  );
  const skipInitialFetchRef = useRef(initialEnquiries !== undefined);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadRows = useCallback(async (trash: boolean, targetPage: number) => {
    setLoading(true);
    setError("");
    try {
      const data = await customerApi<{
        enquiries: SupportRequest[];
        total: number;
      }>(`/api/site-config/queries?page=${targetPage}&trash=${trash ? "1" : "0"}`);
      setRows(data.enquiries || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load enquiries."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (subTab === "page") return;
    if (subTab === "inbox" && page === 0 && skipInitialFetchRef.current) {
      skipInitialFetchRef.current = false;
      return;
    }
    let active = true;
    customerApi<{ enquiries: SupportRequest[]; total: number }>(
      `/api/site-config/queries?page=${page}&trash=${subTab === "trash" ? "1" : "0"}`
    )
      .then((data) => {
        if (active) {
          setRows(data.enquiries || []);
          setTotal(data.total || 0);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load enquiries."
          );
        }
      });
    return () => {
      active = false;
    };
  }, [subTab, page]);

  const patchLocal = (id: string, patch: Partial<SupportRequest>) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  };

  const handleSave = async (row: SupportRequest) => {
    setSavingId(row.id);
    setError("");
    setNotice("");
    try {
      const status =
        row.status === "Received" ? "new" : row.status;
      const data = await customerApi<{ enquiry: SupportRequest }>(
        "/api/site-config/queries",
        {
          method: "PATCH",
          body: JSON.stringify({
            id: row.id,
            status,
            adminNotes: row.adminNotes || "",
            publicReply: row.publicReply || "",
          }),
        }
      );
      patchLocal(row.id, data.enquiry);
      setNotice("Enquiry saved and reply updated.");
      onSummaryRefresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update enquiry."
      );
    } finally {
      setSavingId("");
    }
  };

  const handleMove = async (id: string, restore: boolean) => {
    setSavingId(id);
    setError("");
    setNotice("");
    try {
      await customerApi("/api/site-config/queries", {
        method: restore ? "PATCH" : "DELETE",
        body: JSON.stringify(restore ? { id, action: "restore" } : { id }),
      });
      setNotice(restore ? "Restored to inbox." : "Moved to Trash.");
      await loadRows(subTab === "trash", page);
      onSummaryRefresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update enquiry."
      );
    } finally {
      setSavingId("");
    }
  };

  const visibleRows =
    statusFilter === "all"
      ? rows
      : rows.filter((r) => r.status === statusFilter);

  const qCfg = config.queriesPage;

  return (
    <div className="space-y-5 mt-6">
      <div className="admin-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="admin-eyebrow">
            <span /> CUSTOMER CONVERSATIONS
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-[#181614] mt-1">
            Support &amp; Enquiries
          </h1>
          <p className="text-xs text-[#666057] mt-0.5">
            Read support requests, reply to customers, manage trash, and edit
            the public /queries page.
          </p>
        </div>
        <Link href="/queries" target="_blank" className="admin-btn-secondary">
          View Any Queries? page <ExternalLink size={13} />
        </Link>
      </div>

      <div className="admin-card py-2.5 px-3 flex flex-wrap gap-2">
        {(
          [
            { id: "inbox", label: "Inbox" },
            { id: "trash", label: "Trash" },
            { id: "page", label: "Edit enquiry page" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setSubTab(t.id);
              setPage(0);
              setNotice("");
              setError("");
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              subTab === t.id
                ? "bg-[#4f1891] text-white"
                : "text-[#4a4640] hover:bg-[#f5efe4]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#c0261a] bg-[#fef2f2] px-4 py-3 text-xs text-[#c0261a]"
        >
          {error}
        </div>
      )}
      {notice && (
        <div
          role="status"
          className="rounded-lg border border-[#cce7d4] bg-[#edf7f0] px-4 py-2.5 text-xs font-medium text-[#166534]"
        >
          {notice}
        </div>
      )}

      {subTab === "page" ? (
        <section className="admin-card space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#141210]">
              /queries Page Content
            </h2>
            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={qCfg.enabled}
                onChange={(e) =>
                  onConfigChange({
                    queriesPage: { ...qCfg, enabled: e.target.checked },
                  })
                }
              />
              Accepting public enquiries
            </label>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {(
              [
                ["title", "Page title"],
                ["badge", "Intro badge"],
                ["subtitle", "Introduction"],
                ["formHeading", "Form heading"],
                ["submitLabel", "Submit button label"],
                ["successMessage", "Confirmation message"],
                ["privacyNote", "Privacy note"],
                ["complianceTitle", "Compliance heading"],
                ["complianceBody", "Compliance information"],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className={`block text-xs font-semibold text-[#3d3833] ${
                  ["subtitle", "successMessage", "privacyNote", "complianceBody"].includes(key)
                    ? "md:col-span-2"
                    : ""
                }`}
              >
                {label}
                <textarea
                  rows={key === "complianceBody" ? 4 : 2}
                  value={qCfg[key]}
                  onChange={(e) =>
                    onConfigChange({
                      queriesPage: { ...qCfg, [key]: e.target.value },
                    })
                  }
                  className="admin-input mt-1.5"
                />
              </label>
            ))}
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void onPublish()}
            className="admin-btn-primary"
          >
            <Save size={14} /> {isSaving ? "Publishing…" : "Save Changes"}
          </button>
        </section>
      ) : (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#141210]">
              {subTab === "trash" ? "Trash" : "Enquiries"} ({total})
            </h2>
            <div className="flex flex-wrap gap-2">
              {subTab === "inbox" && (
                <select
                  aria-label="Filter enquiry status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="admin-input w-auto py-1.5 text-xs"
                >
                  <option value="all">All statuses</option>
                  <option value="new">New</option>
                  <option value="in-progress">In progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              )}
              <button
                type="button"
                disabled={loading}
                onClick={() => void loadRows(subTab === "trash", page)}
                className="admin-btn-secondary"
              >
                <RefreshCw
                  size={13}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh inbox
              </button>
            </div>
          </div>

          {visibleRows.length === 0 ? (
            <div className="admin-card py-12 text-center space-y-2 text-[#4a4640]">
              <MessageCircle size={28} className="mx-auto text-[#4f1891]" />
              <strong className="block text-sm text-[#141210]">
                {subTab === "trash" ? "Trash is empty" : "No enquiries yet"}
              </strong>
              <p className="text-xs">
                {subTab === "trash"
                  ? "Deleted enquiries appear here and can be restored."
                  : "Customer submissions will appear here."}
              </p>
            </div>
          ) : (
            visibleRows.map((row) => (
              <article key={row.id} className="admin-card space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[#141210]">
                      {row.name || "Customer"}
                    </h3>
                    <p className="text-xs text-[#4a4640]">
                      {new Date(row.createdAt).toLocaleString("en-IN")} ·{" "}
                      {row.source === "support" ? "Support request" : "Enquiry"}{" "}
                      · {row.kind}
                      {row.orderId ? ` · Order ${row.orderId}` : ""}
                    </p>
                  </div>
                  <span
                    className={`admin-badge tone-${getStatusTone(row.status)}`}
                  >
                    {row.status}
                  </span>
                </div>

                <div className="flex flex-wrap gap-4 text-xs">
                  {row.mobile && (
                    <a
                      href={`tel:${row.mobile}`}
                      className="font-semibold text-[#4f1891] hover:underline"
                    >
                      {row.mobile}
                    </a>
                  )}
                  {row.email && (
                    <a
                      href={`mailto:${row.email}`}
                      className="font-semibold text-[#4f1891] hover:underline"
                    >
                      {row.email}
                    </a>
                  )}
                </div>

                <p className="rounded-xl bg-[#fbf7ee] border border-[#e4dcc9] p-4 text-sm text-[#141210] whitespace-pre-wrap">
                  {row.message}
                </p>

                {subTab !== "trash" && (
                  <div className="grid md:grid-cols-[1fr_2fr] gap-4">
                    <label className="text-xs font-semibold text-[#3d3833]">
                      Status
                      <select
                        value={row.status === "Received" ? "new" : row.status}
                        onChange={(e) =>
                          patchLocal(row.id, {
                            status: e.target.value as SupportRequest["status"],
                          })
                        }
                        className="admin-input mt-1.5"
                      >
                        <option value="new">New</option>
                        <option value="in-progress">In progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </label>
                    <label className="text-xs font-semibold text-[#3d3833]">
                      Private staff notes
                      <textarea
                        rows={2}
                        value={row.adminNotes || ""}
                        onChange={(e) =>
                          patchLocal(row.id, { adminNotes: e.target.value })
                        }
                        className="admin-input mt-1.5"
                      />
                    </label>
                    <label className="md:col-span-2 text-xs font-semibold text-[#3d3833]">
                      Reply to customer (visible in customer&apos;s My requests)
                      <textarea
                        rows={3}
                        value={row.publicReply || ""}
                        onChange={(e) =>
                          patchLocal(row.id, { publicReply: e.target.value })
                        }
                        className="admin-input mt-1.5"
                      />
                    </label>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#e4dcc9]">
                  <span className="text-[11px] font-mono text-[#6b645c]">
                    Ref: {row.id}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {subTab === "trash" ? (
                      <button
                        type="button"
                        disabled={savingId === row.id}
                        onClick={() => void handleMove(row.id, true)}
                        className="admin-btn-secondary"
                      >
                        <RotateCcw size={13} /> Restore enquiry
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={savingId === row.id}
                          onClick={() => void handleMove(row.id, false)}
                          className="admin-btn-danger"
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                        <button
                          type="button"
                          disabled={savingId === row.id}
                          onClick={() => void handleSave(row)}
                          className="admin-btn-primary"
                        >
                          <Save size={13} />
                          {savingId === row.id ? "Saving…" : "Save enquiry"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            ))
          )}

          {total > PAGE_SIZE && (
            <div className="admin-card py-3 px-4 flex items-center justify-between gap-3 text-xs">
              <span className="text-[#4a4640]">
                Page <strong>{page + 1}</strong> of{" "}
                <strong>{Math.ceil(total / PAGE_SIZE)}</strong> ({total} total)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={loading || page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="admin-btn-secondary disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={loading || (page + 1) * PAGE_SIZE >= total}
                  onClick={() => setPage((p) => p + 1)}
                  className="admin-btn-secondary disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
