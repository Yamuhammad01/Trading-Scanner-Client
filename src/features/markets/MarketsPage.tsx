import { useCallback, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { EmptyState, ErrorState, LoadingState } from '@/components/scanner/StateViews'
import { Button } from '@/components/ui/button'
import { useMarkets } from '@/hooks/useScannerQueries'
import { MarketTable } from './MarketTable'
import { MarketTableFilters } from './MarketTableFilters'

export function MarketsPage() {
  const [page, setPage] = useState(1)
  const [pageSize] = useState(25)
  const [search, setSearch] = useState('')
  const [direction, setDirection] = useState('')
  const [condition, setCondition] = useState('')
  const [status, setStatus] = useState('')
  const [sortBy, setSortBy] = useState('rank')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')

  const { data, isLoading, error, refetch } = useMarkets({
    page,
    pageSize,
    search: search.trim() || undefined,
    direction: direction || undefined,
    condition: condition || undefined,
    status: status || undefined,
    sortBy,
    sortDirection,
  })

  const handleSort = useCallback((column: string) => {
    setPage(1)
    setSortBy((prevCol) => {
      if (prevCol === column) {
        setSortDirection((prevDir) => (prevDir === 'asc' ? 'desc' : 'asc'))
        return prevCol
      }
      setSortDirection(column === 'symbol' || column === 'rank' ? 'asc' : 'desc')
      return column
    })
  }, [])

  const handleResetFilters = useCallback(() => {
    setSearch('')
    setDirection('')
    setCondition('')
    setStatus('')
    setPage(1)
  }, [])

  return (
    <div className="space-y-4">
      <PageHeader
        title="Live Market Scanner"
        description="Discovered USDT perpetual markets, 4H rolling slope classifications, ATR, and boundary states."
      />

      <MarketTableFilters
        search={search}
        direction={direction}
        condition={condition}
        status={status}
        onSearchChange={(val) => {
          setSearch(val)
          setPage(1)
        }}
        onDirectionChange={(val) => {
          setDirection(val)
          setPage(1)
        }}
        onConditionChange={(val) => {
          setCondition(val)
          setPage(1)
        }}
        onStatusChange={(val) => {
          setStatus(val)
          setPage(1)
        }}
        onReset={handleResetFilters}
      />

      {isLoading ? (
        <LoadingState rows={10} />
      ) : error ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Failed to load market list.'}
          onRetry={() => void refetch()}
        />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="No markets match the current filters"
          description="Try clearing search or filter criteria, or wait for the scanner to complete market discovery."
          action={
            search || direction || condition || status ? (
              <Button variant="secondary" size="sm" onClick={handleResetFilters}>
                Reset Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <MarketTable
          items={data.items}
          page={data.page}
          pageSize={data.pageSize}
          total={data.total}
          totalPages={data.totalPages}
          sortBy={sortBy}
          sortDirection={sortDirection}
          onSort={handleSort}
          onPageChange={setPage}
        />
      )}
    </div>
  )
}
