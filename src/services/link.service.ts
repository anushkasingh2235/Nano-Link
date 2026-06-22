import { api } from "../lib/axios.js";
import { Link } from "../types/index.js";

interface LinksResponse {
  links: Link[];
  totalCount: number;
  page: number;
  totalPages: number;
}

export const LinkService = {
  async getLinks(params?: { search?: string; active?: string; page?: number; limit?: number }): Promise<LinksResponse> {
    const { data } = await api.get("/links", { params });
    return data;
  },

  async getLink(id: string): Promise<Link> {
    const { data } = await api.get(`/links/${id}`);
    return data;
  },

  async createLink(payload: { originalUrl: string; alias?: string; expiresAt?: string; isActive?: boolean }): Promise<Link> {
    const { data } = await api.post("/links", payload);
    return data;
  },

  async updateLink(id: string, payload: Partial<{ originalUrl: string; alias?: string; expiresAt?: string | null; isActive?: boolean }>): Promise<Link> {
    const { data } = await api.put(`/links/${id}`, payload);
    return data;
  },

  async deleteLink(id: string): Promise<{ success: boolean; message: string }> {
    const { data } = await api.delete(`/links/${id}`);
    return data;
  },

  async getQrCode(id: string): Promise<{ url: string; qrUrl: string }> {
    const { data } = await api.get(`/links/${id}/qr`);
    return data;
  },

  async uploadBulkCsv(csvContent: string): Promise<{
    success: boolean;
    successCount: number;
    errorCount: number;
    errors: string[];
    links: Link[];
  }> {
    const { data } = await api.post("/links/bulk", { csvContent });
    return data;
  },
};
