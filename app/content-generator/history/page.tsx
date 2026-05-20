"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Modal } from "@/components/Modal";
import { SkeletonText } from "@/components/ui/Skeleton";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { TextArea } from "@/components/ui/TextArea";
import type { GeneratedContent } from "@/types/database";
import type { ApiErrorResponse } from "@/types";

const CONTENT_TYPE_OPTIONS = [
  { value: "", label: "All types" },
  { value: "blog-post", label: "Blog Post" },
  { value: "social-media", label: "Social Media" },
  { value: "product-description", label: "Product Description" },
  { value: "email", label: "Email" },
];

const TONE_OPTIONS = [
  { value: "", label: "All tones" },
  { value: "professional", label: "Professional" },
  { value: "casual", label: "Casual" },
  { value: "friendly", label: "Friendly" },
  { value: "formal", label: "Formal" },
  { value: "persuasive", label: "Persuasive" },
];

interface HistoryResponse {
  success: true;
  items: GeneratedContent[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString();
}

function labelContentType(value: string): string {
  return (
    CONTENT_TYPE_OPTIONS.find((o) => o.value === value)?.label ?? value
  );
}

export default function ContentHistoryPage() {
  const [items, setItems] = useState<GeneratedContent[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [contentType, setContentType] = useState("");
  const [tone, setTone] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<GeneratedContent | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const params = new URLSearchParams({
      page: String(page),
      search,
      contentType,
      tone,
    });

    try {
      const response = await fetch(`/api/content-history?${params}`);
      const payload = await response.json();

      if (!response.ok) {
        const err = payload as ApiErrorResponse;
        throw new Error(err.details ? `${err.error}: ${err.details}` : err.error);
      }

      const result = payload as HistoryResponse;
      setItems(result.items);
      setTotalPages(result.totalPages);
      setTotal(result.total);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load history"
      );
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, search, contentType, tone]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchHistory();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this content record?")) return;

    setDeletingId(id);
    try {
      const response = await fetch(`/api/content-history/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const payload: ApiErrorResponse = await response.json();
        throw new Error(payload.error);
      }
      if (selected?.id === id) setSelected(null);
      await fetchHistory();
      toast.success("Content deleted");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Delete failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AppShell className="bg-background">
      <div className="page-container max-w-5xl">
        <Link
          href="/content-generator"
          className="mb-6 inline-block text-sm text-muted transition-colors hover:text-foreground"
        >
          ← Back to Content Generator
        </Link>

        <header className="mb-8 animate-slide-up">
          <h1 className="text-3xl font-bold text-foreground">Content History</h1>
          <p className="mt-2 text-muted">
            Browse, search, and manage past generations ({total} total)
          </p>
        </header>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Search & filter</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSearchSubmit}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <Input
                label="Search"
                placeholder="Topic or content…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <Select
                label="Content type"
                options={CONTENT_TYPE_OPTIONS}
                value={contentType}
                onChange={(e) => {
                  setContentType(e.target.value);
                  setPage(1);
                }}
              />
              <Select
                label="Tone"
                options={TONE_OPTIONS}
                value={tone}
                onChange={(e) => {
                  setTone(e.target.value);
                  setPage(1);
                }}
              />
              <div className="flex items-end">
                <Button type="submit" className="w-full">
                  Apply filters
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Generations</CardTitle>
            <CardDescription>10 items per page</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4 py-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <SkeletonText key={i} lines={3} />
                ))}
              </div>
            ) : items.length === 0 ? (
              <p className="py-12 text-center text-muted">
                No content found. Generate content or adjust filters.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-800/30 -mx-2 px-2 rounded-lg"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-foreground truncate">
                        {item.topic}
                      </p>
                      <p className="mt-1 text-sm text-muted">
                        {labelContentType(item.content_type)} · {item.tone} ·{" "}
                        {item.length} · {item.word_count} words ·{" "}
                        {formatDate(item.created_at)}
                      </p>
                      <p className="mt-2 line-clamp-2 text-sm text-muted">
                        {item.generated_text}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelected(item)}
                      >
                        View
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(item.id)}
                        loading={deletingId === item.id}
                        className="text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1 || isLoading}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted">
                  Page {page} of {totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages || isLoading}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Modal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.topic ?? "Content"}
        className="max-w-2xl"
      >
        {selected && (
          <div className="space-y-4">
            <p className="text-sm text-slate-500">
              {labelContentType(selected.content_type)} · {selected.tone} ·{" "}
              {selected.length} · {selected.word_count} words ·{" "}
              {formatDate(selected.created_at)}
            </p>
            <TextArea
              label="Generated content"
              value={selected.generated_text}
              readOnly
              rows={14}
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                navigator.clipboard.writeText(selected.generated_text);
              }}
            >
              Copy to clipboard
            </Button>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
