import { useState, useEffect, useCallback } from "react";
import { Link } from "../types/index.js";
import { LinkService } from "../services/link.service.js";
import { useToast } from "../contexts/ToastContext.js";

export function useLinks(initialParams?: { search?: string; active?: string; page?: number; limit?: number }) {
  const [links, setLinks] = useState<Link[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(initialParams?.page || 1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState(initialParams?.search || "");
  const [active, setActive] = useState(initialParams?.active || "");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const { showToast } = useToast();

  const fetchLinks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await LinkService.getLinks({
        search,
        active,
        page,
        limit: 10,
      });
      setLinks(data.links);
      setTotalCount(data.totalCount);
      setPage(data.page);
      setTotalPages(data.totalPages);
    } catch (err: any) {
      const msg = err.response?.data?.error || "Failed to load links list.";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setIsLoading(false);
    }
  }, [search, active, page, showToast]);

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  const createLink = async (payload: { originalUrl: string; alias?: string; expiresAt?: string }) => {
    try {
      const newL = await LinkService.createLink(payload);
      showToast("Short link created successfully!", "success");
      fetchLinks();
      return newL;
    } catch (err: any) {
      const msg = err.response?.data?.error || "Failed to create short link.";
      showToast(msg, "error");
      throw err;
    }
  };

  const updateLink = async (id: string, payload: Partial<{ originalUrl: string; alias?: string; expiresAt?: string | null; isActive?: boolean }>) => {
    try {
      const updated = await LinkService.updateLink(id, payload);
      showToast("Short link updated successfully!", "success");
      fetchLinks();
      return updated;
    } catch (err: any) {
      const msg = err.response?.data?.error || "Failed to update link.";
      showToast(msg, "error");
      throw err;
    }
  };

  const deleteLink = async (id: string) => {
    try {
      await LinkService.deleteLink(id);
      showToast("Link deleted successfully.", "success");
      fetchLinks();
    } catch (err: any) {
      const msg = err.response?.data?.error || "Could not delete link.";
      showToast(msg, "error");
      throw err;
    }
  };

  return {
    links,
    totalCount,
    page,
    totalPages,
    search,
    setSearch,
    active,
    setActive,
    isLoading,
    error,
    refresh: fetchLinks,
    createLink,
    updateLink,
    deleteLink,
    setPage,
  };
}
export default useLinks;
