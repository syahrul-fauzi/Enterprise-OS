// @ts-nocheck
import { PostgresRepository } from "../../../identity/implementation/repositories/base.repository.ts";
import type { Service, ServiceFindInput } from "../contracts/service-discovery.contracts.ts";

export class ServiceDiscoveryRepository extends PostgresRepository {
  async findServices(input: ServiceFindInput): Promise<Service[]> {
    const mockServices: Service[] = [
      {
        id: "service-001",
        name: "Pembentukan PT Startup Indonesia",
        category: "legal",
        provider: {
          id: "provider-001",
          name: "Konsultan Hukum Terpercaya",
          rating: 4.8
        },
        price: {
          amount: 15000000,
          currency: "IDR",
          unit: "per perusahaan"
        },
        relevanceScore: 0.92
      },
      {
        id: "service-002",
        name: "Desain Logo & Brand Identity",
        category: "design",
        provider: {
          id: "provider-002",
          name: "Studio Kreatif Indonesia",
          rating: 4.6
        },
        price: {
          amount: 8000000,
          currency: "IDR",
          unit: "per paket"
        },
        relevanceScore: 0.85
      },
      {
        id: "service-003",
        name: "Pengembangan Website Bisnis",
        category: "development",
        provider: {
          id: "provider-003",
          name: "Tim Pengembang Profesional",
          rating: 4.9
        },
        price: {
          amount: 25000000,
          currency: "IDR",
          unit: "per situs"
        },
        relevanceScore: 0.88
      },
      {
        id: "service-004",
        name: "Pendaftaran Merek Dagang",
        category: "legal",
        provider: {
          id: "provider-001",
          name: "Konsultan Hukum Terpercaya",
          rating: 4.8
        },
        price: {
          amount: 5000000,
          currency: "IDR",
          unit: "per merek"
        },
        relevanceScore: 0.89
      },
      {
        id: "service-005",
        name: "Pembuatan Konten Pemasaran",
        category: "marketing",
        provider: {
          id: "provider-004",
          name: "Agensi Pemasaran Digital",
          rating: 4.7
        },
        price: {
          amount: 12000000,
          currency: "IDR",
          unit: "per bulan"
        },
        relevanceScore: 0.81
      }
    ];

    let filteredServices = [...mockServices];

    if (input.category) {
      filteredServices = filteredServices.filter(s => s.category === input.category);
    }

    if (input.budget?.max) {
      filteredServices = filteredServices.filter(s => s.price?.amount <= input.budget!.max!);
    }

    if (input.limit && input.limit > 0) {
      filteredServices = filteredServices.slice(0, input.limit);
    }

    return filteredServices.sort((a, b) => b.relevanceScore! - a.relevanceScore!);
  }
}