"use client"

import { useState, useMemo, useEffect } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductCard } from "@/components/product-card"
import { iPhoneModels, getDistinctCapacitiesForModels, conditions, cities } from "@/lib/data"
import type { Listing } from "@/lib/types"
import { Search, SlidersHorizontal, X, Smartphone, ChevronLeft, ChevronRight } from "lucide-react"

const PAGE_SIZE = 12

export default function BoutiquePage() {
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedModels, setSelectedModels] = useState<string[]>([])
  const [selectedCapacities, setSelectedCapacities] = useState<string[]>([])
  const [selectedConditions, setSelectedConditions] = useState<string[]>([])
  const [selectedCities, setSelectedCities] = useState<string[]>([])
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [sortBy, setSortBy] = useState<"recent" | "price-asc" | "price-desc">("recent")
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const [page, setPage] = useState(1)

  useEffect(() => {
    async function fetchListings() {
      try {
        const res = await fetch("/api/listings")
        const data = await res.json()
        setListings(data.listings || [])
      } catch (error) {
        console.error("Error fetching listings:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchListings()
  }, [])

  const filterCapacities = useMemo(() => getDistinctCapacitiesForModels(selectedModels), [selectedModels])

  useEffect(() => {
    setSelectedCapacities((prev) => prev.filter((c) => filterCapacities.includes(c)))
  }, [filterCapacities])

  const filteredListings = useMemo(() => {
    let filtered = [...listings]

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter((l) => l.title.toLowerCase().includes(query) || l.model.toLowerCase().includes(query))
    }
    if (selectedModels.length > 0) {
      filtered = filtered.filter((l) => selectedModels.includes(l.model))
    }
    if (selectedCapacities.length > 0) {
      filtered = filtered.filter((l) => selectedCapacities.includes(l.capacity))
    }
    if (selectedConditions.length > 0) {
      filtered = filtered.filter((l) => selectedConditions.includes(l.condition))
    }
    if (selectedCities.length > 0) {
      filtered = filtered.filter((l) => selectedCities.includes(l.city))
    }
    if (minPrice) {
      filtered = filtered.filter((l) => l.priceCFA >= Number.parseInt(minPrice))
    }
    if (maxPrice) {
      filtered = filtered.filter((l) => l.priceCFA <= Number.parseInt(maxPrice))
    }

    if (sortBy === "price-asc") {
      filtered.sort((a, b) => a.priceCFA - b.priceCFA)
    } else if (sortBy === "price-desc") {
      filtered.sort((a, b) => b.priceCFA - a.priceCFA)
    } else {
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    }

    return filtered
  }, [listings, searchQuery, selectedModels, selectedCapacities, selectedConditions, selectedCities, minPrice, maxPrice, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredListings.length / PAGE_SIZE))

  useEffect(() => {
    setPage(1)
  }, [searchQuery, selectedModels, selectedCapacities, selectedConditions, selectedCities, minPrice, maxPrice, sortBy])

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const paginatedListings = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return filteredListings.slice(start, start + PAGE_SIZE)
  }, [filteredListings, page])

  const pageNumbers = useMemo(() => {
    const max = 5
    if (totalPages <= max) return Array.from({ length: totalPages }, (_, i) => i + 1)
    const start = Math.max(1, Math.min(page - 2, totalPages - max + 1))
    return Array.from({ length: max }, (_, i) => start + i)
  }, [page, totalPages])

  const toggleFilter = <T,>(value: T, selected: T[], setSelected: (values: T[]) => void) => {
    if (selected.includes(value)) {
      setSelected(selected.filter((v) => v !== value))
    } else {
      setSelected([...selected, value])
    }
  }

  const clearFilters = () => {
    setSearchQuery("")
    setSelectedModels([])
    setSelectedCapacities([])
    setSelectedConditions([])
    setSelectedCities([])
    setMinPrice("")
    setMaxPrice("")
  }

  const activeFilterCount = selectedModels.length + selectedCapacities.length + selectedConditions.length + selectedCities.length + (minPrice ? 1 : 0) + (maxPrice ? 1 : 0)

  const filtersContent = (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Rechercher</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-300" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="iPhone 15 Pro..."
            className="w-full pl-10 pr-4 py-2.5 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
          />
        </div>
      </div>

      {/* Model */}
      <div>
        <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Modèle</label>
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {iPhoneModels.map((model) => (
            <label key={model} className="flex items-center gap-2.5 cursor-pointer py-1 px-2 rounded-lg hover:bg-neutral-100 transition-colors">
              <input
                type="checkbox"
                checked={selectedModels.includes(model)}
                onChange={() => toggleFilter(model, selectedModels, setSelectedModels)}
                className="w-4 h-4 text-brand-800 rounded border-neutral-300 focus:ring-brand-500"
              />
              <span className="text-sm text-gray-700">{model}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Capacity */}
      <div>
        <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Capacité</label>
        <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-1">
          {filterCapacities.map((capacity) => (
            <button
              key={capacity}
              onClick={() => toggleFilter(capacity, selectedCapacities, setSelectedCapacities)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedCapacities.includes(capacity)
                  ? "bg-brand-800 text-white"
                  : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
              }`}
            >
              {capacity}
            </button>
          ))}
        </div>
      </div>

      {/* Condition */}
      <div>
        <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">État</label>
        <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-1">
          {conditions.map((condition) => (
            <button
              key={condition}
              onClick={() => toggleFilter(condition, selectedConditions, setSelectedConditions)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedConditions.includes(condition)
                  ? "bg-brand-800 text-white"
                  : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
              }`}
            >
              {condition}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Prix (CFA)</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min"
            className="px-3 py-2.5 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
          />
          <input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max"
            className="px-3 py-2.5 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
          />
        </div>
      </div>

      {/* City */}
      <div>
        <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Ville</label>
        <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-1">
          {cities.map((city) => (
            <button
              key={city}
              onClick={() => toggleFilter(city, selectedCities, setSelectedCities)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedCities.includes(city)
                  ? "bg-brand-800 text-white"
                  : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />

      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Boutique</h1>
          <p className="text-neutral-400">Découvrez notre sélection d'iPhones vérifiés</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Filters Sidebar */}
          <aside className="hidden lg:block lg:w-72 shrink-0">
            <div className="bg-white rounded-2xl border border-neutral-200 p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4" />
                  Filtres
                </h2>
                {activeFilterCount > 0 && (
                  <button onClick={clearFilters} className="text-xs text-brand-800 hover:text-brand-600 font-medium">
                    Tout effacer ({activeFilterCount})
                  </button>
                )}
              </div>
              {filtersContent}
            </div>
          </aside>

          {/* Mobile Filters Button */}
          <div className="lg:hidden">
            <button
              onClick={() => setShowMobileFilters(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-neutral-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-neutral-100 transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filtres
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 bg-brand-800 text-white rounded-full text-xs flex items-center justify-center">{activeFilterCount}</span>
              )}
            </button>
          </div>

          {/* Mobile Filters Overlay */}
          {showMobileFilters && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div className="absolute inset-0 bg-black/40" onClick={() => setShowMobileFilters(false)} />
              <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-white overflow-y-auto">
                <div className="sticky top-0 bg-white border-b border-neutral-200 p-4 flex items-center justify-between z-10">
                  <h2 className="font-bold text-gray-900 flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4" />
                    Filtres
                  </h2>
                  <button onClick={() => setShowMobileFilters(false)} className="w-8 h-8 flex items-center justify-center hover:bg-neutral-100 rounded-lg">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-4">
                  {filtersContent}
                </div>
                <div className="sticky bottom-0 bg-white border-t border-neutral-200 p-4 flex gap-3">
                  <button onClick={clearFilters} className="flex-1 py-3 border border-neutral-200 rounded-xl text-sm font-medium text-gray-700">
                    Effacer
                  </button>
                  <button onClick={() => setShowMobileFilters(false)} className="flex-1 py-3 bg-brand-800 text-white rounded-xl text-sm font-semibold">
                    Voir {filteredListings.length} résultats
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Listings Grid */}
          <div className="flex-1">
            {/* Sort and count bar */}
            <div className="flex items-center justify-between mb-6 bg-white rounded-xl border border-neutral-200 px-5 py-3">
              <p className="text-sm text-neutral-400">
                <span className="font-semibold text-gray-900">{filteredListings.length}</span> annonce{filteredListings.length > 1 ? "s" : ""}
              </p>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-1.5 bg-neutral-100 border-0 rounded-lg focus:ring-2 focus:ring-brand-500 text-sm text-gray-700"
              >
                <option value="recent">Plus récentes</option>
                <option value="price-asc">Prix croissant</option>
                <option value="price-desc">Prix décroissant</option>
              </select>
            </div>

            {/* Loading State */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-neutral-200 overflow-hidden animate-pulse">
                    <div className="h-52 bg-neutral-200" />
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-neutral-200 rounded w-3/4" />
                      <div className="h-3 bg-neutral-200 rounded w-1/2" />
                      <div className="h-6 bg-neutral-200 rounded w-1/3" />
                      <div className="h-10 bg-neutral-200 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredListings.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {paginatedListings.map((listing) => (
                    <ProductCard key={listing.id} listing={listing} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <nav
                    aria-label="Pagination des annonces"
                    className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white rounded-xl border border-neutral-200 px-5 py-3"
                  >
                    <p className="text-xs text-neutral-400">
                      Page <span className="font-semibold text-gray-900">{page}</span> sur{" "}
                      <span className="font-semibold text-gray-900">{totalPages}</span>
                      {" · "}
                      <span className="font-semibold text-gray-900">{filteredListings.length}</span> annonce
                      {filteredListings.length > 1 ? "s" : ""}
                    </p>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                        aria-label="Page précédente"
                        className="w-9 h-9 flex items-center justify-center rounded-lg border border-neutral-200 text-gray-700 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      {pageNumbers[0] > 1 && (
                        <>
                          <button
                            onClick={() => setPage(1)}
                            className="w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium text-gray-700 hover:bg-neutral-100"
                          >
                            1
                          </button>
                          {pageNumbers[0] > 2 && <span className="px-1 text-neutral-400">…</span>}
                        </>
                      )}
                      {pageNumbers.map((p) => (
                        <button
                          key={p}
                          onClick={() => setPage(p)}
                          aria-current={p === page ? "page" : undefined}
                          className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                            p === page
                              ? "bg-brand-800 text-white"
                              : "text-gray-700 hover:bg-neutral-100"
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                      {pageNumbers[pageNumbers.length - 1] < totalPages && (
                        <>
                          {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
                            <span className="px-1 text-neutral-400">…</span>
                          )}
                          <button
                            onClick={() => setPage(totalPages)}
                            className="w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium text-gray-700 hover:bg-neutral-100"
                          >
                            {totalPages}
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        aria-label="Page suivante"
                        className="w-9 h-9 flex items-center justify-center rounded-lg border border-neutral-200 text-gray-700 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </nav>
                )}
              </>
            ) : (
              <div className="text-center py-20">
                <div className="w-16 h-16 bg-neutral-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Smartphone className="w-8 h-8 text-neutral-400" />
                </div>
                <p className="text-gray-900 font-semibold text-lg mb-2">Aucune annonce trouvée</p>
                <p className="text-neutral-400 text-sm mb-6">Essayez de modifier vos filtres</p>
                <button onClick={clearFilters} className="px-6 py-2.5 bg-brand-800 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-colors">
                  Réinitialiser les filtres
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
