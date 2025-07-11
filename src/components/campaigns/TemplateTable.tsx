import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  createColumnHelper,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  SortingState,
  ColumnFiltersState,
  PaginationState,
  ColumnDef,
} from '@tanstack/react-table';
import {
  Copy,
  Eye,
  MoreHorizontal,
  ArrowUpDown,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Edit,
  Trash2,
  Download,
} from 'lucide-react';

interface Template {
  id?: number;
  name: string;
  category: string;
  status: string;
  language: string;
  lastUpdated: string;
}

interface TemplateTableProps {
  templates: Template[];
  onCopy?: (template: Template) => void;
  onView?: (template: Template) => void;
  onEdit?: (template: Template) => void;
  onDelete?: (template: Template) => void;
  onDownload?: (template: Template) => void;
}

const TemplateTable: React.FC<TemplateTableProps> = ({
  templates,
  onCopy,
  onView,
  onEdit,
  onDelete,
  onDownload,
}) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'pending':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'rejected':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'marketing':
        return 'bg-blue-50 text-blue-700';
      case 'utility':
        return 'bg-purple-50 text-purple-700';
      case 'authentication':
        return 'bg-orange-50 text-orange-700';
      default:
        return 'bg-gray-50 text-gray-700';
    }
  };
  const columnHelper = createColumnHelper<Template>();
  const columns: ColumnDef<Template>[] = [
    columnHelper.accessor('name', {
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 font-semibold text-gray-800 text-sm uppercase tracking-wide hover:bg-transparent"
        >
          Template Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const template = row.original;
        return (
          <div className="flex items-center space-x-3">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <span
              className="text-gray-900 font-medium cursor-pointer hover:text-blue-600 transition-colors duration-200"
              onClick={() => onView?.(template)}
            >
              {template.name}
            </span>
          </div>
        );
      },
    }),
    columnHelper.accessor('category', {
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 font-semibold text-gray-800 text-sm uppercase tracking-wide hover:bg-transparent"
        >
          Category
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const template = row.original;
        return (
          <Badge
            variant="outline"
            className={`${getCategoryColor(
              template.category
            )} border-0 font-medium`}
          >
            {template.category}
          </Badge>
        );
      },
    }),
    columnHelper.accessor('status', {
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 font-semibold text-gray-800 text-sm uppercase tracking-wide hover:bg-transparent"
        >
          Status
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const template = row.original;
        return (
          <Badge
            variant="outline"
            className={`${getStatusColor(template.status)} border font-medium`}
          >
            {template.status}
          </Badge>
        );
      },
    }),
    columnHelper.accessor('language', {
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 font-semibold text-gray-800 text-sm uppercase tracking-wide hover:bg-transparent"
        >
          Language
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const template = row.original;
        return (
          <span className="text-gray-600 font-medium">{template.language}</span>
        );
      },
    }),
    columnHelper.accessor('lastUpdated', {
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 font-semibold text-gray-800 text-sm uppercase tracking-wide hover:bg-transparent"
        >
          Last Updated
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const template = row.original;
        return (
          <span className="text-gray-500 text-sm">{template.lastUpdated}</span>
        );
      },
    }),
    columnHelper.display({
      id: 'actions',
      header: () => (
        <div className="text-right font-semibold text-gray-800 text-sm uppercase tracking-wide">
          Actions
        </div>
      ),
      cell: ({ row }) => {
        const template = row.original;
        return (
          <div className="flex items-center justify-end space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCopy?.(template)}
              className="h-8 w-8 p-0 hover:bg-gray-100 hover:scale-110 transition-all duration-200"
              title="Copy template"
            >
              <Copy className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onView?.(template)}
              className="h-8 w-8 p-0 hover:bg-gray-100 hover:scale-110 transition-all duration-200"
              title="View template"
            >
              <Eye className="w-4 h-4" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 hover:bg-gray-100 hover:scale-110 transition-all duration-200"
                  title="More options"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  onClick={() => onView?.(template)}
                  className="cursor-pointer"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  View template
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onEdit?.(template)}
                  className="cursor-pointer"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit template
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onCopy?.(template)}
                  className="cursor-pointer"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Duplicate template
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDownload?.(template)}
                  className="cursor-pointer"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download template
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    if (
                      window.confirm(
                        'Are you sure you want to delete this template?'
                      )
                    ) {
                      onDelete?.(template);
                    }
                  }}
                  className="text-red-600 focus:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete template
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    }),
  ];
  const table = useReactTable({
    data: templates,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      pagination,
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search templates..."
            value={globalFilter ?? ''}
            onChange={(event) => setGlobalFilter(String(event.target.value))}
            className="pl-10"
          />
        </div>
        {globalFilter && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setGlobalFilter('')}
          >
            Clear
          </Button>
        )}
      </div>

      <Card className="shadow-sm border-0">
        <div className="overflow-x-auto">
          {templates.length === 0 ? (
            /* Empty State */
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Copy className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No templates found
              </h3>
              <p className="text-gray-500">
                {globalFilter
                  ? 'No templates match your search criteria.'
                  : 'Create your first template to get started.'}
              </p>
              {globalFilter && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setGlobalFilter('')}
                  className="mt-4"
                >
                  Clear search
                </Button>
              )}
            </div>
          ) : (
            /* TanStack Table */
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="bg-gray-50/50">
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id} className="py-4 px-6">
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody className="divide-y divide-gray-100">
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && 'selected'}
                      className="hover:bg-gray-50/50 transition-all duration-200"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="py-4 px-6">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center"
                    >
                      <div className="flex flex-col items-center space-y-2">
                        <Search className="w-8 h-8 text-gray-300" />
                        <span className="text-gray-500">No results found.</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setGlobalFilter('')}
                        >
                          Clear search
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </div>

        {templates.length > 0 && (
          <div className="flex items-center justify-between space-x-2 py-4 px-6 border-t border-gray-100">
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-500">
                {table.getFilteredRowModel().rows.length === templates.length
                  ? `${templates.length} template${
                      templates.length === 1 ? '' : 's'
                    } total`
                  : `${table.getFilteredRowModel().rows.length} of ${
                      templates.length
                    } template${templates.length === 1 ? '' : 's'}`}
              </div>
              {table.getState().sorting.length > 0 && (
                <Badge variant="outline" className="text-xs">
                  Sorted by:{' '}
                  {table
                    .getState()
                    .sorting.map(
                      (sort) => `${sort.id} (${sort.desc ? 'desc' : 'asc'})`
                    )
                    .join(', ')}
                </Badge>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <p className="text-sm font-medium">Rows per page</p>
              <Select
                value={`${table.getState().pagination.pageSize}`}
                onValueChange={(value) => {
                  table.setPageSize(Number(value));
                }}
              >
                <SelectTrigger className="h-8 w-[70px]">
                  <SelectValue
                    placeholder={table.getState().pagination.pageSize}
                  />
                </SelectTrigger>
                <SelectContent side="top">
                  {[5, 10, 20, 30, 40, 50].map((pageSize) => (
                    <SelectItem key={pageSize} value={`${pageSize}`}>
                      {pageSize}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-6 lg:space-x-8">
              <div className="flex items-center space-x-2">
                <p className="text-sm font-medium">
                  Page {table.getState().pagination.pageIndex + 1} of{' '}
                  {table.getPageCount()}
                </p>
                <span className="text-sm text-gray-500">
                  ({table.getPrePaginationRowModel().rows.length} total rows)
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  className="hidden h-8 w-8 p-0 lg:flex"
                  onClick={() => table.setPageIndex(0)}
                  disabled={!table.getCanPreviousPage()}
                >
                  <span className="sr-only">Go to first page</span>
                  <ChevronsLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="h-8 w-8 p-0"
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                >
                  <span className="sr-only">Go to previous page</span>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="h-8 w-8 p-0"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                >
                  <span className="sr-only">Go to next page</span>
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="hidden h-8 w-8 p-0 lg:flex"
                  onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                  disabled={!table.getCanNextPage()}
                >
                  <span className="sr-only">Go to last page</span>
                  <ChevronsRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

export default TemplateTable;
