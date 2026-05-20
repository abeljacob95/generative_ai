"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Modal } from "@/components/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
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
import { downloadPosterImage } from "@/lib/poster-client";
import type { GeneratedPoster } from "@/types/database";
import type { ApiErrorResponse } from "@/types";

const STYLE_OPTIONS = [
  { value: "", label: "All styles" },
  { value: "modern", label: "Modern" },
  { value: "vintage", label: "Vintage" },
  { value: "minimalist", label: "Minimalist" },
  { value: "bold", label: "Bold" },
  { value: "elegant", label: "Elegant" },
];

const COLOR_SCHEME_OPTIONS = [
  { value: "", label: "All schemes" },
  { value: "vibrant", label: "Vibrant" },
  { value: "pastel", label: "Pastel" },
  { value: "dark", label: "Dark" },
  { value: "monochrome", label: "Monochrome" },
];

interface HistoryResponse {
  success: true;
  items: GeneratedPoster[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString();
}

export default function PosterHistoryPage() {
  const [items, setItems] = useState<GeneratedPoster[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [style, setStyle] = useState("");
  const [colorScheme, setColorScheme] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<GeneratedPoster | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const params = new URLSearchParams({
      page: String(page),
      search,
      style,
      colorScheme,
    });

    try {
      const response = await fetch(`/api/poster-history?${params}`);
      const payload = await response.json();

      if (!response.ok) {
        const err = payload as ApiErrorResponse;
        throw new Error(
          err.details ? `${err.error}: ${err.details}` : err.error
        );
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
  }, [page, search, style, colorScheme]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchHistory();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this poster record?")) return;

    setDeletingId(id);
    try {
      const response = await fetch(`/api/poster-history/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const payload: ApiErrorResponse = await response.json();
        throw new Error(payload.error);
      }
      if (selected?.id === id) setSelected(null);
      await fetchHistory();
      toast.success("Poster deleted");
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
      <div className="page-container max-w-6xl">
        <Link
          href="/poster-generator"
          className="mb-6 inline-block text-sm text-muted transition-colors hover:text-foreground"
        >
          ← Back to Poster Generator
        </Link>

        <header className="mb-8 animate-slide-up">
          <h1 className="text-3xl font-bold text-foreground">Poster History</h1>
          <p className="mt-2 text-muted">
            Browse, search, and manage past posters ({total} total)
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
                placeholder="Title or description…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <Select
                label="Style"
                options={STYLE_OPTIONS}
                value={style}
                onChange={(e) => {
                  setStyle(e.target.value);
                  setPage(1);
                }}
              />
              <Select
                label="Color scheme"
                options={COLOR_SCHEME_OPTIONS}
                value={colorScheme}
                onChange={(e) => {
                  setColorScheme(e.target.value);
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
            <CardTitle>Posters</CardTitle>
            <CardDescription>10 items per page</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="grid gap-6 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="aspect-video w-full" />
                ))}
              </div>
            ) : items.length === 0 ? (
              <p className="py-12 text-center text-muted">
                No posters found. Generate a poster or adjust filters.
              </p>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-lg"
                  >
                    <div className="relative aspect-square w-full sm:aspect-video">
                      <Image
                        src={item.image_url}
                        alt={item.title}
                        fill
                        className="object-cover"
                        loading="lazy"
                        sizes="(max-width: 640px) 100vw, 50vw"
                      />
                    </div>
                    <div className="p-4">
                      <p className="font-medium text-foreground">{item.title}</p>
                      <p className="mt-1 text-sm text-muted">
                        {item.style} · {item.color_scheme} · {item.size}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {formatDate(item.created_at)}
                      </p>
                      <div className="mt-3 flex gap-2">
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
                    </div>
                  </div>
                ))}
              </div>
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
        title={selected?.title ?? "Poster"}
        className="max-w-3xl"
      >
        {selected && (
          <div className="space-y-4">
            <p className="text-sm text-slate-500">
              {selected.style} · {selected.color_scheme} · {selected.size} ·{" "}
              {formatDate(selected.created_at)}
            </p>
            <p className="text-sm text-slate-700">{selected.description}</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selected.image_url}
              alt={selected.title}
              className="w-full rounded-lg border border-slate-200"
            />
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  downloadPosterImage(
                    selected.image_url,
                    `${selected.title.replace(/\s+/g, "-")}.png`,
                    "png"
                  )
                }
              >
                Download PNG
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  downloadPosterImage(
                    selected.image_url,
                    `${selected.title.replace(/\s+/g, "-")}.jpg`,
                    "jpeg"
                  )
                }
              >
                Download JPG
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
